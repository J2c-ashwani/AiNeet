
import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/core/auth';
import { sanitizeString } from '@/lib/validate';
import { rateLimit } from '@/lib/rate-limit';
import { requireFeatureEnabled } from '@/lib/feature-flags';
import { retrieveDoubtGrounding } from '@/lib/rag_engine';
import { callAIWithFallback } from '@/lib/ai-engine';

export async function POST(request) {
    try {
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        const featureDisabled = await requireFeatureEnabled('rag_explanations');
        if (featureDisabled) return featureDisabled;

        // Rate limit: 20 requests per minute per user
        const rl = await rateLimit(`user:${decoded.id}:explain`, 20, 60000, 'soft');
        if (!rl.success) {
            return NextResponse.json({ error: 'Too many requests. Please wait a moment.', retryAfter: Math.ceil((rl.reset - Date.now()) / 1000) }, { status: 429 });
        }

        let _body;
        try { _body = await request.json(); } catch {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }

        const { text, bookId, subject, chapterTitle, chapterNumber, classLevel } = _body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 });
        }

        const cleanText = sanitizeString(text, 2000);
        if (cleanText.length < 2) {
            return NextResponse.json({ error: 'Text is too short' }, { status: 400 });
        }

        const cleanBookId = bookId ? sanitizeString(String(bookId), 128) : null;
        const cleanSubject = subject ? sanitizeString(String(subject), 32) : null;
        const cleanChapter = chapterTitle ? sanitizeString(String(chapterTitle), 200) : null;

        // Real Hybrid Vector + BM25 NCERT RAG retrieval
        const grounding = await retrieveDoubtGrounding({
            query: cleanChapter ? `${cleanChapter}: ${cleanText}` : cleanText,
            subject: cleanSubject,
            chapterTitle: cleanChapter,
            chapterNumber: Number.isInteger(Number(chapterNumber)) ? Number(chapterNumber) : null,
            classLevel: [11, 12].includes(Number(classLevel)) ? Number(classLevel) : null,
            topK: 3,
        });

        const systemPrompt = `You are an expert NEET UG coach grounded strictly in NCERT textbooks${cleanBookId ? ` (Book: ${cleanBookId})` : ''}.
${grounding.contextPrompt ? `\nRETRIEVED NCERT PASSAGES:\n${grounding.contextPrompt}\n` : ''}
Explain the highlighted concept or chapter clearly for NEET preparation.
Structure:
1. **Core Concept**: Clear, NCERT-faithful summary.
2. **Must-Know Keywords & Exceptions**: Exact NCERT terms/values tested in MCQs.
3. **NEET Exam Focus**: High-yield question pattern or trap to watch out for.
Format with clean Markdown and LaTeX ($...$) for equations/formulas where helpful.`;

        const aiResult = await callAIWithFallback(systemPrompt, `Explain this NCERT topic/excerpt:\n"${cleanText}"`);

        return NextResponse.json({
            explanation: aiResult.text,
            provider: aiResult.provider,
            ncertGrounded: grounding.ncertGrounded,
            groundingMode: grounding.groundingMode,
            confidenceScore: grounding.confidenceScore,
            trustBadge: grounding.trustBadge,
            sourceChunks: grounding.sourceChunks,
        });

    } catch (error) {
        console.error('Explain error:', error);
        return NextResponse.json({ error: 'Failed to explain. Please try again in a moment.' }, { status: 500 });
    }
}
