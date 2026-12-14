import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';
import { safeUpsert } from '@/lib/core/db-safe';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const VALID_LEVELS = ['easy', 'medium', 'hard'];
const SUBJECT_MAP = { physics: 1, chemistry: 2, biology: 3, '1': 1, '2': 2, '3': 3 };

async function fetchAllVerifiedQuestionSummary(supabase) {
  let rows = [];
  let offset = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase
      .from('questions')
      .select('id, chapter_id, topic_id, difficulty')
      .eq('verification_status', 'verified')
      .range(offset, offset + pageSize - 1);
    if (error) throw error;
    if (data && data.length > 0) rows = rows.concat(data);
    if (!data || data.length < pageSize) break;
    offset += pageSize;
  }
  return rows;
}

export async function GET(request) {
  try {
    const supabase = await getDb();
    const user = await getUserFromRequest(request).catch(() => null);
    const { searchParams } = new URL(request.url);
    const chapterIdParam = searchParams.get('chapterId');
    const levelParam = (searchParams.get('difficulty') || 'easy').toLowerCase();
    const level = VALID_LEVELS.includes(levelParam) ? levelParam : 'easy';
    const subjectParam = searchParams.get('subject');
    const classParam = searchParams.get('classLevel');
    const topicIdParam = searchParams.get('topicId');

    // Mode A: Single Chapter DPP Practice Sheet (3-level filtered + restored attempt state)
    if (chapterIdParam) {
      const chapterId = Number(chapterIdParam);
      if (!Number.isInteger(chapterId) || chapterId <= 0) {
        return NextResponse.json({ error: 'Valid chapterId is required' }, { status: 400 });
      }

      const [chRes, subjRes, topRes, allQRes, attemptsRes] = await Promise.all([
        supabase.from('chapters').select('id, subject_id, name, class_level, order_index').eq('id', chapterId).single(),
        supabase.from('subjects').select('id, name, icon, color').order('id'),
        supabase.from('topics').select('id, name').eq('chapter_id', chapterId).order('id'),
        supabase
          .from('questions')
          .select('id, subject_id, chapter_id, topic_id, text, option_a, option_b, option_c, option_d, correct_option, difficulty, explanation, year_asked, exam_name, is_pyq, ncert_reference')
          .eq('chapter_id', chapterId)
          .eq('verification_status', 'verified')
          .order('id', { ascending: true }),
        user
          ? supabase
              .from('dpp_attempts')
              .select('question_id, difficulty, selected_option, is_correct, attempted_at')
              .eq('user_id', user.id)
              .eq('chapter_id', chapterId)
          : Promise.resolve({ data: [] }),
      ]);

      if (chRes.error || !chRes.data) {
        return NextResponse.json({ error: 'Chapter not found' }, { status: 404 });
      }
      if (allQRes.error) throw allQRes.error;

      const subjectsById = Object.fromEntries((subjRes.data || []).map(s => [s.id, s]));
      const topicsById = Object.fromEntries((topRes.data || []).map(t => [t.id, t.name]));
      const attemptsByQId = Object.fromEntries((attemptsRes.data || []).map(a => [a.question_id, a]));

      const allChapterQs = allQRes.data || [];
      const normalizeDiff = d => (d === 'neet' ? 'medium' : (VALID_LEVELS.includes(d) ? d : 'medium'));

      const levelStats = {
        easy: { total: 0, attempted: 0, correct: 0 },
        medium: { total: 0, attempted: 0, correct: 0 },
        hard: { total: 0, attempted: 0, correct: 0 },
      };

      for (const q of allChapterQs) {
        const d = normalizeDiff(q.difficulty);
        levelStats[d].total++;
        const att = attemptsByQId[q.id];
        if (att) {
          levelStats[d].attempted++;
          if (att.is_correct) levelStats[d].correct++;
        }
      }

      const topicFilter = topicIdParam ? Number(topicIdParam) : null;
      const filteredQs = allChapterQs.filter(q => {
        if (normalizeDiff(q.difficulty) !== level) return false;
        if (topicFilter && Number.isInteger(topicFilter) && q.topic_id !== topicFilter) return false;
        return true;
      });

      const questions = filteredQs.map((q, idx) => {
        const prev = attemptsByQId[q.id] || null;
        return {
          id: q.id,
          index: idx + 1,
          chapter_id: q.chapter_id,
          topic_id: q.topic_id,
          topic_name: topicsById[q.topic_id] || 'Core Concept',
          difficulty: normalizeDiff(q.difficulty),
          text: q.text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          year_asked: q.year_asked,
          exam_name: q.exam_name,
          is_pyq: q.is_pyq,
          ncert_reference: q.ncert_reference,
          attempted: Boolean(prev),
          // Reveal correct answer & solution ONLY if user already solved this DPP item
          user_attempt: prev
            ? {
                selected_option: prev.selected_option,
                is_correct: prev.is_correct,
                correct_option: q.correct_option,
                explanation: q.explanation,
                attempted_at: prev.attempted_at,
              }
            : null,
        };
      });

      return NextResponse.json({
        chapter: {
          ...chRes.data,
          subject_name: subjectsById[chRes.data.subject_id]?.name || 'NEET',
        },
        topics: (topRes.data || []).filter(t => !['general', 'miscellaneous'].includes(String(t.name || '').toLowerCase())),
        difficulty: level,
        levelStats,
        questions,
        totalQuestions: questions.length,
        authenticated: Boolean(user),
      });
    }

    // Mode B: All 80 Chapters Browser with 3-Level DPP Counts & Progress
    const [subjectsRes, chaptersRes, questionRows, userAttemptsRes] = await Promise.all([
      supabase.from('subjects').select('id, name, icon, color').order('id'),
      supabase.from('chapters').select('id, subject_id, name, class_level, order_index').order('subject_id').order('class_level').order('order_index').order('id'),
      fetchAllVerifiedQuestionSummary(supabase),
      user
        ? supabase.from('dpp_attempts').select('chapter_id, difficulty, is_correct').eq('user_id', user.id).limit(5000)
        : Promise.resolve({ data: [] }),
    ]);

    if (subjectsRes.error || chaptersRes.error) {
      throw new Error('Failed to load DPP chapters');
    }

    const subjFilter = subjectParam && subjectParam !== 'all'
      ? (SUBJECT_MAP[String(subjectParam).toLowerCase()] || Number(subjectParam))
      : null;
    const classFilter = classParam && classParam !== 'all' ? Number(classParam) : null;

    const countsByChapter = {};
    for (const q of questionRows) {
      if (!countsByChapter[q.chapter_id]) {
        countsByChapter[q.chapter_id] = { easy: 0, medium: 0, hard: 0, total: 0 };
      }
      const d = q.difficulty === 'neet' ? 'medium' : (VALID_LEVELS.includes(q.difficulty) ? q.difficulty : 'medium');
      countsByChapter[q.chapter_id][d]++;
      countsByChapter[q.chapter_id].total++;
    }

    const progressByChapter = {};
    for (const a of (userAttemptsRes.data || [])) {
      if (!progressByChapter[a.chapter_id]) {
        progressByChapter[a.chapter_id] = {
          easy: { attempted: 0, correct: 0 },
          medium: { attempted: 0, correct: 0 },
          hard: { attempted: 0, correct: 0 },
        };
      }
      const d = VALID_LEVELS.includes(a.difficulty) ? a.difficulty : 'medium';
      progressByChapter[a.chapter_id][d].attempted++;
      if (a.is_correct) progressByChapter[a.chapter_id][d].correct++;
    }

    const subjectNameMap = Object.fromEntries((subjectsRes.data || []).map(s => [s.id, s.name]));
    const chapters = (chaptersRes.data || [])
      .filter(c => (!subjFilter || c.subject_id === subjFilter) && (!classFilter || c.class_level === classFilter))
      .map(c => ({
        ...c,
        subject_name: subjectNameMap[c.subject_id] || 'NEET',
        counts: countsByChapter[c.id] || { easy: 0, medium: 0, hard: 0, total: 0 },
        progress: progressByChapter[c.id] || {
          easy: { attempted: 0, correct: 0 },
          medium: { attempted: 0, correct: 0 },
          hard: { attempted: 0, correct: 0 },
        },
      }));

    return NextResponse.json({
      subjects: subjectsRes.data || [],
      chapters,
      authenticated: Boolean(user),
    });
  } catch (error) {
    console.error('DPP GET error:', error);
    return NextResponse.json({ error: 'Failed to load Chapterwise DPP' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const supabase = await getDb();
    const user = await getUserFromRequest(request).catch(() => null);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
    const rl = await rateLimit(user ? `user:${user.id}:dpp:submit` : `ip:${ip}:dpp:submit`, 120, 60000, 'soft');
    if (!rl.success) {
      return NextResponse.json({ error: 'Too many submissions. Please wait a moment.' }, { status: 429 });
    }

    const body = await request.json().catch(() => ({}));
    const questionId = Number(body.questionId);
    const selectedOption = String(body.selectedOption || '').trim().toUpperCase();

    if (!Number.isInteger(questionId) || questionId <= 0) {
      return NextResponse.json({ error: 'Valid questionId is required' }, { status: 400 });
    }
    if (!['A', 'B', 'C', 'D'].includes(selectedOption)) {
      return NextResponse.json({ error: 'selectedOption must be A, B, C, or D' }, { status: 400 });
    }

    const { data: q, error: qErr } = await supabase
      .from('questions')
      .select('id, chapter_id, difficulty, correct_option, explanation, ncert_reference')
      .eq('id', questionId)
      .single();

    if (qErr || !q) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const isCorrect = selectedOption === String(q.correct_option || '').trim().toUpperCase();
    const diff = VALID_LEVELS.includes(q.difficulty) ? q.difficulty : 'medium';

    let saved = false;
    if (user) {
      await safeUpsert(
        'dpp_attempts',
        {
          user_id: user.id,
          question_id: q.id,
          chapter_id: q.chapter_id,
          difficulty: diff,
          selected_option: selectedOption,
          is_correct: isCorrect,
          attempted_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,question_id' },
        { route: '/api/dpp', userId: user.id }
      );
      saved = true;
    }

    return NextResponse.json({
      questionId: q.id,
      chapterId: q.chapter_id,
      difficulty: diff,
      selectedOption,
      isCorrect,
      correctOption: q.correct_option,
      explanation: q.explanation || 'Step-by-step NCERT solution will be updated shortly.',
      ncertReference: q.ncert_reference || null,
      saved,
    });
  } catch (error) {
    console.error('DPP POST error:', error);
    return NextResponse.json({ error: 'Failed to check DPP answer' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const chapterId = Number(searchParams.get('chapterId'));
    const difficulty = (searchParams.get('difficulty') || '').toLowerCase();

    if (!Number.isInteger(chapterId) || chapterId <= 0) {
      return NextResponse.json({ error: 'Valid chapterId is required' }, { status: 400 });
    }

    const supabase = await getDb();
    let del = supabase.from('dpp_attempts').delete().eq('user_id', user.id).eq('chapter_id', chapterId);
    if (VALID_LEVELS.includes(difficulty)) {
      del = del.eq('difficulty', difficulty);
    }
    const { error } = await del;
    if (error) throw error;

    return NextResponse.json({ reset: true, chapterId, difficulty: VALID_LEVELS.includes(difficulty) ? difficulty : 'all' });
  } catch (error) {
    console.error('DPP DELETE error:', error);
    return NextResponse.json({ error: 'Failed to reset DPP sheet' }, { status: 500 });
  }
}
