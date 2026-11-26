import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { safeInsert } from '@/lib/core/db-safe';
import { rateLimit } from '@/lib/rate-limit';
import { isFeatureEnabled } from '@/lib/feature-flags';

export async function POST(request) {
    try {
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
        const deviceHash = request.headers.get('x-device-print') || 'unknown';

        // 1. Multi-Layer Cost Protection (Hostel Support vs Bot Block)
        // IP-level limit removed: shared NAT/school networks share IPs — would block legitimate users.
        // Device fingerprint limit is the effective abuse gate for the acquisition funnel.
        if (deviceHash !== 'unknown') {
            const deviceLimit = await rateLimit(`diag:device:${deviceHash}`, 5, 86400000, 'open'); // fail-open: prefer access over blocking on Redis failure
            if (!deviceLimit.success) return NextResponse.json({ error: 'You\'ve reached today\'s diagnostic limit. Come back tomorrow or sign up to get unlimited tests!', limitReached: true }, { status: 429 });
        }

        const supabase = await getDb();

        // 2. The 70/30 Hybrid Execution Model (Defaulting entirely to Bio for minimal friction)
        console.log('[ACQUISITION FUNNEL] Fetching 7 Biology PYQs...');
        
        // Grab biology subjects (Botany / Zoology - assuming generic subject_ids 3 & 4 or string matching)
        // Hardcoding standard NEET Biology fallback
        const { data: fetchPyq, error: dbErr } = await supabase.from('questions')
            .select('*')
            .eq('is_pyq', 1)
            .limit(200);

        if (dbErr) throw dbErr;

        // Filter for Bio roughly and shuffle
        const bioQuestions = (fetchPyq || [])
            .filter(q => q.subject_id === 3 || q.subject_id === 4 || q.text?.toLowerCase().includes('cell') || q.text?.toLowerCase().includes('plant'))
            .sort(() => Math.random() - 0.5);

        const databaseFallbackMode = bioQuestions.length < 7;
        let questions = databaseFallbackMode ? (fetchPyq || []).sort(() => Math.random() - 0.5).slice(0, 7) : bioQuestions.slice(0, 7);

        // 3. Dynamic RAG Call (3 Questions) to maintain "AI Magic" premium feel.
        // The remote kill switch must be able to force a pure-DB diagnostic during AI quota incidents.
        const aiEnabled = await isFeatureEnabled('ai_generation');
        if (aiEnabled) {
            console.log('[ACQUISITION FUNNEL] Generating 3 Dynamic Biology RAG Questions...');
            try {
                const { generateRagGroundedQuestions } = await import('@/lib/rag_engine');
                const ragQuestions = await generateRagGroundedQuestions({
                    supabase,
                    subjectNames: ['Biology'],
                    count: 3,
                    difficulty: 'medium',
                });
                if (Array.isArray(ragQuestions) && ragQuestions.length > 0) {
                    questions.push(...ragQuestions);
                }
            } catch (llmErr) {
                console.error('[ACQUISITION FUNNEL] RAG generation failed, substituting from DB pool:', llmErr?.message);
            }
        } else {
            console.warn('[ACQUISITION FUNNEL] AI generation disabled by feature flag, using DB-only diagnostic');
        }

        if (questions.length < 10) {
            console.warn('[ACQUISITION FUNNEL] Filling remaining diagnostic slots from DB pool');
            // If LLM dies, grab 3 more from DB to ensure they don't bounce
            const safetyNets = (fetchPyq || []).sort(() => Math.random() - 0.5).slice(0, 15).filter(sq => !questions.some(q => q.id === sq.id)).slice(0, 10 - questions.length);
            questions.push(...safetyNets);
        }

        // 4. Secure Payload stripping (Crucial for Silent Backend Grading security in Phase 2)
        // We MUST NOT send `correct_option` down to the client so they cannot forge scores
        const clientQuestions = questions.map((q, idx) => ({
            id: q.id, 
            index: idx + 1, 
            text: q.text,
            option_a: q.option_a, 
            option_b: q.option_b, 
            option_c: q.option_c, 
            option_d: q.option_d,
            is_ai_generated: q.is_ai_generated ? 1 : 0
            // Notice: correct_option and explanation are stripped entirely!
        }));

        console.log(`[ACQUISITION FUNNEL] Successfully handed off stateless test bundle to frontend.`);

        return NextResponse.json({
            success: true,
            questions: clientQuestions,
            totalQuestions: clientQuestions.length,
            timeLimit: clientQuestions.length * 90 // 90 seconds per question pacing
        });

    } catch (error) {
        console.error('Diagnostic Generation Error:', error);
        return NextResponse.json({ error: 'Failed to generate diagnostic context' }, { status: 500 });
    }
}
