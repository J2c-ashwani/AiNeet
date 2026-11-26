import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';

/**
 * Challenge Details API
 * Retrieves authoritative synchronized questions for 1v1 WhatsApp Duels.
 */
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Challenge ID is required' }, { status: 400 });
        }

        const supabase = await getDb();
        const { data: battle, error } = await supabase
            .from('battles')
            .select(`
                *,
                users (name, xp, level)
            `)
            .eq('id', id)
            .single();

        if (error || !battle) {
            return NextResponse.json({ error: 'Challenge not found' }, { status: 404 });
        }

        let parsedQuestions = [];
        try {
            parsedQuestions = typeof battle.questions === 'string'
                ? JSON.parse(battle.questions)
                : (battle.questions || []);
        } catch (e) {
            parsedQuestions = [];
        }

        // Strip correct_option and explanation so duel answers cannot be cheated client-side
        const safeQuestions = (Array.isArray(parsedQuestions) ? parsedQuestions : []).map(q => ({
            id: q.id,
            text: q.text,
            option_a: q.option_a,
            option_b: q.option_b,
            option_c: q.option_c,
            option_d: q.option_d,
            subject_id: q.subject_id,
            difficulty: q.difficulty || 'medium',
        }));

        return NextResponse.json({
            id: battle.id,
            challengeId: battle.id,
            creator_name: battle.users?.name || 'Aspirant',
            creator_xp: battle.users?.xp || 0,
            creator_level: battle.users?.level || 1,
            questions: safeQuestions,
            timeLimitSeconds: 600, // 10 minutes for 10 Qs
        });
    } catch (err) {
        console.error('Challenge Details Error:', err);
        return NextResponse.json({ error: 'Failed to retrieve challenge details' }, { status: 500 });
    }
}
