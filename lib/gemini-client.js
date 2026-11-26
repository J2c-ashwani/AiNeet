import { GoogleGenerativeAI } from '@google/generative-ai';

export const GEMINI_MODELS = {
    FLASH: 'gemini-2.5-flash',
    PRO: 'gemini-2.5-pro',
    FLASH_LITE: 'gemini-2.5-flash-lite',
    FLASH_LATEST: 'gemini-flash-latest',
    EMBEDDING: 'gemini-embedding-001',
};

const keyCooldownUntil = new Map();

function looksLikePlaceholder(value) {
    if (!value || typeof value !== 'string') return true;
    const trimmed = value.trim();
    if (!trimmed) return true;
    const upper = trimmed.toUpperCase();
    return (
        upper.includes('[YOUR-') ||
        upper.includes('<YOUR_') ||
        upper.includes('YOUR_') ||
        upper.includes('*****') ||
        upper.includes('REDACTED') ||
        upper === 'PLACEHOLDER'
    );
}

/**
 * Collect all configured non-placeholder Gemini keys cleanly across
 * GEMINI_API_KEY, GEMINI_API_KEY_1..10, and comma-separated GEMINI_API_KEYS.
 */
export function getGeminiApiKeys() {
    const orderedNames = [
        'GEMINI_API_KEY',
        'GEMINI_API_KEY_1',
        'GEMINI_API_KEY_2',
        'GEMINI_API_KEY_3',
        'GEMINI_API_KEY_4',
        'GEMINI_API_KEY_5',
        'GEMINI_API_KEY_6',
        'GEMINI_API_KEY_7',
        'GEMINI_API_KEY_8',
        'GEMINI_API_KEY_9',
        'GEMINI_API_KEY_10',
    ];

    const seen = new Set();
    const keys = [];

    for (const name of orderedNames) {
        const val = process.env[name]?.trim();
        if (val && !looksLikePlaceholder(val) && !seen.has(val)) {
            seen.add(val);
            keys.push({ name, key: val });
        }
    }

    if (process.env.GEMINI_API_KEYS) {
        const parts = process.env.GEMINI_API_KEYS.split(',');
        parts.forEach((part, idx) => {
            const val = part.trim();
            if (val && !looksLikePlaceholder(val) && !seen.has(val)) {
                seen.add(val);
                keys.push({ name: `GEMINI_API_KEYS[${idx}]`, key: val });
            }
        });
    }

    return keys;
}

export function hasConfiguredGeminiKey() {
    return getGeminiApiKeys().length > 0;
}

function getPrioritizedKeys() {
    const now = Date.now();
    const all = getGeminiApiKeys();
    const healthy = [];
    const cooling = [];

    for (const entry of all) {
        const until = keyCooldownUntil.get(entry.key) || 0;
        if (until > now) {
            cooling.push({ ...entry, until });
        } else {
            healthy.push(entry);
        }
    }

    cooling.sort((a, b) => a.until - b.until);
    return [...healthy, ...cooling];
}

function classifyGeminiFailure(err) {
    const status = Number(err?.status || err?.code || 0);
    const msg = String(err?.message || '').toLowerCase();

    if (status === 401 || status === 403 || msg.includes('permission_denied') || msg.includes('permission denied') || msg.includes('api_key_invalid') || msg.includes('api key not valid')) {
        return { kind: 'auth', cooldownMs: 15 * 60 * 1000, rotate: true };
    }
    if (status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('rate limit') || msg.includes('resource_exhausted')) {
        return { kind: 'quota', cooldownMs: 60 * 1000, rotate: true };
    }
    if (status === 404 || msg.includes('not found') || msg.includes('not supported for generatecontent')) {
        return { kind: 'model_unavailable', cooldownMs: 0, rotate: false };
    }
    if (status >= 500 || msg.includes('timeout') || msg.includes('fetch failed') || msg.includes('econnreset') || msg.includes('enotfound')) {
        return { kind: 'transient', cooldownMs: 15 * 1000, rotate: true };
    }
    return { kind: 'unknown', cooldownMs: 0, rotate: false };
}

