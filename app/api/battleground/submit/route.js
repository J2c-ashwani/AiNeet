import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { safeUpdate } from '@/lib/core/db-safe';
import { logAcademicEvent } from '@/lib/core/academic-timeline';
import { getUserFromRequest } from '@/lib/core/auth';
import { verifyAppCheck } from '@/lib/security/verify-app-check';
import { requireFeatureEnabled } from '@/lib/feature-flags';

export async function POST(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
        const appCheckResponse = await verifyAppCheck(request);
        if (appCheckResponse) return appCheckResponse;
        const featureDisabled = await requireFeatureEnabled('battleground');
        if (featureDisabled) return featureDisabled;

        let _body;

        try { _body = await request.json(); } catch (parseErr) {

            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

        }

        const { battleId, answers } = _body;
        const timeSpent = Number(_body.timeSpent ?? _body.timeTaken ?? 0);

        const { data: battle } = await supabase.from('battlegrounds').select('*').eq('id', battleId).single();
        if (!battle) return NextResponse.json({ error: 'Battleground not found' }, { status: 404 });

        const { data: participant } = await supabase
            .from('battleground_participants')
            .select('*')
            .eq('battleground_id', battleId)
            .eq('user_id', decoded.id)
            .single();

        if (!participant) return NextResponse.json({ error: 'You have not joined this battleground' }, { status: 403 });
        if (participant.submitted_at) return NextResponse.json({ error: 'Already submitted' }, { status: 400 });

        // Score the answers (accepts both array [{ questionId, selectedOption }] and map { questionId: option })
        const questions = JSON.parse(battle.questions_json);
        let correct = 0, incorrect = 0;

        const answerPairs = Array.isArray(answers)
            ? answers
            : (answers && typeof answers === 'object'
                ? Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption }))
                : []);

        for (const ans of answerPairs) {
            const q = questions.find(q => String(q.id) === String(ans.questionId));
            if (!q) continue;
            const chosen = ans.selectedOption ? String(ans.selectedOption).trim().toUpperCase() : null;
            if (chosen && chosen === String(q.correct_option || '').trim().toUpperCase()) correct++;
            else if (chosen) incorrect++;
        }

        const score = (correct * 4) - (incorrect * 1); // NEET marking scheme
        const unattempted = Math.max(0, questions.length - correct - incorrect);
        const totalMarks = questions.length * 4;
        const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

        // Atomic Check and Set using safeUpdate to prevent double-submit
        const participantMutations = supabase.from('battleground_participants');
        const { data: updateRes, error } = await participantMutations
            .update({
                score: score,
                correct_count: correct,
                incorrect_count: incorrect,
                time_spent_seconds: timeSpent || 0,
                submitted_at: new Date().toISOString()
            })
            .eq('battleground_id', battleId)
            .eq('user_id', decoded.id)
            .is('submitted_at', null)
            .select();

        if (error) throw error;

        if (!updateRes || updateRes.length === 0) {
            return NextResponse.json({ error: 'Already submitted or battle locked.' }, { status: 409 });
        }

        await logAcademicEvent({
            eventType: 'battle_finalized',
            userId: decoded.id,
            payload: { battleId, score, correct, incorrect },
            sourceRoute: '/api/battleground/submit'
        });

        return NextResponse.json({
            success: true,
            score,
            totalMarks,
            totalQuestions: questions.length,
            correct,
            incorrect,
            unattempted,
            accuracy,
            timeSpent,
            timeTakenSeconds: timeSpent,
        });

    } catch (error) {
        console.error('Battleground submit error:', error);
        return NextResponse.json({ error: 'Failed to submit answers. Please try again in a moment.' }, { status: 500 });
    }
}
