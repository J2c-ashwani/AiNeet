import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/core/auth';
import { generateDoubtResponse } from '@/lib/ai-engine';
import { retrieveDoubtGrounding } from '@/lib/rag_engine';
import { rateLimit } from '@/lib/rate-limit';
import { requireFeatureEnabled } from '@/lib/feature-flags';

export async function POST(request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const featureDisabled = await requireFeatureEnabled('ai_generation');
    if (featureDisabled) return featureDisabled;

    const rl = await rateLimit(`user:${user.id}:doubts:solve`, 20, 60000, 'soft');
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment.', retryAfter: Math.ceil((rl.reset - Date.now()) / 1000) },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const questionText = body.questionText || body.message || body.question;
    const imageBase64 = body.imageBase64;
    const mimeType = body.mimeType || 'image/jpeg';

    if (!questionText && !imageBase64) {
      return NextResponse.json({ error: 'Question text or image is required' }, { status: 400 });
    }
    if (typeof imageBase64 === 'string' && imageBase64.length > 6 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Image is too large. Please capture a tighter crop of the question.' },
        { status: 413 }
      );
    }

    const prompt = questionText || 'Please extract and solve this NEET MCQ/doubt image step by step with NCERT-grounded guidance.';

    // Retrieve NCERT textbook grounding for text doubts cleanly before answering
    const grounding = questionText
      ? await retrieveDoubtGrounding({
          query: String(questionText),
          subject: body.subject || null,
          chapterTitle: body.chapterTitle || null,
        })
      : {
          contextPrompt: '',
          ncertGrounded: false,
          groundingMode: 'insufficient',
          confidenceScore: 0,
          trustBadge: { show: false, tier: 'none', label: 'AI Vision', similarity: 0 },
          sourceChunks: [],
        };

    const answer = await generateDoubtResponse(
      prompt,
      grounding.contextPrompt,
      user,
      imageBase64,
      mimeType
    );

    return NextResponse.json({
      answer,
      text: answer,
      solution: answer,
      provider: grounding.ncertGrounded ? 'rag+ai-engine' : 'ai-engine',
      ncertGrounded: grounding.ncertGrounded,
      groundingMode: grounding.groundingMode,
      confidenceScore: grounding.confidenceScore,
      trustBadge: grounding.trustBadge,
      sourceChunks: grounding.sourceChunks,
    }, { status: 200 });
  } catch (err) {
    console.error('Mobile doubt solve error:', err);
    return NextResponse.json({
      error: 'AI service is temporarily unavailable. Please try again in a moment.',
    }, { status: 500 });
  }
}
