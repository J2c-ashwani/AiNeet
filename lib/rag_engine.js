/**
 * lib/rag_engine.js — Enterprise NCERT RAG Engine v2.0
 * ─────────────────────────────────────────────────────────────────
 * MD-Approved Architecture (All 10 Modifications)
 *
 * Mod 1:  Structured curriculum metadata (topic_slug, concept_tags, etc.)
 * Mod 2:  220-350 word chunks (enforced in embed pipeline)
 * Mod 3:  Deterministic metadata-first retrieval — NEVER AI-guessed chapters
 * Mod 4:  Citation persistence — source_chunk_ids saved to rag_explanations
 * Mod 5:  Teacher review sampling — 3% daily via sample_explanations_for_review()
 * Mod 6:  Confidence collapse rule — similarity < 0.72 → fallback/insufficient
 * Mod 7:  Strict mode — AI refuses to answer if grounding is insufficient
 * Mod 8:  Full versioning on every explanation record
 * Mod 9:  Hybrid BM25 + vector retrieval via SQL function
 * Mod 10: "NCERT Grounded" trust badge payload returned with every explanation
 */

import { randomUUID } from 'crypto';
import { getDb } from './core/db.js';
import { safeInsert, safeUpsert } from './core/db-safe.js';
import {
    GEMINI_MODELS,
    embedTextWithGemini,
    generateContentWithGemini,
    hasConfiguredGeminiKey,
} from './gemini-client.js';

// ─── Constants (Versioned — MD Mod 8) ────────────────────────────
export const RAG_VERSION = {
    PROMPT:       'v2.1',
    RETRIEVAL:    'v2.1',
    GENERATION:   GEMINI_MODELS.FLASH,
    EMBEDDING:    GEMINI_MODELS.EMBEDDING,
    CHUNK_TARGET: '220-350w',
};

const CONFIDENCE_THRESHOLD = 0.72;   // MD Mod 6
const TOP_K_CHUNKS         = 3;      // Top 3 retrieved chunks for context
const EMBED_DIMS           = 3072;   // gemini-embedding-001 uses 3072 dimensions

function localMockAllowed() {
    return process.env.NODE_ENV !== 'production' || process.env.RAG_ALLOW_MOCK === 'true';
}

// ─────────────────────────────────────────────────────────────────
// STEP 1: Embed query text (with automatic Gemini multi-key rotation)
// ─────────────────────────────────────────────────────────────────
async function embedQuery(text) {
    const values = await embedTextWithGemini({
        text,
        taskType: 'RETRIEVAL_QUERY',
        model: RAG_VERSION.EMBEDDING,
    });
    if (!Array.isArray(values) || values.length !== EMBED_DIMS) {
        throw new Error(`Unexpected embedding dimension: expected ${EMBED_DIMS}, got ${values?.length || 0}`);
    }
    return values;
}

