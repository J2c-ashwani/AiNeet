import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { safeInsert } from '@/lib/core/db-safe';
import { logAcademicEvent } from '@/lib/core/academic-timeline';
import { getUserFromRequest } from '@/lib/core/auth';
import { randomUUID } from 'crypto';
import { rateLimit } from '@/lib/rate-limit';
import { validateArray, validateEnum, validatePositiveInt } from '@/lib/validate';
import { isFeatureEnabled, requireFeatureEnabled } from '@/lib/feature-flags';
import { generateRagGroundedQuestions } from '@/lib/rag_engine';
import { allOrThrow } from '@/lib/async';

export async function POST(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

        let _body;

        try { _body = await request.json(); } catch (parseErr) {

            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

        }

        const {
            subjects,
            subject,
            chapters,
            topics,
            topic,
            difficulty,
            questionCount,
            type,
            year,
            allowAiFill,
        } = _body;

        const subjectList = Array.isArray(subjects)
            ? subjects
            : (typeof subject === 'string' && subject.trim() ? [subject.trim()] : null);
        const topicList = Array.isArray(topics)
            ? topics
            : (typeof topic === 'string' && topic.trim() ? [topic.trim()] : null);

        // Input validation - expanded limits for multi-topic custom tests
        if (subjects && !validateArray(subjects, 20)) return NextResponse.json({ error: 'Invalid subjects (must be array, max 20)' }, { status: 400 });
        if (chapters && !validateArray(chapters, 200)) return NextResponse.json({ error: 'Invalid chapters (must be array, max 200)' }, { status: 400 });
        if (topics && !validateArray(topics, 500)) return NextResponse.json({ error: 'Invalid topics (must be array, max 500)' }, { status: 400 });
        if (questionCount && validatePositiveInt(questionCount, 1, 200) === false) return NextResponse.json({ error: 'questionCount must be 1–200' }, { status: 400 });
        if (type && !validateEnum(type, ['custom', 'topic', 'practice', 'mock', 'chapter', 'ai_generated', 'pyq', 'yearly_pyq'])) {
            return NextResponse.json({ error: 'Invalid test type' }, { status: 400 });
        }
        if (difficulty && !validateEnum(difficulty, ['easy', 'medium', 'hard', 'all', 'neet', 'mixed'])) {
            return NextResponse.json({ error: 'Invalid difficulty' }, { status: 400 });
        }
        if (year && typeof year !== 'string') return NextResponse.json({ error: 'Invalid year format' }, { status: 400 });

        const canonicalType = (type === 'topic' || type === 'practice') ? 'custom' : (type || 'custom');
        const effectiveDifficulty = (!difficulty || difficulty === 'all' || difficulty === 'neet' || difficulty === 'mixed')
            ? 'all'
            : difficulty;

        // Rate Limiting (20 req/hour per User)
        const rateKey = decoded ? `user:${decoded.id}:gen` : `ip:${request.headers.get('x-forwarded-for')}:gen`;
        const limitPos = await rateLimit(rateKey, 20, 3600000, 'open');
        if (!limitPos.success) {
            return NextResponse.json({ error: 'You have reached the test generation limit for this hour.' }, { status: 429 });
        }

        // GROWTH ENGINE: Free trial mock + referral unlock
        if (canonicalType === 'mock') {
            const isPrivileged = decoded.plan_type === 'pro'
                || decoded.plan_type === 'plus'
                || decoded.plan_type === 'premium'
                || decoded.subscription_tier === 'pro'
                || decoded.subscription_tier === 'premium';
            if (!isPrivileged) {
                const { count: mocksAttempted } = await supabase
                    .from('tests')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', decoded.id)
                    .eq('type', 'mock');
                
                // Allow first full mock free for onboarding/testing
                if ((mocksAttempted || 0) >= 1) {
                    const { count: referralsCount } = await supabase
                        .from('users')
                        .select('*', { count: 'exact', head: true })
                        .eq('referred_by', decoded.id);
                    if ((referralsCount || 0) < 1) {
                        return NextResponse.json({
                            error: 'You have completed your free Grand Mock. Refer 1 friend to unlock unlimited mocks!',
                            locked: true,
                            feature: 'grand_mock'
                        }, { status: 403 });
                    }
                }
            }
        }

        // MONETIZATION: Usage Limit Check
        if (decoded && canonicalType === 'ai_generated') {
            const featureDisabled = await requireFeatureEnabled('ai_generation');
            if (featureDisabled) return featureDisabled;

            const { UsageTracker } = await import('@/lib/usage');
            const check = await UsageTracker.checkLimit(decoded.id, decoded.plan_type || decoded.subscription_tier, 'test');
            if (!check.allowed) {
                return NextResponse.json({ error: check.message + " (Available in Pro Plan)" }, { status: 403 });
            }
            await UsageTracker.incrementUsage(decoded.id, 'test', 0);
        }

        let limit = questionCount;
        if (!limit) {
            if (canonicalType === 'mock' || canonicalType === 'yearly_pyq') limit = 180;
            else if (canonicalType === 'chapter') limit = 30;
            else limit = 20;
        }

        // Normalize subject names to integer IDs (e.g. 'physics' -> 1, 'chemistry' -> 2, 'biology' -> 3)
        const SUBJECT_MAP = {
            'physics': 1, 'chemistry': 2, 'biology': 3,
            '1': 1, '2': 2, '3': 3,
            1: 1, 2: 2, 3: 3
        };

        const normalizedSubjectIds = (subjectList && subjectList.length > 0)
            ? subjectList.map(s => SUBJECT_MAP[String(s).toLowerCase()] || Number(s)).filter(id => Number.isInteger(id) && id > 0)
            : [];

        // Normalize chapters (supports integer IDs AND chapter name strings)
        const normalizedChapterIds = [];
        const chapterNameQueries = [];
        if (chapters && chapters.length > 0) {
            for (const c of chapters) {
                const n = Number(c);
                if (Number.isInteger(n) && n > 0) normalizedChapterIds.push(n);
                else if (typeof c === 'string' && c.trim().length > 1) chapterNameQueries.push(c.trim());
            }
        }
        if (chapterNameQueries.length > 0) {
            const { data: allChaps } = await supabase.from('chapters').select('id, name');
            if (allChaps?.length) {
                for (const nameQ of chapterNameQueries) {
                    const lower = nameQ.toLowerCase();
                    const hit = allChaps.find(c => c.name.toLowerCase() === lower || c.name.toLowerCase().includes(lower));
                    if (hit && !normalizedChapterIds.includes(hit.id)) normalizedChapterIds.push(hit.id);
                }
            }
        }

        // Normalize topics (supports integer IDs AND topic name strings e.g. from "Practice Weak Area")
        const normalizedTopicIds = [];
        const topicNameQueries = [];
        if (topicList && topicList.length > 0) {
            for (const t of topicList) {
                const n = Number(t);
                if (Number.isInteger(n) && n > 0) normalizedTopicIds.push(n);
                else if (typeof t === 'string' && t.trim().length > 1) topicNameQueries.push(t.trim());
            }
        }
        if (topicNameQueries.length > 0) {
            const { data: allTopics } = await supabase.from('topics').select('id, name');
            if (allTopics?.length) {
                for (const nameQ of topicNameQueries) {
                    const lower = nameQ.toLowerCase();
                    const hit = allTopics.find(t => t.name.toLowerCase() === lower || t.name.toLowerCase().includes(lower) || lower.includes(t.name.toLowerCase()));
                    if (hit && !normalizedTopicIds.includes(hit.id)) normalizedTopicIds.push(hit.id);
                }
            }
        }

        // Build Supabase Query
        let queryBuilder = supabase.from('questions').select('*, subjects(name)').neq('verification_status', 'archived_missing_media');

        // Hierarchy priority: topics -> chapters -> subjects
        if (normalizedTopicIds.length > 0 && canonicalType !== 'yearly_pyq') {
            queryBuilder = queryBuilder.in('topic_id', normalizedTopicIds);
        } else if (normalizedChapterIds.length > 0 && canonicalType !== 'yearly_pyq') {
            queryBuilder = queryBuilder.in('chapter_id', normalizedChapterIds);
        } else if (normalizedSubjectIds.length > 0 && canonicalType !== 'yearly_pyq') {
            queryBuilder = queryBuilder.in('subject_id', normalizedSubjectIds);
        }

        if (effectiveDifficulty !== 'all' && canonicalType !== 'yearly_pyq') {
            queryBuilder = queryBuilder.eq('difficulty', effectiveDifficulty);
        }
        if (canonicalType === 'yearly_pyq' && year) {
            queryBuilder = queryBuilder.ilike('year_asked', `%${year}%`);
            queryBuilder = queryBuilder.eq('is_pyq', 1);
        }
        if (canonicalType === 'pyq') {
            queryBuilder = queryBuilder.eq('is_pyq', 1);
        }

        let questions = [];
        if (canonicalType === 'ai_generated') {
            const ragQuestions = await generateRagGroundedQuestions({
                supabase,
                topicIds: normalizedTopicIds,
                chapterIds: normalizedChapterIds,
                subjectNames: subjectList || [],
                count: Math.min(limit, 15),
                difficulty: effectiveDifficulty,
            });
            questions.push(...ragQuestions);
        }

        if (questions.length < limit) {
            const isFullNeetMockBlueprint = canonicalType === 'mock'
                && limit >= 180
                && normalizedTopicIds.length === 0
                && normalizedChapterIds.length === 0
                && (normalizedSubjectIds.length === 0 || normalizedSubjectIds.length === 3)
                && effectiveDifficulty === 'all';

            if (isFullNeetMockBlueprint) {
                const bioTarget = Math.round(limit * 0.5);
                const phyTarget = Math.round(limit * 0.25);
                const chemTarget = Math.max(1, limit - bioTarget - phyTarget);
                const [phyRes, chemRes, bioRes] = await allOrThrow([
                    supabase.from('questions').select('*, subjects(name)').eq('subject_id', 1).neq('verification_status', 'archived_missing_media').limit(600),
                    supabase.from('questions').select('*, subjects(name)').eq('subject_id', 2).neq('verification_status', 'archived_missing_media').limit(800),
                    supabase.from('questions').select('*, subjects(name)').eq('subject_id', 3).neq('verification_status', 'archived_missing_media').limit(1200),
                ]);
                const pick = (rows, n) => (rows || []).sort(() => Math.random() - 0.5).slice(0, n);
                const blueprintQs = [
                    ...pick(phyRes.data, phyTarget),
                    ...pick(chemRes.data, chemTarget),
                    ...pick(bioRes.data, bioTarget),
                ];
                const seenIds = new Set(questions.map(q => q.id));
                for (const q of blueprintQs) {
                    if (!seenIds.has(q.id) && questions.length < limit) {
                        questions.push(q);
                        seenIds.add(q.id);
                    }
                }
            }

            if (questions.length < limit) {
                const { data: fetchQuestions, error } = await queryBuilder.limit(1000);
                if (error) throw error;
                const existingIds = new Set(questions.map(q => q.id));
                const shuffled = (fetchQuestions || [])
                    .filter(q => !existingIds.has(q.id))
                    .sort(() => Math.random() - 0.5)
                    .slice(0, limit - questions.length);
                questions.push(...shuffled);
            }
        }

        // Scoped gap-filling ONLY (never silently pad partial-syllabus tests with unstudied chapters/subjects,
        // and never mix other years into a year-specific official PYQ paper)
        const hasScopedSelection = normalizedTopicIds.length > 0 || normalizedChapterIds.length > 0 || normalizedSubjectIds.length > 0 || canonicalType === 'yearly_pyq';
        if (canonicalType === 'yearly_pyq' && questions.length > 0) {
            // Balance 180-Q yearly PYQ mocks cleanly along NEET blueprint (45 Phy, 45 Chem, 90 Bio) when pool exceeds limit
            const bySubj = { 1: [], 2: [], 3: [] };
            for (const q of questions) {
                (bySubj[q.subject_id] || bySubj[3]).push(q);
            }
            const pick = (arr, n) => arr.sort(() => 0.5 - Math.random()).slice(0, n);
            const phyTarget = Math.min(bySubj[1].length, Math.round(limit * 0.25));
            const chemTarget = Math.min(bySubj[2].length, Math.round(limit * 0.25));
            const bioTarget = Math.min(bySubj[3].length, Math.max(1, limit - phyTarget - chemTarget));
            const picked = [...pick(bySubj[1], phyTarget), ...pick(bySubj[2], chemTarget), ...pick(bySubj[3], bioTarget)];
            if (picked.length < limit) {
                const used = new Set(picked.map(q => q.id));
                const rest = questions.filter(q => !used.has(q.id)).slice(0, limit - picked.length);
                picked.push(...rest);
            }
            questions = picked.slice(0, limit);
        }
        if (questions.length < limit) {
            const extraNeeded = limit - questions.length;
            const existingIds = questions.map(q => q.id);

            if (canonicalType === 'yearly_pyq') {
                // Authentic year-wise PYQ papers strictly return only that year's verified PYQs (no cross-year dilution)
                console.log(`[yearly_pyq] Year ${year} returned ${questions.length}/${limit} verified questions without cross-year mixing.`);
            } else {
                // Step 1: Relax only difficulty within the exact selected scope
                if (effectiveDifficulty !== 'all') {
                    let relaxedQuery = supabase.from('questions').select('*, subjects(name)').neq('verification_status', 'archived_missing_media');
                    if (existingIds.length > 0) relaxedQuery = relaxedQuery.not('id', 'in', `(${existingIds.join(',')})`);
                    if (normalizedTopicIds.length > 0) relaxedQuery = relaxedQuery.in('topic_id', normalizedTopicIds);
                    else if (normalizedChapterIds.length > 0) relaxedQuery = relaxedQuery.in('chapter_id', normalizedChapterIds);
                    else if (normalizedSubjectIds.length > 0) relaxedQuery = relaxedQuery.in('subject_id', normalizedSubjectIds);

                    const { data: relaxedData } = await relaxedQuery.limit(500);
                    if (relaxedData && relaxedData.length > 0) {
                        questions.push(...relaxedData.sort(() => 0.5 - Math.random()).slice(0, limit - questions.length));
                    }
                }

                // Step 2: Explicit opt-in NCERT RAG fill on studied scope
                if (questions.length < limit && allowAiFill === true) {
                    const aiEnabled = await isFeatureEnabled('ai_generation');
                    if (aiEnabled) {
                        const ragExtra = await generateRagGroundedQuestions({
                            supabase,
                            topicIds: normalizedTopicIds,
                            chapterIds: normalizedChapterIds,
                            subjectNames: subjectList || [],
                            count: Math.min(limit - questions.length, 10),
                            difficulty: effectiveDifficulty,
                        });
                        questions.push(...ragExtra);
                    }
                }

                // Step 3: Broad fill ONLY when user requested an unscoped full-syllabus mock/custom test
                if (questions.length < limit && !hasScopedSelection) {
                    const remainingGap = limit - questions.length;
                    const allExistingIds = questions.map(q => q.id);
                    let broadGapQuery = supabase.from('questions').select('*, subjects(name)').neq('verification_status', 'archived_missing_media');
                    if (allExistingIds.length > 0) {
                        broadGapQuery = broadGapQuery.not('id', 'in', `(${allExistingIds.join(',')})`);
                    }
                    const { data: broadGapData } = await broadGapQuery.limit(1000);
                    if (broadGapData && broadGapData.length > 0) {
                        const broadExtra = broadGapData.sort(() => Math.random() - 0.5).slice(0, remainingGap);
                        questions.push(...broadExtra);
                    }
                }
            }
        }

        if (questions.length === 0) {
            return NextResponse.json({
                error: 'No verified questions found for your exact selected topics yet. Select more topics, pick the chapter, or enable AI NCERT generation.'
            }, { status: 404 });
        }

        const testId = randomUUID();
        const totalMarks = questions.length * 4;
        const shortfall = questions.length < limit ? {
            requested: limit,
            returned: questions.length,
            missing: limit - questions.length,
            scopedToStudiedSyllabus: hasScopedSelection,
            canAiFill: hasScopedSelection,
            message: `Included ${questions.length} verified questions strictly from your studied selection (${limit} requested). Unstudied chapters were NOT added.`,
        } : null;
        const config = JSON.stringify({
            subjects: subjectList,
            chapters: normalizedChapterIds,
            topics: normalizedTopicIds,
            difficulty: effectiveDifficulty,
            questionCount: questions.length,
            type: canonicalType,
        });

        const timeLimitSeconds = canonicalType === 'mock' ? 10800 : questions.length * 90;
        const now = new Date();
        const startedAt = now.toISOString();
        const expiresAt = new Date(now.getTime() + timeLimitSeconds * 1000).toISOString();

        await safeInsert('tests', {
            id: testId,
            user_id: decoded.id,
            type: canonicalType,
            config_json: config,
            total_questions: questions.length,
            total_marks: totalMarks,
            started_at: startedAt,
            expires_at: expiresAt
        }, { route: '/api/tests/generate', userId: decoded.id });

        await logAcademicEvent({
            eventType: 'test_generated',
            userId: decoded.id,
            testId,
            payload: { type: canonicalType, questionCount: questions.length, timeLimitSeconds },
            sourceRoute: '/api/tests/generate'
        });

        const SUBJECT_NAMES = { 1: 'Physics', 2: 'Chemistry', 3: 'Biology' };
        const clientQuestions = questions.map((q, idx) => ({
            id: q.id,
            index: idx + 1,
            text: q.text,
            option_a: q.option_a,
            option_b: q.option_b,
            option_c: q.option_c,
            option_d: q.option_d,
            difficulty: q.difficulty,
            subject: q.subjects?.name || SUBJECT_NAMES[q.subject_id] || 'Science',
            subject_id: q.subject_id,
            chapter_id: q.chapter_id,
            topic_id: q.topic_id,
            year_asked: q.year_asked,
            is_ai_generated: q.is_ai_generated ? 1 : 0,
            ncert_reference: q.ncert_reference || null,
        }));

        return NextResponse.json({
            testId,
            questions: clientQuestions,
            totalQuestions: questions.length,
            requestedQuestions: limit,
            totalMarks,
            type: canonicalType,
            shortfall,
            timeLimit: timeLimitSeconds,
            startedAt,
            expiresAt
        });
    } catch (error) {
        console.error('Test generation error:', error);
        return NextResponse.json({ error: 'Failed to generate test. Please try again in a moment.' }, { status: 500 });
    }
}
