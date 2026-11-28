
import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';
import { safeInsert } from '@/lib/core/db-safe';
import { getAdaptiveQuestion } from '@/lib/adaptive_engine';
import { sanitizeString, validatePositiveInt } from '@/lib/validate';

export async function POST(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

        let _body;

        try { _body = await request.json(); } catch (parseErr) {

            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

        }

        const body = _body;
        let subjectId = body.subjectId ? sanitizeString(String(body.subjectId), 128) : null;
        let rawTopic = body.topicId
            ? sanitizeString(String(body.topicId), 128)
            : (Array.isArray(body.topics) && body.topics.length > 0 ? sanitizeString(String(body.topics[0]), 128) : null);
        const count = validatePositiveInt(body.count, 1, 50) || 10;

        const SUBJECT_MAP = { 'physics': 1, 'chemistry': 2, 'biology': 3, '1': 1, '2': 2, '3': 3, 1: 1, 2: 2, 3: 3 };
        if (subjectId && SUBJECT_MAP[String(subjectId).toLowerCase()]) {
            subjectId = SUBJECT_MAP[String(subjectId).toLowerCase()];
        } else if (subjectId && !/^\d+$/.test(String(subjectId))) {
            subjectId = null;
        } else if (subjectId) {
            subjectId = Number(subjectId);
        }

        let topicId = null;
        if (rawTopic) {
            if (/^\d+$/.test(rawTopic)) {
                topicId = Number(rawTopic);
            } else {
                const { data: matchedTopic } = await supabase
                    .from('topics')
                    .select('id, chapters(subject_id)')
                    .ilike('name', `%${rawTopic}%`)
                    .limit(1)
                    .maybeSingle();
                if (matchedTopic) {
                    topicId = matchedTopic.id;
                    if (!subjectId && matchedTopic.chapters?.subject_id) {
                        subjectId = matchedTopic.chapters.subject_id;
                    }
                }
            }
        }

        if (!subjectId && !topicId) {
            subjectId = 1; // Default to Physics
        }

        const selectedQuestions = [];
        const excludeIds = [];

        // Iteratively select questions based on adaptive logic
        for (let i = 0; i < count; i++) {
            // We pass excludeIds to prevent duplicates in this session
            const question = await getAdaptiveQuestion(decoded.id, subjectId, topicId, excludeIds);

            if (question) {
                selectedQuestions.push(question);
                excludeIds.push(question.id);
            } else {
                // If we run out of unique questions matching criteria, break early
                break;
            }
        }

        if (selectedQuestions.length === 0) {
            return NextResponse.json({ error: 'No questions available for this criteria' }, { status: 404 });
        }

        // Create Test Record
        const testId = randomUUID();
        const totalMarks = selectedQuestions.length * 4;
        const config = JSON.stringify({ subjectId, topicId, type: 'adaptive', questionCount: selectedQuestions.length });
        const timeLimitSeconds = selectedQuestions.length * 90;
        const now = new Date();
        const startedAt = now.toISOString();
        const expiresAt = new Date(now.getTime() + timeLimitSeconds * 1000).toISOString();

        await safeInsert('tests', {
            id: testId,
            user_id: decoded.id,
            type: 'adaptive',
            config_json: config,
            total_questions: selectedQuestions.length,
            total_marks: totalMarks,
            started_at: startedAt,
            expires_at: expiresAt
        }, {
            route: '/api/tests/adaptive',
            userId: decoded.id,
        });

        const SUBJECT_NAMES = { 1: 'Physics', 2: 'Chemistry', 3: 'Biology' };
        // Return questions (hide correct option)
        const clientQuestions = selectedQuestions.map(q => ({
            id: q.id,
            text: q.text,
            option_a: q.option_a,
            option_b: q.option_b,
            option_c: q.option_c,
            option_d: q.option_d,
            subject: SUBJECT_NAMES[q.subject_id] || SUBJECT_NAMES[subjectId] || 'Science',
            subject_id: q.subject_id,
            year_asked: q.year_asked,
            difficulty_score: Math.round(q.difficulty)
        }));

        return NextResponse.json({
            testId,
            questions: clientQuestions,
            totalQuestions: selectedQuestions.length,
            totalMarks,
            timeLimit: timeLimitSeconds,
            type: 'adaptive',
            startedAt,
            expiresAt
        });

    } catch (error) {
        console.error('Adaptive generation error:', error);
        return NextResponse.json({ error: 'Failed to generate adaptive test. Please try again in a moment.' }, { status: 500 });
    }
}