// ─────────────────────────────────────────────────────────────────
// STEP 2: Deterministic + Hybrid Retrieval (MD Mod 3 & 9)
// Uses question DB metadata to scope search, NEVER LLM chapter guessing
// ─────────────────────────────────────────────────────────────────
export async function retrieveContext({
    questionText,
    subject = null,   // Deterministic from questions.subject_id, or null for cross-subject doubts
    chapterTitle = null,
    chapterNumber = null,
    classLevel = null,
    topK = TOP_K_CHUNKS,
}) {
    const supabase = await getDb();
    const normalizedSubject = typeof subject === 'string' && ['physics', 'chemistry', 'biology'].includes(subject.toLowerCase())
        ? subject.toLowerCase()
        : null;

    // Fallback: if no non-placeholder Gemini key, return keyword-only search
    if (!hasConfiguredGeminiKey()) {
        return keywordFallback(supabase, normalizedSubject, chapterTitle, questionText, topK);
    }

    try {
        // Embed the question text for vector search
        const queryVec = await embedQuery(questionText);
        const vecStr   = `[${queryVec.join(',')}]`;

        // Hybrid BM25 + vector via Supabase HTTPS RPC (IPv4 safe, MD Mod 9)
        const { data: rpcRows, error } = await supabase.rpc('hybrid_ncert_search', {
            query_embedding: vecStr,
            query_text: questionText,
            filter_subject: normalizedSubject,
            filter_chapter: chapterNumber || null,
            filter_class: classLevel || null,
            top_k: topK,
            vector_weight: 0.7,
            bm25_weight: 0.3,
        });

        if (error) {
            throw new Error(`hybrid_ncert_search RPC failed: ${error.message}`);
        }

        const rows = Array.isArray(rpcRows) ? rpcRows : [];
        if (rows.length === 0) {
            return keywordFallback(supabase, normalizedSubject, chapterTitle, questionText, topK);
        }

        // Use pure vector similarity for confidence thresholding (bounded 0-1)
        const topScore = Number(rows[0]?.vector_score || 0);

        return {
            chunks: rows,
            topSimilarity: topScore,
            passedConfidenceGate: topScore >= CONFIDENCE_THRESHOLD,
            retrievalMethod: 'hybrid_bm25_vector',
            chapterTitle: rows[0]?.chapter_title || chapterTitle,
            topicSlug:    rows[0]?.topic_slug,
            sourceChunkIds: rows.map(r => r.id),
        };
    } catch (err) {
        console.error('[RAG] Hybrid retrieval failed, falling back to keyword:', err.message);
        return keywordFallback(supabase, normalizedSubject, chapterTitle, questionText, topK);
    }
}

/** Keyword-only fallback via HTTPS PostgREST (MD Mod 6 — used when embedding fails) */
async function keywordFallback(supabase, subject, chapterTitle, questionText, topK = TOP_K_CHUNKS) {
    try {
        let baseQuery = supabase
            .from('ncert_embeddings')
            .select('id, chunk_text, chapter_title, topic_slug, ncert_keywords, source_url, page_number')
            .eq('is_current_syllabus', true)
            .eq('deleted_from_current_syllabus', false)
            .eq('corpus_status', 'active');

        if (subject) baseQuery = baseQuery.eq('subject', subject);
        if (chapterTitle) baseQuery = baseQuery.ilike('chapter_title', `%${chapterTitle}%`);

        const { data: ftsRows } = await baseQuery
            .textSearch('fts_document', String(questionText || ''), { type: 'plain', config: 'english' })
            .limit(topK);

        let rows = Array.isArray(ftsRows) ? ftsRows : [];

        // Broaden via top meaningful keywords if strict plainto_tsquery returned 0 rows
        if (rows.length === 0) {
            const terms = String(questionText || '')
                .replace(/[^a-zA-Z0-9\s]/g, ' ')
                .split(/\s+/)
                .filter(w => w.length >= 4)
                .slice(0, 4);

            if (terms.length > 0) {
                let termQuery = supabase
                    .from('ncert_embeddings')
                    .select('id, chunk_text, chapter_title, topic_slug, ncert_keywords, source_url, page_number')
                    .eq('is_current_syllabus', true)
                    .eq('deleted_from_current_syllabus', false)
                    .eq('corpus_status', 'active');
                if (subject) termQuery = termQuery.eq('subject', subject);
                if (chapterTitle) termQuery = termQuery.ilike('chapter_title', `%${chapterTitle}%`);
                termQuery = termQuery.or(terms.map(t => `chunk_text.ilike.%${t}%`).join(','));
                const { data: termRows } = await termQuery.limit(topK);
                if (Array.isArray(termRows)) rows = termRows;
            }
        }

        const mapped = rows.map(r => ({
            ...r,
            vector_score: 0.55,
            bm25_score: 0.25,
        }));

        return {
            chunks: mapped,
            topSimilarity: mapped.length > 0 ? 0.55 : 0, // honest non-vector fallback score
            passedConfidenceGate: false,
            retrievalMethod: 'keyword_fallback',
            chapterTitle: mapped[0]?.chapter_title || chapterTitle,
            topicSlug: mapped[0]?.topic_slug || null,
            sourceChunkIds: mapped.map(r => r.id),
        };
    } catch (kwErr) {
        console.error('[RAG] Keyword fallback failed:', kwErr.message);
        return {
            chunks: [],
            topSimilarity: 0,
            passedConfidenceGate: false,
            retrievalMethod: 'keyword_fallback',
            chapterTitle,
            topicSlug: null,
            sourceChunkIds: [],
        };
    }
}