/**
 * Generates content across healthy Gemini keys and ordered model fallbacks.
 */
export async function generateContentWithGemini({
    model = GEMINI_MODELS.FLASH,
    fallbackModels = [GEMINI_MODELS.FLASH_LATEST],
    contents,
    systemInstruction = null,
    generationConfig = { temperature: 0.3, maxOutputTokens: 1024 },
}) {
    const keys = getPrioritizedKeys();
    if (keys.length === 0) {
        const err = new Error('GEMINI_NOT_CONFIGURED');
        err.code = 'GEMINI_NOT_CONFIGURED';
        throw err;
    }

    const modelsToTry = [model, ...fallbackModels.filter(m => m && m !== model)];
    let lastError = null;

    for (const modelName of modelsToTry) {
        for (const { name: keyName, key } of keys) {
            try {
                const client = new GoogleGenerativeAI(key);
                const modelOptions = { model: modelName };
                if (systemInstruction) {
                    modelOptions.systemInstruction = typeof systemInstruction === 'string'
                        ? { parts: [{ text: systemInstruction }] }
                        : systemInstruction;
                }
                const genModel = client.getGenerativeModel(modelOptions);

                const requestPayload = Array.isArray(contents) && (typeof contents[0] === 'string' || contents[0]?.inlineData)
                    ? contents
                    : { contents, generationConfig };

                const result = Array.isArray(requestPayload)
                    ? await genModel.generateContent(requestPayload)
                    : await genModel.generateContent(requestPayload);

                const text = result.response.text();
                return { text, model: modelName, keyName };
            } catch (err) {
                lastError = err;
                const info = classifyGeminiFailure(err);
                if (info.cooldownMs > 0) {
                    keyCooldownUntil.set(key, Date.now() + info.cooldownMs);
                }
                if (info.kind === 'model_unavailable') {
                    // Break inner key loop and advance to fallback model
                    break;
                }
                if (!info.rotate) {
                    throw err;
                }
            }
        }
    }

    throw lastError || new Error('All Gemini keys and fallback models exhausted');
}

/**
 * Generates an embedding vector (3072 dims for gemini-embedding-001) using REST + key rotation.
 */
export async function embedTextWithGemini({
    text,
    taskType = 'RETRIEVAL_QUERY',
    title = undefined,
    model = GEMINI_MODELS.EMBEDDING,
    timeoutMs = 12000,
}) {
    const keys = getPrioritizedKeys();
    if (keys.length === 0) {
        throw new Error('GEMINI_NOT_CONFIGURED');
    }

    const body = {
        model: `models/${model}`,
        content: { parts: [{ text: String(text || '').slice(0, 8000) }] },
        taskType,
    };
    if (title && taskType === 'RETRIEVAL_DOCUMENT') {
        body.title = title;
    }

    let lastError = null;
    for (const { name: keyName, key } of keys) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${key}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body),
                    signal: controller.signal,
                }
            );

            if (!res.ok) {
                const errText = await res.text().catch(() => '');
                const err = new Error(`Embedding failed (${res.status}) on ${keyName}: ${errText.slice(0, 200)}`);
                err.status = res.status;
                throw err;
            }

            const data = await res.json();
            const values = data?.embedding?.values;
            if (!Array.isArray(values) || values.length === 0) {
                throw new Error('Empty embedding vector returned by Gemini');
            }
            return values;
        } catch (err) {
            lastError = err;
            const info = classifyGeminiFailure(err);
            if (info.cooldownMs > 0) {
                keyCooldownUntil.set(key, Date.now() + info.cooldownMs);
            }
            if (!info.rotate && info.cooldownMs === 0 && !String(err.message || '').includes('abort')) {
                throw err;
            }
        } finally {
            clearTimeout(timer);
        }
    }

    throw lastError || new Error('All Gemini API keys failed for embedding');
}
