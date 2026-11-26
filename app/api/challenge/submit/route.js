import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';
import { safeUpdate } from '@/lib/core/db-safe';
import { verifyAppCheck } from '@/lib/security/verify-app-check';

/**
 * POST /api/challenge/submit
 * Server-side grading for 1v1 WhatsApp Duels (stored in public.battles).
 */
export async function POST(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) {
            return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
        }

        const appCheckResponse = await verifyAppCheck(request);
        if (appCheckResponse) return appCheckResponse;

        const body = await request.json().catch(() => ({}));
        const challengeId = body.challengeId || body.testId;
        const answers = body.answers;
        const timeTaken = Number(body.timeTaken || body.timeSpent || 0);

        if (!challengeId) {
            return NextResponse.json({ error: 'Challenge ID is required' }, { status: 400 });
        }

        const { data: battle, error: fetchErr } = await supabase
            .from('battles')
            .select('id, user_id, user_score, opponent_id, opponent_score, outcome, questions')
            .eq('id', challengeId)
            .single();

        if (fetchErr || !battle) {
            return NextResponse.json({ error: 'Challenge not found' }, { status: 404 });
        }

        let questions = [];
        try {
            questions = typeof battle.questions === 'string'
                ? JSON.parse(battle.questions)
                : (battle.questions || []);
        } catch {
            questions = [];
        }

        if (!Array.isArray(questions) || questions.length === 0) {
            return NextResponse.json({ error: 'Challenge questions unavailable' }, { status: 500 });
        }

        const answerMap = new Map();
        if (Array.isArray(answers)) {
            for (const item of answers) {
                if (item && item.questionId !== undefined) {
                    answerMap.set(String(item.questionId), item.selectedOption ?? null);
                }
            }
        } else if (answers && typeof answers === 'object') {
            for (const [qId, opt] of Object.entries(answers)) {
                answerMap.set(String(qId), opt);
            }
        }

        // Fetch authoritative explanations from DB if missing from battle snapshot
        const numericIds = questions.map(q => Number(q.id)).filter(n => Number.isInteger(n) && n > 0);
        let fullById = {};
        if (numericIds.length > 0) {
            const { data: dbQs } = await supabase
                .from('questions')
                .select('id, correct_option, explanation')
                .in('id', numericIds);
            if (dbQs) {
                for (const r of dbQs) fullById[String(r.id)] = r;
            }
        }

        let correct = 0;
        let incorrect = 0;
        let unattempted = 0;

        const gradedQuestions = questions.map(q => {
            const full = fullById[String(q.id)] || {};
            const correctOption = String(q.correct_option || full.correct_option || '').trim().toUpperCase();
            const userOptRaw = answerMap.get(String(q.id));
            const selectedOption = userOptRaw ? String(userOptRaw).trim().toUpperCase() : null;

            let status = 'unattempted';
            if (!selectedOption) {
                unattempted++;
            } else if (selectedOption === correctOption) {
                correct++;
                status = 'correct';
            } else {
                incorrect++;
                status = 'incorrect';
            }

            return {
                questionId: q.id,
                text: q.text,
                selectedOption,
                correctOption,
                explanation: q.explanation || full.explanation || null,
                status,
                isCorrect: status === 'correct',
            };
        });

        const score = (correct * 4) - incorrect;
        const maxScore = questions.length * 4;
        const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

        const isCreator = battle.user_id === decoded.id;
        const updatePayload = isCreator
            ? { user_score: score }
            : {
                opponent_id: decoded.id,
                opponent_name: decoded.name || decoded.email || 'Challenger',
                opponent_score: score,
                outcome: typeof battle.user_score === 'number'
                    ? (score > battle.user_score ? 'challenger_won' : (score < battle.user_score ? 'creator_won' : 'draw'))
                    : 'completed',
            };

        await safeUpdate('battles', { id: battle.id }, updatePayload, {
            route: '/api/challenge/submit',
            userId: decoded.id,
        });

        return NextResponse.json({
            success: true,
            challengeId: battle.id,
            testId: battle.id,
            score,
            totalMarks: maxScore,
            totalQuestions: questions.length,
            correct,
            incorrect,
            unattempted,
            accuracy,
            timeTakenSeconds: timeTaken,
            creatorScore: isCreator ? score : battle.user_score,
            opponentScore: isCreator ? battle.opponent_score : score,
            answers: gradedQuestions,
        });
    } catch (error) {
        console.error('Challenge submit error:', error);
        return NextResponse.json({ error: 'Failed to submit challenge' }, { status: 500 });
    }
}