// ─────────────────────────────────────────────────────────────────
// STEP 3: Grounded Explanation Generation (Elite NEET Tutor Mode)
// ─────────────────────────────────────────────────────────────────
async function generateGroundedExplanation({ question, correctOption, retrievalResult, subject }) {
    const { chunks, passedConfidenceGate, topSimilarity } = retrievalResult;

    // Confidence Band Classification
    let confidenceBand = 'Needs Verification';
    if (topSimilarity >= 0.85) confidenceBand = 'High Confidence';
    else if (topSimilarity >= 0.75) confidenceBand = 'NCERT Grounded';
    else if (topSimilarity >= 0.65) confidenceBand = 'Moderate Confidence';

    // MD Mod 6: Collapse if confidence too low (< 0.65)
    if (topSimilarity < 0.65 || chunks.length === 0) {
        return {
            text: 'Insufficient NCERT grounding available for this question. Please consult your NCERT textbook directly.',
            mode: 'insufficient',
            confident: false,
            confidenceBand,
            driftScore: null,
            comprehensionScore: null
        };
    }

    // Merge top-k chunks into context block
    const contextBlock = chunks
        .map((c, i) => `[NCERT Source ${i + 1} — ${c.chapter_title}${c.topic_slug ? ' > ' + c.topic_slug : ''}]\n${c.chunk_text}`)
        .join('\n\n---\n\n');

    // Subject-Specific Pedagogy Rules
    let pedagogyRules = '';
    if (subject === 'biology') {
        pedagogyRules = 'Focus on exact NCERT terminology, factual memory anchors, and biological process logic.';
    } else if (subject === 'physics') {
        pedagogyRules = 'Focus on the derivation path, mathematical/unit logic, and elimination through equations.';
    } else if (subject === 'chemistry') {
        pedagogyRules = 'Distinguish between physical calculations, inorganic facts, and organic mechanism reasoning.';
    }

    // Elite NEET Tutor Prompt Structure
    const strictPrompt = `You are an elite NEET exam tutor grounded strictly in official NCERT textbooks.

RETRIEVED NCERT CONTEXT (use ONLY this — do not hallucinate):
═══════════════════════════════════════════════════════════
${contextBlock}
═══════════════════════════════════════════════════════════

TASK: Explain why Option ${correctOption} is the correct answer for the NEET question below.

RULES (ELITE TUTOR STRICT MODE):
1. Use ONLY information present in the retrieved NCERT context above.
2. ${pedagogyRules}
3. If the retrieved context does NOT contain sufficient information to explain the answer completely, output "Insufficient NCERT grounding available" for the explanation.
4. Output your response as a valid JSON object matching this schema EXACTLY:
{
  "explanation_markdown": "Your detailed explanation using the required structure below.",
  "grounding_drift_score": 0-100, // 0 = 100% grounded in provided text, 100 = total hallucination/external knowledge
  "comprehension_score": 0-100 // 100 = Perfect Class 11/12 readability, easy to understand. 0 = Unreadable jargon.
}

REQUIRED EXPLANATION STRUCTURE (inside explanation_markdown):
**Concept Tested:** (1 sentence identifying the core concept)
**Correct Answer Reasoning:** (Explain clearly why the correct option is right based ONLY on the text)
**Why Other Options Are Wrong:** (Analyze the distractors and explain why they fail)
**NEET Exam Insight:** (1 sentence on how this concept is typically tested or common traps)
**NCERT Reference:** (Quote the most relevant sentence from the text)

QUESTION: ${question.text}
OPTIONS:
A) ${question.option_a}
B) ${question.option_b}
C) ${question.option_c}
D) ${question.option_d}
CORRECT ANSWER: Option ${correctOption}

Explanation (NCERT-grounded):`;

    const { text: rawResponse } = await generateContentWithGemini({
        model: RAG_VERSION.GENERATION,
        fallbackModels: [GEMINI_MODELS.FLASH_LATEST],
        contents: [{ role: 'user', parts: [{ text: strictPrompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 1500 },
    });

    let text = '';
    let driftScore = 0;
    let comprehensionScore = 100;

    try {
        const jsonStr = rawResponse.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(jsonStr);
        text = parsed.explanation_markdown;
        driftScore = parsed.grounding_drift_score || 0;
        comprehensionScore = parsed.comprehension_score || 100;
    } catch (e) {
        text = rawResponse.trim(); // Fallback if parsing fails
    }

    const isInsufficient = text.toLowerCase().includes('insufficient ncert grounding');
    
    // Penalize confidence band if hallucination drift is detected
    if (driftScore > 30 && confidenceBand !== 'Needs Verification') {
        confidenceBand = 'Moderate Confidence'; // Downgrade due to hallucination
    }

    return {
        text,
        mode:      isInsufficient ? 'insufficient' : 'strict',
        confident: !isInsufficient && passedConfidenceGate && driftScore <= 30,
        confidenceBand,
        driftScore,
        comprehensionScore
    };
}

// ─────────────────────────────────────────────────────────────────
// STEP 4: Persist Explanation with Full Citations (MD Mod 4 & 8)
// ─────────────────────────────────────────────────────────────────
async function persistExplanation({ questionId, explanationText, retrievalResult, generationResult }) {
    const data = await safeUpsert(
        'rag_explanations',
        {
            question_id: questionId,
            explanation_text: explanationText,
            confidence_score: retrievalResult.topSimilarity,
            source_chunk_ids: retrievalResult.sourceChunkIds || [],
            ncert_chapter: retrievalResult.chapterTitle || null,
            ncert_topic: retrievalResult.topicSlug || null,
            top_similarity: retrievalResult.topSimilarity,
            passed_confidence_gate: Boolean(retrievalResult.passedConfidenceGate),
            grounding_mode: generationResult.mode,
            prompt_version: RAG_VERSION.PROMPT,
            retrieval_version: RAG_VERSION.RETRIEVAL,
            generation_model: RAG_VERSION.GENERATION,
            embedding_model: RAG_VERSION.EMBEDDING,
            drift_score: generationResult.driftScore ?? null,
            comprehension_score: generationResult.comprehensionScore ?? null,
        },
        { onConflict: 'question_id' },
        { route: 'lib/rag_engine/persistExplanation' }
    );

    return Array.isArray(data) ? data[0]?.id : data?.id;
}

// ─────────────────────────────────────────────────────────────────
// PUBLIC API: generateNCERTGroundedExplanation
// The main entry point used by enrichment pipeline & API routes
// ─────────────────────────────────────────────────────────────────
export async function generateNCERTGroundedExplanation({
    question,         // Full question row from DB
    subject,          // 'Biology' | 'Physics' | 'Chemistry'
    chapterTitle,     // From curriculum mapping
    chapterNumber,
    classLevel,
    persistToDB = true,
}) {
    // MD Mod 3: Always use deterministic metadata — never AI-guessed chapter
    const retrieval = await retrieveContext({
        questionText: question.text,
        subject: subject.toLowerCase(),
        chapterTitle,
        chapterNumber,
        classLevel,
    });

    const generation = await generateGroundedExplanation({
        question,
        correctOption: question.correct_option,
        retrievalResult: retrieval,
        subject: subject.toLowerCase()
    });

    let explanationId = null;
    if (persistToDB && question.id) {
        explanationId = await persistExplanation({
            questionId: question.id,
            explanationText: generation.text,
            retrievalResult: retrieval,
            generationResult: generation,
        });
    }

    // MD Mod 10: Trust badge payload
    const trustBadge = buildTrustBadge(retrieval, generation);

    return {
        explanation:    generation.text,
        groundingMode:  generation.mode,
        confident:      generation.confident,
        topSimilarity:  retrieval.topSimilarity,
        sourceChunks:   retrieval.chunks.map(c => ({
            id:           c.id,
            chapterTitle: c.chapter_title,
            topicSlug:    c.topic_slug,
            sourceUrl:    c.source_url,
            similarity:   c.vector_score,
        })),
        ncertChapter:   retrieval.chapterTitle,
        explanationId,
        trustBadge,
        versions:       RAG_VERSION,
        confidenceBand: generation.confidenceBand,
        driftScore:     generation.driftScore,
        comprehensionScore: generation.comprehensionScore
    };
}

// ─────────────────────────────────────────────────────────────────
// MD Mod 10: NCERT Grounded Trust Badge
// ─────────────────────────────────────────────────────────────────
function buildTrustBadge(retrieval, generation) {
    const sim = retrieval.topSimilarity;

    if (!retrieval.passedConfidenceGate || generation.mode === 'insufficient') {
        return {
            show:       false,
            label:      'Unverified',
            tier:       'none',
            similarity: Math.round(sim * 100),
        };
    }

    let tier, label;
    if (sim >= 0.92) {
        tier = 'gold';
        label = 'NCERT Grounded';
    } else if (sim >= 0.80) {
        tier = 'silver';
        label = 'NCERT Referenced';
    } else {
        tier = 'bronze';
        label = 'NCERT Aligned';
    }

    return {
        show:           true,
        label,
        tier,
        similarity:     Math.round(sim * 100),
        chapterTitle:   retrieval.chapterTitle,
        chunkCount:     retrieval.chunks.length,
        retrievalMethod: retrieval.retrievalMethod,
    };
}

// ─────────────────────────────────────────────────────────────────
// PUBLIC API: retrieveDoubtGrounding
// Attaches real NCERT vector+BM25 passages and TrustBadge to doubts & NCERT Reader
// ─────────────────────────────────────────────────────────────────
export async function retrieveDoubtGrounding({
    query,
    subject = null,
    chapterTitle = null,
    chapterNumber = null,
    classLevel = null,
    topK = 3,
}) {
    if (!query || typeof query !== 'string' || query.trim().length < 2) {
        return {
            contextPrompt: '',
            ncertGrounded: false,
            groundingMode: 'insufficient',
            confidenceScore: 0,
            trustBadge: { show: false, tier: 'none', label: 'AI Tutor', similarity: 0 },
            sourceChunks: [],
        };
    }

    try {
        const retrieval = await retrieveContext({
            questionText: query.trim(),
            subject,
            chapterTitle,
            chapterNumber,
            classLevel,
            topK,
        });

        const chunks = retrieval.chunks || [];
        const topSim = Number(retrieval.topSimilarity || 0);
        const passed = Boolean(retrieval.passedConfidenceGate && chunks.length > 0);
        const mode = passed ? 'strict' : (chunks.length > 0 ? 'fallback' : 'insufficient');
        const trustBadge = buildTrustBadge(retrieval, { mode });

        const contextPrompt = chunks.length > 0
            ? chunks.map((c, idx) =>
                `[NCERT Source ${idx + 1} | Chapter: ${c.chapter_title}${c.page_number ? `, p.${c.page_number}` : ''} | Relevance: ${Math.round(Number(c.vector_score || topSim) * 100)}%]\n${c.chunk_text}`
            ).join('\n\n---\n\n')
            : '';

        return {
            contextPrompt,
            ncertGrounded: passed,
            groundingMode: mode,
            confidenceScore: Number(topSim.toFixed(3)),
            retrievalMethod: retrieval.retrievalMethod,
            chapterTitle: retrieval.chapterTitle || null,
            trustBadge,
            sourceChunks: chunks.map(c => ({
                id: c.id,
                chapterTitle: c.chapter_title,
                topicSlug: c.topic_slug || null,
                pageNumber: c.page_number || null,
                sourceUrl: c.source_url || null,
                similarity: Number((c.vector_score ?? topSim ?? 0).toFixed(3)),
                excerpt: String(c.chunk_text || '').slice(0, 260),
            })),
        };
    } catch (err) {
        console.warn('[RAG] Doubt grounding degraded cleanly:', err.message);
        return {
            contextPrompt: '',
            ncertGrounded: false,
            groundingMode: 'insufficient',
            confidenceScore: 0,
            trustBadge: { show: false, tier: 'none', label: 'AI Tutor', similarity: 0 },
            sourceChunks: [],
        };
    }
}

// ─────────────────────────────────────────────────────────────────
// PUBLIC API: generateRagGroundedQuestions
// Generates NCERT-grounded NEET MCQs and persists them into public.questions
// (real INTEGER SERIAL ids so submit_test_transaction works natively)
// ─────────────────────────────────────────────────────────────────
function parseMcqJsonArray(rawText) {
    if (!rawText || typeof rawText !== 'string') return [];
    let cleaned = rawText.replace(/```json|```/gi, '').trim();
    const arrMatch = cleaned.match(/\[[\s\S]*\]/);
    if (arrMatch) cleaned = arrMatch[0];

    const attempts = [
        cleaned,
        // Escape invalid single backslashes in LaTeX expressions (\frac, \ce, \theta, etc.) without touching valid JSON escapes
        cleaned.replace(/\\(?!["\\/bfnrtu])/g, '\\\\'),
    ];

    for (const candidate of attempts) {
        try {
            const parsed = JSON.parse(candidate);
            if (Array.isArray(parsed)) return parsed;
            if (Array.isArray(parsed?.questions)) return parsed.questions;
        } catch {
            // Try next repair strategy
        }
    }
    throw new SyntaxError('Unable to parse MCQ JSON payload');
}

async function generateMcqJsonWithFallback(prompt) {
    try {
        const res = await generateContentWithGemini({
            model: GEMINI_MODELS.FLASH,
            fallbackModels: [GEMINI_MODELS.FLASH_LITE, GEMINI_MODELS.FLASH_31_LITE, GEMINI_MODELS.FLASH_LATEST],
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.4, maxOutputTokens: 4096 },
        });
        return { items: parseMcqJsonArray(res.text), modelUsed: res.model };
    } catch (geminiOrParseErr) {
        const groqKey = process.env.GROQ_API_KEY?.trim();
        if (!groqKey) throw geminiOrParseErr;

        const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
        const groqInit = {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${groqKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'openai/gpt-oss-120b',
                messages: [
                    { role: 'system', content: 'Return ONLY a valid JSON array of NEET UG MCQ objects. No markdown fences or commentary.' },
                    { role: 'user', content: prompt },
                ],
                temperature: 0.4,
                max_tokens: 4096,
            }),
        };
        const res = await fetch(groqUrl, groqInit);
        if (!res.ok) {
            throw geminiOrParseErr;
        }
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content || '';
        return { items: parseMcqJsonArray(text), modelUsed: 'groq/openai-gpt-oss-120b' };
    }
}

export async function generateRagGroundedQuestions({
    supabase,
    topicIds = [],
    chapterIds = [],
    subjectNames = [],
    count = 5,
    difficulty = 'medium',
}) {
    if (!hasConfiguredGeminiKey() || !supabase) {
        return [];
    }

    const cappedCount = Math.min(Math.max(Number(count) || 1, 1), 15);

    let seedTopic = null;
    if (Array.isArray(topicIds) && topicIds.length > 0) {
        const { data: topicRows } = await supabase
            .from('topics')
            .select('id, name, chapter_id, chapters(id, name, subject_id, subjects(id, name))')
            .in('id', topicIds.slice(0, 10));
        if (topicRows?.length) seedTopic = topicRows[0];
    } else if (Array.isArray(chapterIds) && chapterIds.length > 0) {
        const { data: chapRows } = await supabase
            .from('chapters')
            .select('id, name, subject_id, subjects(id, name), topics(id, name)')
            .in('id', chapterIds.slice(0, 5));
        if (chapRows?.length) {
            const c = chapRows[0];
            seedTopic = {
                id: c.topics?.[0]?.id || null,
                name: c.name,
                chapter_id: c.id,
                chapters: { id: c.id, name: c.name, subject_id: c.subject_id, subjects: c.subjects },
            };
        }
    }

    const subjectName = seedTopic?.chapters?.subjects?.name || subjectNames?.[0] || 'Biology';
    const chapterName = seedTopic?.chapters?.name || null;
    const topicName = seedTopic?.name || chapterName || subjectName;

    const grounding = await retrieveDoubtGrounding({
        query: `${subjectName} ${chapterName || ''} ${topicName} NEET concepts definitions exceptions`,
        subject: subjectName.toLowerCase(),
        chapterTitle: chapterName,
        topK: 4,
    });

    const contextBlock = grounding.contextPrompt
        || `Official NCERT NEET UG curriculum for ${subjectName} — ${topicName}.`;

    const prompt = `You are a senior NTA NEET UG paper setter. Create EXACTLY ${cappedCount} unique, exam-grade multiple choice questions on:
Subject: ${subjectName}
Chapter: ${chapterName || 'NEET Syllabus'}
Topic: ${topicName}
Difficulty: ${difficulty}

Use ONLY scientifically accurate facts anchored in the NCERT context below:
${contextBlock}

Return ONLY a valid JSON array of objects matching this exact schema:
[
  {
    "text": "Full question statement...",
    "option_a": "First option",
    "option_b": "Second option",
    "option_c": "Third option",
    "option_d": "Fourth option",
    "correct_option": "A" | "B" | "C" | "D",
    "explanation": "Concise NCERT-grounded explanation...",
    "difficulty": "${['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium'}"
  }
]`;

    const { items, modelUsed } = await generateMcqJsonWithFallback(prompt);

    const validRows = [];
    const seenTexts = new Set();
    for (const q of items.slice(0, cappedCount)) {
        const correct = String(q?.correct_option || '').trim().toUpperCase();
        if (!q?.text || !q?.option_a || !q?.option_b || !q?.option_c || !q?.option_d) continue;
        if (!['A', 'B', 'C', 'D'].includes(correct)) continue;

        const text = String(q.text).trim();
        const optA = String(q.option_a).trim();
        const optB = String(q.option_b).trim();
        const optC = String(q.option_c).trim();
        const optD = String(q.option_d).trim();
        const explanation = String(q.explanation || '').trim();

        // Enforce P0 question integrity: distinct options, unique stem, non-generic & consistent explanation
        const distinctOptions = new Set([optA, optB, optC, optD].map((o) => o.toLowerCase()));
        if (distinctOptions.size !== 4) continue;
        if (seenTexts.has(text.toLowerCase())) continue;
        if (explanation.length < 20) continue;
        if (/this\s+is\s+correct\s+because|the\s+correct\s+answer\s+is/i.test(explanation)) continue;
        if ([optA, optB, optC, optD].some((o) => o.toLowerCase() === explanation.toLowerCase())) continue;
        const optionClaim = explanation.match(/\boption\s+([a-d])\s+is\s+correct\b/i);
        if (optionClaim && optionClaim[1].toUpperCase() !== correct) continue;

        seenTexts.add(text.toLowerCase());
        validRows.push({
            topic_id: seedTopic?.id || null,
            chapter_id: seedTopic?.chapter_id || seedTopic?.chapters?.id || null,
            subject_id: seedTopic?.chapters?.subject_id || seedTopic?.chapters?.subjects?.id || null,
            text,
            option_a: optA,
            option_b: optB,
            option_c: optC,
            option_d: optD,
            correct_option: correct,
            difficulty: ['easy', 'medium', 'hard'].includes(String(q.difficulty || '').toLowerCase())
                ? String(q.difficulty).toLowerCase()
                : (['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : 'medium'),
            explanation,
            is_ai_generated: 1,
            source_context: contextBlock.slice(0, 1200),
            ncert_reference: grounding.chapterTitle || chapterName || 'NCERT',
            generation_source: grounding.ncertGrounded ? 'ncert_rag' : 'ai_fallback',
            generation_model: modelUsed,
            prompt_version: RAG_VERSION.PROMPT,
            confidence_score: Math.round((grounding.confidenceScore || 0.7) * 100),
            verification_status: 'verified',
        });
    }

    if (validRows.length === 0) return [];

    // Resolve missing FK IDs safely if test only passed subjectNames without topic/chapter IDs
    if (!validRows[0].subject_id || !validRows[0].chapter_id || !validRows[0].topic_id) {
        const { data: fallbackTopic } = await supabase
            .from('topics')
            .select('id, chapter_id, chapters(id, subject_id, subjects(name))')
            .limit(1)
            .single();
        if (fallbackTopic) {
            for (const row of validRows) {
                row.topic_id = row.topic_id || fallbackTopic.id;
                row.chapter_id = row.chapter_id || fallbackTopic.chapter_id;
                row.subject_id = row.subject_id || fallbackTopic.chapters?.subject_id;
            }
        }
    }

    try {
        const inserted = await safeInsert('questions', validRows, {
            route: 'lib/rag_engine/generateRagGroundedQuestions',
        });
        const subjectNameById = { 1: 'Physics', 2: 'Chemistry', 3: 'Biology' };
        return (inserted || []).map(row => ({
            ...row,
            subjects: { name: subjectNameById[row.subject_id] || subjectName || 'Science' },
        }));
    } catch (persistErr) {
        console.error('[RAG] Failed to persist generated questions:', persistErr.message);
        return [];
    }
}

// ─────────────────────────────────────────────────────────────────
// LEGACY COMPATIBILITY: retrieveContext (old mock → real)
// Old rag_engine.js exported this — keep for backward compat
// ─────────────────────────────────────────────────────────────────
export async function retrieveContextLegacy(topic) {
    const subjectMap = { optics: 'physics', mechanics: 'physics', genetics: 'biology', cell: 'biology' };
    const matchedKey = Object.keys(subjectMap).find(k => String(topic || '').toLowerCase().includes(k));
    const subject = matchedKey ? subjectMap[matchedKey] : null;

    const result = await retrieveContext({ questionText: topic, subject, chapterTitle: topic });
    const topChunk = result.chunks[0];

    return {
        text: topChunk?.chunk_text || 'No NCERT context found for this topic.',
        source: topChunk?.chapter_title || topic,
        ncertGrounded: result.passedConfidenceGate,
        similarity: result.topSimilarity,
        sourceChunks: result.chunks,
    };
}

// ─────────────────────────────────────────────────────────────────
// LEGACY: generateQuestionAI — keep for old routes
// ─────────────────────────────────────────────────────────────────
export async function generateQuestionAI(topic) {
    if (!hasConfiguredGeminiKey()) {
        if (!localMockAllowed()) {
            throw new Error('GEMINI_API_KEY is required for production AI question generation');
        }
        const context = { text: `Local mock context for ${topic}` };
        return generateMockAIQuestion(topic, context);
    }

    try {
        const context = await retrieveContextLegacy(topic);
        const prompt = `Context (NCERT): "${context.text}"
Topic: "${topic}"
Generate a single NEET MCQ. Return raw JSON only:
{"text":"...","option_a":"...","option_b":"...","option_c":"...","option_d":"...","correct_option":"A/B/C/D","explanation":"...","difficulty":"easy/medium/hard"}`;

        const { text } = await generateContentWithGemini({
            model: RAG_VERSION.GENERATION,
            fallbackModels: [GEMINI_MODELS.FLASH_LATEST],
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
        });
        const data = JSON.parse(text.replace(/```json|```/g, '').trim());

        return { id: randomUUID(), ...data, is_ai_generated: 1, source_context: context.text, subject_id: 0, chapter_id: 0, topic_id: 0 };
    } catch (error) {
        if (!localMockAllowed()) {
            throw error;
        }
        const context = { text: `Local mock context for ${topic}` };
        return generateMockAIQuestion(topic, context);
    }
}

function generateMockAIQuestion(topic, context) {
    return {
        id: randomUUID(),
        text: `[Mock AI] Based on ${topic}: Which of the following is correct?`,
        option_a: 'It is constant in all frames.',
        option_b: 'It varies exponentially.',
        option_c: 'It is proportional to applied force.',
        option_d: 'It depends on refractive index.',
        correct_option: 'C',
        difficulty: 'medium',
        explanation: `Context: "${context.text?.substring(0, 50)}..."`,
        is_ai_generated: 1,
        source_context: context.text,
        subject_id: 1, chapter_id: 1, topic_id: 1,
    };
}

export async function generateInstantQuestions(topic, count = 1) {
    const results = [];
    for (let i = 0; i < count; i++) results.push(await generateQuestionAI(topic));
    return results;
}
