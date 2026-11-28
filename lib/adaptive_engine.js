import { getDb } from './core/db.js';
import { safeUpsert } from './core/db-safe';
import crypto from 'crypto';

// Constants for Elo Rating System
const K_FACTOR = 32; // Volatility factor (higher = faster changes)
const DEFAULT_RATING = 1200; // Starting rating for new users/questions

/**
 * Calculate expected score based on ratings
 * E_a = 1 / (1 + 10 ^ ((R_b - R_a) / 400))
 */
function getExpectedScore(ratingA, ratingB) {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

/**
 * Update dynamic difficulty for a question based on user interaction (atomic upsert — no 23505 race).
 */
export async function updateQuestionDifficulty(questionId, isCorrect, userMastery) {
    const supabase = await getDb();
    const qIdStr = String(questionId);

    const { data: qStats } = await supabase
        .from('question_difficulty_dynamic')
        .select('difficulty_score, attempts, correct_attempts')
        .eq('question_id', qIdStr)
        .maybeSingle();

    const currentDiff = qStats?.difficulty_score ?? DEFAULT_RATING;
    const actualScore = isCorrect ? 0 : 1;

    const expectedScore = getExpectedScore(currentDiff, userMastery || DEFAULT_RATING);
    let shift = K_FACTOR * (actualScore - expectedScore);

    // Wave 5: Adaptive Engine Hardening (P0) - Calibration Drift Cap
    if (shift > 16) shift = 16;
    if (shift < -16) shift = -16;

    const newDiff = currentDiff + shift;

    await safeUpsert('question_difficulty_dynamic', {
        question_id: qIdStr,
        difficulty_score: newDiff,
        attempts: (qStats?.attempts || 0) + 1,
        correct_attempts: (qStats?.correct_attempts || 0) + (isCorrect ? 1 : 0),
        last_updated: new Date().toISOString()
    }, { onConflict: 'question_id' }, {
        route: 'adaptive_engine/updateQuestionDifficulty',
    });

    return newDiff;
}

/**
 * Update user mastery for a topic (atomic upsert — no 23505 race).
 */
export async function updateUserMastery(userId, topicId, isCorrect, questionDifficulty) {
    if (!topicId) return DEFAULT_RATING;
    const supabase = await getDb();
    const topicStr = String(topicId);

    const { data: uStats } = await supabase
        .from('user_topic_mastery')
        .select('mastery_score, questions_attempted')
        .eq('user_id', userId)
        .eq('topic_id', topicStr)
        .maybeSingle();

    const currentMastery = uStats?.mastery_score ?? DEFAULT_RATING;
    const actualScore = isCorrect ? 1 : 0;
    const expectedScore = getExpectedScore(currentMastery, questionDifficulty || DEFAULT_RATING);

    const newMastery = currentMastery + K_FACTOR * (actualScore - expectedScore);

    await safeUpsert('user_topic_mastery', {
        user_id: userId,
        topic_id: topicStr,
        mastery_score: newMastery,
        questions_attempted: (uStats?.questions_attempted || 0) + 1,
        last_updated: new Date().toISOString()
    }, { onConflict: 'user_id,topic_id' }, {
        route: 'adaptive_engine/updateUserMastery',
        userId,
    });

    return newMastery;
}

/**
 * Select the next best question for adaptive practice
 */
export async function getAdaptiveQuestion(userId, subjectId, topicId = null, excludeIds = []) {
    const supabase = await getDb();

    // Get user mastery
    let targetRating = DEFAULT_RATING;
    if (topicId) {
        // Wave 5: Harm Prevention (P0)
        // Check if this weak topic has been punitively drilled too much today
        const todayStr = new Date().toISOString().split('T')[0];
        const { count: dailyTopicNudges } = await supabase.from('recommendation_explanations')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('recommended_topic_id', topicId)
            .gte('created_at', todayStr);
            
        if (dailyTopicNudges >= 3) {
            // Harm prevention: block doom-loops. Force general subject recommendation instead.
            console.warn(`[Harm Prevention] User ${userId} trapped in topic ${topicId} loop. Reverting to subject-level adaptive.`);
            topicId = null; 
        }

        if (topicId) {
            const { data: uStats } = await supabase
                .from('user_topic_mastery')
                .select('mastery_score')
                .eq('user_id', userId)
                .eq('topic_id', String(topicId))
                .single();
            if (uStats) targetRating = uStats.mastery_score;
        }
    } 
    
    if (!topicId) {
        // Average mastery for the whole subject
        const { data: subjectTopics } = await supabase
            .from('user_topic_mastery')
            .select(`
                mastery_score,
                topics!inner(chapters!inner(subject_id))
            `)
            .eq('user_id', userId)
            .eq('topics.chapters.subject_id', subjectId);

        if (subjectTopics && subjectTopics.length > 0) {
            const sum = subjectTopics.reduce((acc, row) => acc + row.mastery_score, 0);
            targetRating = sum / subjectTopics.length;
        }
    }

    const idealDiff = targetRating + 20;

    // Fetch verified candidate pool without broken embedded FKs, then hydrate dynamic difficulties separately
    let query = supabase.from('questions').select('*');

    // Wave 5: Verification Pipeline (P0)
    // Serve verified, teacher_verified, or high-confidence ai_reviewed questions
    query = query.or('verification_status.eq.verified,verification_status.eq.teacher_verified,and(verification_status.eq.ai_reviewed,confidence_score.gt.97)');

    if (topicId) {
        query = query.eq('topic_id', topicId);
    } else if (subjectId) {
        // Find chapter ids first...
        const { data: chapters } = await supabase.from('chapters').select('id').eq('subject_id', subjectId);
        const chapterIds = (chapters || []).map(c => c.id);
        if (chapterIds.length === 0) return null;
        query = query.in('chapter_id', chapterIds);
    }

    // Limit pool to keep memory low, but high enough to find fresh questions
    const { data: qPool, error: poolErr } = await query.limit(500);
    if (poolErr) {
        console.error('[Adaptive] Candidate pool query error:', poolErr.message);
        return null;
    }

    if (!qPool || qPool.length === 0) return null;

    // Filter out excludes
    const excludeSet = new Set(excludeIds.map(String));
    let validQs = qPool.filter(q => !excludeSet.has(String(q.id)));

    // Fetch user's answered questions to filter further (fallback gracefully if relationship unavailable)
    const { data: answered } = await supabase.from('tests')
        .select(`test_answers(question_id)`)
        .eq('user_id', userId)
        .limit(100);

    const answeredSet = new Set();
    if (answered) {
        answered.forEach(test => {
            (test.test_answers || []).forEach(ans => answeredSet.add(String(ans.question_id)));
        });
    }

    validQs = validQs.filter(q => !answeredSet.has(String(q.id)));
    if (validQs.length === 0) return null;

    // Hydrate dynamic difficulty ratings separately (no FK join required)
    const poolIds = validQs.slice(0, 200).map(q => String(q.id));
    const { data: diffRows } = await supabase
        .from('question_difficulty_dynamic')
        .select('question_id, difficulty_score')
        .in('question_id', poolIds);
    const diffMap = new Map((diffRows || []).map(d => [String(d.question_id), Number(d.difficulty_score || DEFAULT_RATING)]));

    // Shuffle before sorting so equal-difficulty questions randomize cleanly across tests
    validQs.sort(() => 0.5 - Math.random());
    validQs.sort((a, b) => {
        const diffA = diffMap.get(String(a.id)) ?? DEFAULT_RATING;
        const diffB = diffMap.get(String(b.id)) ?? DEFAULT_RATING;
        return Math.abs(diffA - idealDiff) - Math.abs(diffB - idealDiff);
    });

    if (validQs.length > 0) {
        const best = validQs[0];
        const bestDiff = diffMap.get(String(best.id)) ?? DEFAULT_RATING;

        // Wave 5: Explainability Logging & Decision Hashing (P0/P1)
        const engineVersion = 'v2.0_governed';
        const rawPayload = {
            reason: `Selected nearest difficulty. User mastery: ${targetRating.toFixed(1)}. Ideal difficulty: ${idealDiff.toFixed(1)}. Selected difficulty: ${bestDiff.toFixed(1)}. Distance: Math.abs(${bestDiff.toFixed(1)} - ${idealDiff.toFixed(1)}).`,
            confidence_score: best.confidence_score,
            verification_status: best.verification_status,
            pool_size: validQs.length
        };

        // Generate cryptographic hash of the exact state for forensic replayability
        const hashPayload = `${userId}:${topicId}:${targetRating}:${idealDiff}:${best.id}:${engineVersion}`;
        const decisionHash = crypto.createHash('sha256').update(hashPayload).digest('hex');

        supabase.from('recommendation_explanations').insert({
            user_id: userId,
            action_type: 'adaptive_test_generation',
            recommended_topic_id: topicId || subjectId,
            recommended_question_ids: [best.id],
            user_mastery_snapshot: targetRating,
            target_difficulty: idealDiff,
            explanation_payload: rawPayload,
            engine_version: engineVersion,
            decision_hash: decisionHash
        }).then(() => {}).catch(e => console.error('Explainability log failed', e));

        return {
            ...best,
            difficulty: bestDiff
        };
    }

    return null;
}
