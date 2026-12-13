import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';
import { safeInsert } from '@/lib/core/db-safe';
import { randomUUID } from 'crypto';
import { validateArray, validatePositiveInt } from '@/lib/validate';

export async function POST(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

        let _body;
        try { _body = await request.json(); } catch {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }

        const { subjects, chapters, chapter_name, topics, questionCount, difficulty } = _body;

        // Input validation
        if (subjects && !validateArray(subjects, 20)) return NextResponse.json({ error: 'Invalid subjects (must be array, max 20)' }, { status: 400 });
        if (chapters && !validateArray(chapters, 200)) return NextResponse.json({ error: 'Invalid chapters (must be array, max 200)' }, { status: 400 });
        if (topics && !validateArray(topics, 500)) return NextResponse.json({ error: 'Invalid topics (must be array, max 500)' }, { status: 400 });
        if (questionCount && validatePositiveInt(questionCount, 1, 200) === false) return NextResponse.json({ error: 'questionCount must be 1–200' }, { status: 400 });
        if (chapter_name && typeof chapter_name !== 'string') return NextResponse.json({ error: 'Invalid chapter name' }, { status: 400 });

        const SUBJECT_MAP = { 'physics': 1, 'chemistry': 2, 'biology': 3, '1': 1, '2': 2, '3': 3, 1: 1, 2: 2, 3: 3 };
        const normalizedSubjectIds = (subjects && subjects.length > 0)
            ? subjects.map(s => SUBJECT_MAP[String(s).toLowerCase()] || Number(s)).filter(id => Number.isInteger(id) && id > 0)
            : null;

        let chapterIds = [];
        const chapterStringNames = [];
        if (Array.isArray(chapters)) {
            for (const c of chapters) {
                const n = Number(c);
                if (Number.isInteger(n) && n > 0) chapterIds.push(n);
                else if (typeof c === 'string' && c.trim().length > 1) chapterStringNames.push(c.trim());
            }
        }
        if (chapter_name) chapterStringNames.push(chapter_name.trim());

        if (chapterStringNames.length > 0) {
            const { data: allChapters } = await supabase.from('chapters').select('id, name');
            for (const rawName of chapterStringNames) {
                const lower = rawName.toLowerCase();
                const words = rawName.replace(/[^a-zA-Z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
                const match = (allChapters || []).find(c => {
                    const cLow = c.name.toLowerCase();
                    return cLow === lower || cLow.includes(lower) || lower.includes(cLow) ||
                        (words.length > 0 && words.every(w => cLow.includes(w.toLowerCase())));
                });
                if (match && !chapterIds.includes(match.id)) chapterIds.push(match.id);
            }
            if (chapter_name && chapterIds.length === 0) {
                return NextResponse.json({ error: 'No matching NCERT chapter found for this name.' }, { status: 404 });
            }
        }

        const normalizedTopicIds = [];
        const topicNames = [];
        if (Array.isArray(topics)) {
            for (const t of topics) {
                const n = Number(t);
                if (Number.isInteger(n) && n > 0) normalizedTopicIds.push(n);
                else if (typeof t === 'string' && t.trim().length > 1) topicNames.push(t.trim());
            }
        }
        if (topicNames.length > 0) {
            const { data: allTopics } = await supabase.from('topics').select('id, name');
            for (const rawT of topicNames) {
                const low = rawT.toLowerCase();
                const match = (allTopics || []).find(t => t.name.toLowerCase() === low || t.name.toLowerCase().includes(low));
                if (match && !normalizedTopicIds.includes(match.id)) normalizedTopicIds.push(match.id);
            }
        }

        let query = supabase.from('questions').select('*, subjects(name)').eq('is_pyq', 1).neq('verification_status', 'archived_missing_media');

        if (difficulty && ['easy', 'medium', 'hard'].includes(String(difficulty).toLowerCase())) {
            query = query.eq('difficulty', String(difficulty).toLowerCase());
        }

        if (normalizedTopicIds.length > 0) {
            query = query.in('topic_id', normalizedTopicIds);
        } else if (chapterIds.length > 0) {
            query = query.in('chapter_id', chapterIds);
        } else if (normalizedSubjectIds && normalizedSubjectIds.length > 0) {
            query = query.in('subject_id', normalizedSubjectIds);
        }

        // Supabase JS doesn't support ORDER BY RANDOM(). We fetch a larger pool and shuffle.
        query = query.limit(2000);
        const { data: rawQuestions } = await query;

        if (!rawQuestions || rawQuestions.length === 0) {
            return NextResponse.json({ error: 'No PYQs available for the selected criteria. Try broadening your selection.' }, { status: 404 });
        }

        const questions = rawQuestions.sort(() => 0.5 - Math.random()).slice(0, questionCount || 20);

        const testId = randomUUID();
        const totalMarks = questions.length * 4;
        const config = JSON.stringify({ subjects, chapters: chapterIds, topics: normalizedTopicIds, type: 'pyq', questionCount: questions.length });

        await safeInsert('tests', {
            id: testId,
            user_id: decoded.id,
            type: 'pyq',
            config_json: config,
            total_questions: questions.length,
            total_marks: totalMarks,
            started_at: new Date().toISOString()
        }, {
            route: '/api/tests/pyq',
            userId: decoded.id,
        });

        const SUBJECT_NAMES = { 1: 'Physics', 2: 'Chemistry', 3: 'Biology' };
        const clientQuestions = questions.map((q, idx) => ({
            id: q.id, index: idx + 1, text: q.text,
            option_a: q.option_a, option_b: q.option_b, option_c: q.option_c, option_d: q.option_d,
            difficulty: q.difficulty,
            subject: q.subjects?.name || SUBJECT_NAMES[q.subject_id] || 'Science',
            subject_id: q.subject_id, chapter_id: q.chapter_id,
            topic_id: q.topic_id,
            year_asked: q.year_asked, exam_name: q.exam_name
        }));

        return NextResponse.json({
            testId, questions: clientQuestions, totalQuestions: questions.length,
            totalMarks, type: 'pyq', timeLimit: questions.length * 90
        });
    } catch (error) {
        console.error('PYQ Test generation error:', error);
        return NextResponse.json({ error: 'Failed to generate PYQ test. Please try again in a moment.' }, { status: 500 });
    }
}
