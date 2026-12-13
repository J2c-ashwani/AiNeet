/**
 * Curl-backed AI client for offline CAO curation scripts (bypasses Node undici proxy CA issues cleanly
 * using macOS Keychain via curl, while keeping keys strictly out of CLI args via stdin `-K -`).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true, quiet: true });

function getGeminiKeys() {
  const names = ['GEMINI_API_KEY_2', 'GEMINI_API_KEY_3', 'GEMINI_API_KEY_4'];
  return names
    .map(n => ({ name: n, key: process.env[n]?.trim() }))
    .filter(x => x.key && !x.key.includes('PLACEHOLDER') && !x.key.includes('YOUR_'));
}

const cooledDown = new Map();

async function curlPostJson(url, bodyObj, headers = {}, timeoutSec = 90) {
  const tmpFile = path.join(os.tmpdir(), `cao_ai_${process.pid}_${Math.random().toString(36).slice(2)}.json`);
  fs.writeFileSync(tmpFile, JSON.stringify(bodyObj));
  try {
    const hdrLines = [`url = "${url}"`, `header = "Content-Type: application/json"`];
    for (const [k, v] of Object.entries(headers)) {
      hdrLines.push(`header = "${k}: ${v}"`);
    }
    const cfg = hdrLines.join('\n') + '\n';
    const stdout = await new Promise((resolve, reject) => {
      const child = spawn(
        'curl',
        ['-sS', '-w', '\n__HTTP__:%{http_code}', '--max-time', String(timeoutSec), '-X', 'POST', '-d', `@${tmpFile}`, '-K', '-'],
        { stdio: ['pipe', 'pipe', 'pipe'] }
      );
      const outChunks = [];
      const errChunks = [];
      child.stdout.on('data', c => outChunks.push(c));
      child.stderr.on('data', c => errChunks.push(c));
      child.on('error', reject);
      child.on('close', code => {
        const out = Buffer.concat(outChunks).toString('utf8');
        if (code !== 0 && !out.includes('__HTTP__:')) {
          reject(new Error(Buffer.concat(errChunks).toString('utf8') || `curl exited ${code}`));
        } else {
          resolve(out);
        }
      });
      child.stdin.end(cfg);
    });
    const marker = stdout.lastIndexOf('\n__HTTP__:');
    const bodyText = marker >= 0 ? stdout.slice(0, marker) : stdout;
    const status = marker >= 0 ? parseInt(stdout.slice(marker + 10).trim(), 10) : 0;
    return { status, bodyText };
  } finally {
    fs.unlink(tmpFile, () => {});
  }
}

export async function generateJsonWithAI({
  systemPrompt,
  userPrompt,
  images = [], // Array of { mimeType: 'image/png', dataBase64: '...' }
  temperature = 0.2,
  maxTokens = 8192,
  preferVision = false,
  keyOffset = 0,
}) {
  const geminiModels = preferVision || images.length > 0
    ? ['gemini-flash-lite-latest', 'gemini-3-flash-preview']
    : ['gemini-flash-lite-latest', 'gemini-3-flash-preview'];

  const allKeys = getGeminiKeys();
  const keys = allKeys.length > 0
    ? allKeys.map((_, idx) => allKeys[(idx + keyOffset) % allKeys.length])
    : [];
  const errors = [];

  for (const model of geminiModels) {
    for (const { name, key } of keys) {
      const ck = `${name}:${model}`;
      if ((cooledDown.get(ck) || 0) > Date.now()) continue;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const parts = [
        ...images.map(img => ({
          inlineData: { mimeType: img.mimeType || 'image/png', data: img.dataBase64 },
        })),
        { text: userPrompt },
      ];
      const payload = {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          responseMimeType: 'application/json',
          ...(model.includes('gemini-3') ? { thinkingConfig: { thinkingBudget: 512 } } : {}),
        },
      };
      if (systemPrompt) {
        payload.systemInstruction = { parts: [{ text: systemPrompt }] };
      }
      try {
        const { status, bodyText } = await curlPostJson(url, payload, {}, 90);
        if (status === 200) {
          const parsed = JSON.parse(bodyText);
          const rawText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) throw new Error('Empty Gemini candidate text');
          return { data: parseLooseJson(rawText), provider: `${name}:${model}` };
        }
        if (status === 401 || status === 403 || status === 404) {
          cooledDown.set(ck, Date.now() + 60 * 60 * 1000);
        } else if (status === 429) {
          const isDaily = /PerDay|daily/i.test(bodyText);
          cooledDown.set(ck, Date.now() + (isDaily ? 30 * 60 * 1000 : 45 * 1000));
        }
        errors.push(`${ck} -> HTTP ${status}: ${bodyText.slice(0, 120)}`);
      } catch (e) {
        errors.push(`${ck} -> ${e.message}`);
      }
    }
  }

  // Fallback to Groq text models if no images
  if (images.length === 0 && process.env.GROQ_API_KEY) {
    for (const groqModel of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b']) {
      const ck = `groq:${groqModel}`;
      if ((cooledDown.get(ck) || 0) > Date.now()) continue;
      try {
        const safeUserPrompt = userPrompt.toLowerCase().includes('json')
          ? userPrompt
          : `${userPrompt}\n\nRespond with valid json.`;
        const { status, bodyText } = await curlPostJson(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            model: groqModel,
            temperature,
            max_tokens: maxTokens,
            response_format: { type: 'json_object' },
            messages: [
              ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
              { role: 'user', content: safeUserPrompt },
            ],
          },
          { Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
          90
        );
        if (status === 200) {
          const parsed = JSON.parse(bodyText);
          const rawText = parsed?.choices?.[0]?.message?.content;
          if (rawText) return { data: parseLooseJson(rawText), provider: ck };
        }
        if (status === 429) {
          cooledDown.set(ck, Date.now() + 30 * 1000);
        }
        errors.push(`${ck} -> HTTP ${status}: ${bodyText.slice(0, 120)}`);
      } catch (e) {
        errors.push(`${ck} -> ${e.message}`);
      }
    }
  }

  throw new Error(`All AI providers failed:\n${errors.slice(0, 8).join('\n')}`);
}

export function parseLooseJson(raw) {
  let s = String(raw || '').trim();
  const fenced = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) s = fenced[1].trim();
  const tryParse = (str) => {
    try {
      return JSON.parse(str);
    } catch {
      const repaired = str.replace(/\\(?!["\\/bfnrtu])/g, '\\\\');
      return JSON.parse(repaired);
    }
  };
  try {
    return tryParse(s);
  } catch {
    const firstArr = s.indexOf('[');
    const firstObj = s.indexOf('{');
    const start = (firstArr >= 0 && (firstObj < 0 || firstArr < firstObj)) ? firstArr : firstObj;
    if (start >= 0) {
      const endChar = s[start] === '[' ? ']' : '}';
      const end = s.lastIndexOf(endChar);
      if (end > start) {
        return tryParse(s.slice(start, end + 1));
      }
    }
    throw new Error(`JSON parse failed on response snippet: ${s.slice(0, 200)}`);
  }
}
