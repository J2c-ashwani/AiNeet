import dotenv from 'dotenv';
import pg from 'pg';
import { GEMINI_MODELS, generateContentWithGemini } from '../lib/gemini-client.js';

dotenv.config({ path: '.env.local' });

const { Pool } = pg;

const GROQ_MODELS = [
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'llama-3.3-70b-versatile',
];
const BATCH_SIZE = 10;
const CONCURRENCY = 3;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5,
});

const groqCooldownUntil = new Map();

function sanitizeJsonText(rawText) {
    let cleaned = String(rawText || '')
        .replace(/^\s*```json\s*/i, '')
        .replace(/^\s*```\s*/i, '')
        .replace(/\s*```\s*$/i, '')
        .trim();

    const firstBrace = cleaned.indexOf('{');
    const firstBracket = cleaned.indexOf('[');
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
        const lastBrace = cleaned.lastIndexOf('}');
        if (lastBrace > firstBrace) {
            cleaned = cleaned.slice(firstBrace, lastBrace + 1);
        }
    } else if (firstBracket !== -1) {
        const lastBracket = cleaned.lastIndexOf(']');
        if (lastBracket > firstBracket) {
            cleaned = cleaned.slice(firstBracket, lastBracket + 1);
        }
    }

    return cleaned.replace(/\\(?!["\\/bfnrtu])/g, '\\\\');
}

function parseBatchResponse(rawText) {
    const cleaned = sanitizeJsonText(rawText);
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.items)) return parsed.items;
    if (Array.isArray(parsed?.explanations)) return parsed.explanations;
    if (parsed && typeof parsed === 'object') {
        return Object.entries(parsed).map(([id, explanation]) => ({
            id: Number(id),
            explanation,
        }));
    }
    return [];
}

function cleanAndValidateExplanation(question, rawExplanation) {
    if (typeof rawExplanation !== 'string') return null;

    let text = rawExplanation
        .replace(/^\s*(the\s+correct\s+answer\s+is\s*[:\-]?\s*)/i, '')
        .replace(/^\s*(this\s+is\s+correct\s+because\s*[:\-]?\s*)/i, '')
        .replace(/\boption\s+[a-d]\s+is\s+correct\.?/gi, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (text.length < 20) return null;
    if (/this\s+is\s+correct\s+because/i.test(text)) return null;
    if (/the\s+correct\s+answer\s+is/i.test(text)) return null;
    if (/\boption\s*[a-d]\s+is\s+correct\b/i.test(text)) return null;

    const lowerText = text.toLowerCase();
    const options = [question.option_a, question.option_b, question.option_c, question.option_d];
    for (const opt of options) {
        if (opt && lowerText === String(opt).trim().toLowerCase()) {
            return null;
        }
    }

    if (text.length > 900) {
        text = text.slice(0, 897).trim() + '...';
    }
    return text;
}

function getCorrectOptionText(q) {
    const key = String(q.correct_option || '').trim().toUpperCase();
    if (key === 'A') return q.option_a;
    if (key === 'B') return q.option_b;
    if (key === 'C') return q.option_c;
    if (key === 'D') return q.option_d;
    return '';
}

function buildPrompt(batch) {
    const payload = batch.map((q) => ({
        id: q.id,
        exam: q.exam_name && q.year_asked ? `${q.exam_name} ${q.year_asked}` : 'NEET PYQ',
        question: q.text,
        options: {
            A: q.option_a,
            B: q.option_b,
            C: q.option_c,
            D: q.option_d,
        },
        correct_option: q.correct_option,
        correct_answer_text: getCorrectOptionText(q),
    }));

    return [
        'Write concise, strictly accurate NCERT-anchored scientific explanations (25-65 words each) for these NEET PYQs.',
        'Rules:',
        '1. Explain the exact scientific law, formula, mechanism, or NCERT Class 11/12 concept showing why `correct_answer_text` (`correct_option`) holds.',
        '2. NEVER write "This is correct because", "The correct answer is", or "Option A/B/C/D is correct". Start directly with the scientific fact or derivation.',
        '3. NEVER repeat the correct option text verbatim as the explanation.',
        '4. Use plain scientific notation (CO2, H2O, F = ma, 10^-6) instead of raw TeX backslashes so JSON stays valid.',
        '5. Return strictly a JSON object matching {"items": [{"id": <number>, "explanation": "<string>"}]}.',
        '',
        JSON.stringify(payload),
    ].join('\n');
}

async function callGroq(prompt, modelOffset = 0) {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) throw new Error('GROQ_API_KEY missing');

    const ordered = [
        ...GROQ_MODELS.slice(modelOffset % GROQ_MODELS.length),
        ...GROQ_MODELS.slice(0, modelOffset % GROQ_MODELS.length),
    ];

    let lastErr = null;
    for (const model of ordered) {
        const until = groqCooldownUntil.get(model) || 0;
        if (until > Date.now()) continue;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        try {
            const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model,
                    temperature: 0.2,
                    max_tokens: 3200,
                    response_format: { type: 'json_object' },
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a senior NEET Physics, Chemistry, and Biology educator. Output valid JSON object {"items": [...]} only.',
                        },
                        { role: 'user', content: prompt },
                    ],
                }),
                signal: controller.signal,
            });

            if (!res.ok) {
                const errBody = await res.text().catch(() => '');
                if (res.status === 429) {
                    groqCooldownUntil.set(model, Date.now() + 25000);
                } else if (res.status === 404 || res.status === 400) {
                    groqCooldownUntil.set(model, Date.now() + 300000);
                }
                const err = new Error(`Groq(${model}) HTTP ${res.status}: ${errBody.slice(0, 140)}`);
                err.status = res.status;
                throw err;
            }

            const data = await res.json();
            const content = data?.choices?.[0]?.message?.content;
            if (!content) throw new Error(`Groq(${model}) returned empty content`);
            return content;
        } catch (err) {
            lastErr = err;
        } finally {
            clearTimeout(timer);
        }
    }

    throw lastErr || new Error('All Groq models cooled down or failed');
}

async function callGemini(prompt) {
    const res = await generateContentWithGemini({
        model: GEMINI_MODELS.FLASH,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        systemInstruction: 'You are a senior NEET Physics, Chemistry, and Biology educator. Output valid JSON object {"items": [...]} only.',
        generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 8192,
            responseMimeType: 'application/json',
        },
    });
    return res.text;
}

async function generateBatchExplanations(batch, batchIndex) {
    const prompt = buildPrompt(batch);
    const preferGemini = batchIndex % 2 === 1;
    const runners = preferGemini
        ? [() => callGemini(prompt), () => callGroq(prompt, batchIndex)]
        : [() => callGroq(prompt, batchIndex), () => callGemini(prompt)];

    let lastErr = null;
    for (const run of runners) {
        try {
            const raw = await run();
            const items = parseBatchResponse(raw);
            if (items.length > 0) return items;
            lastErr = new Error('Empty parsed items array');
        } catch (err) {
            lastErr = err;
        }
    }
    throw lastErr || new Error('All providers failed for batch');
}

async function saveUpdates(updates) {
    if (updates.length === 0) return;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const item of updates) {
            await client.query(
                `UPDATE questions SET explanation = $1 WHERE id = $2`,
                [item.explanation, item.id]
            );
        }
        await client.query('COMMIT');
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}

async function fetchMissingQuestions() {
    const { rows } = await pool.query(`
        SELECT id, text, option_a, option_b, option_c, option_d, correct_option, exam_name, year_asked
        FROM questions
        WHERE explanation IS NULL
           OR LENGTH(explanation) < 10
           OR explanation ILIKE '%this is correct because%'
           OR explanation ILIKE '%the correct answer is%'
           OR explanation = option_a
           OR explanation = option_b
           OR explanation = option_c
           OR explanation = option_d
        ORDER BY id ASC
    `);
    return rows;
}

async function processPass(rows, batchSize, passNum) {
    const batches = [];
    for (let i = 0; i < rows.length; i += batchSize) {
        batches.push(rows.slice(i, i + batchSize));
    }

    console.log(`Pass ${passNum}: ${rows.length} questions across ${batches.length} batches (batchSize=${batchSize})`);

    let nextIndex = 0;
    let totalSaved = 0;
    let failedBatches = 0;

    async function worker(workerId) {
        while (true) {
            const idx = nextIndex++;
            if (idx >= batches.length) break;
            const batch = batches[idx];
            const byId = new Map(batch.map((q) => [Number(q.id), q]));

            try {
                const items = await generateBatchExplanations(batch, idx);
                const updates = [];

                for (const item of items) {
                    const q = byId.get(Number(item?.id));
                    if (!q) continue;
                    const valid = cleanAndValidateExplanation(q, item?.explanation);
                    if (valid) {
                        updates.push({ id: q.id, explanation: valid });
                        byId.delete(Number(item.id));
                    }
                }

                await saveUpdates(updates);
                totalSaved += updates.length;

                if ((idx + 1) % 8 === 0 || idx === batches.length - 1) {
                    console.log(`  [worker ${workerId}] batch ${idx + 1}/${batches.length} totalSaved=${totalSaved}`);
                }
            } catch (err) {
                failedBatches++;
                console.warn(`  [worker ${workerId}] batch ${idx + 1} failed: ${err.message}`);
                await new Promise((r) => setTimeout(r, 1500));
            }
        }
    }

    await Promise.all(
        Array.from({ length: Math.min(CONCURRENCY, batches.length) }, (_, i) => worker(i + 1))
    );

    console.log(`Pass ${passNum} complete: saved=${totalSaved}, failedBatches=${failedBatches}`);
}

async function main() {
    const passSizes = [BATCH_SIZE, 5, 1];

    try {
        for (let i = 0; i < passSizes.length; i++) {
            const remaining = await fetchMissingQuestions();
            if (remaining.length === 0) {
                console.log('All questions already have valid non-generic explanations.');
                break;
            }
            if (i > 0) {
                // Allow cooled-down providers a brief pause between passes
                await new Promise((r) => setTimeout(r, 4000));
            }
            await processPass(remaining, passSizes[i], i + 1);
        }

        const leftover = await fetchMissingQuestions();
        console.log(`Final remaining Check-2 violations: ${leftover.length}`);
        if (leftover.length > 0) {
            console.log('Sample leftover IDs:', leftover.slice(0, 10).map((r) => r.id));
            process.exitCode = 1;
        }
    } finally {
        await pool.end();
    }
}

main().catch((err) => {
    console.error('Backfill failed:', err);
    process.exit(1);
});
