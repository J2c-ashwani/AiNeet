import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await getDb();

    const [subjectsRes, chaptersRes, topicsRes, oneLinersRes] = await Promise.all([
      supabase.from('subjects').select('*').order('id'),
      supabase.from('chapters').select('*').order('subject_id').order('class_level').order('order_index').order('id'),
      supabase.from('topics').select('*').order('chapter_id').order('id'),
      supabase.from('ncert_one_liners').select('chapter_id').eq('is_verified', true).limit(3000),
    ]);

    if (subjectsRes.error || chaptersRes.error || topicsRes.error) {
      throw new Error('Failed fetching syllabus data');
    }

    // Paginate questions cleanly to aggregate per-chapter & per-topic counts accurately
    let allQuestions = [];
    let offset = 0;
    const pageSize = 1000;
    let hasMore = true;
    while (hasMore) {
      const { data: qPage, error: qErr } = await supabase
        .from('questions')
        .select('chapter_id, topic_id, difficulty, is_pyq, verification_status')
        .neq('verification_status', 'archived_missing_media')
        .range(offset, offset + pageSize - 1);
      if (qErr) throw qErr;
      if (qPage && qPage.length > 0) {
        allQuestions = allQuestions.concat(qPage);
        offset += pageSize;
      }
      if (!qPage || qPage.length < pageSize) hasMore = false;
    }

    const chapterStats = {};
    const topicStats = {};
    for (const q of allQuestions) {
      if (!chapterStats[q.chapter_id]) {
        chapterStats[q.chapter_id] = { total: 0, pyq: 0, easy: 0, medium: 0, hard: 0 };
      }
      const cs = chapterStats[q.chapter_id];
      cs.total++;
      if (q.is_pyq === 1) cs.pyq++;
      if (q.difficulty === 'easy') cs.easy++;
      else if (q.difficulty === 'medium' || q.difficulty === 'neet') cs.medium++;
      else if (q.difficulty === 'hard') cs.hard++;

      if (q.topic_id) {
        topicStats[q.topic_id] = (topicStats[q.topic_id] || 0) + 1;
      }
    }

    const oneLinerMap = {};
    for (const ol of (oneLinersRes.data || [])) {
      oneLinerMap[ol.chapter_id] = (oneLinerMap[ol.chapter_id] || 0) + 1;
    }

    const result = (subjectsRes.data || []).map(s => ({
      ...s,
      chapters: (chaptersRes.data || [])
        .filter(c => c.subject_id === s.id)
        .map(c => {
          const cs = chapterStats[c.id] || { total: 0, pyq: 0, easy: 0, medium: 0, hard: 0 };
          return {
            ...c,
            pyq_count: cs.pyq,
            question_counts: {
              total: cs.total,
              easy: cs.easy,
              medium: cs.medium,
              hard: cs.hard,
            },
            one_liner_count: oneLinerMap[c.id] || 0,
            topics: (topicsRes.data || [])
              .filter(t => t.chapter_id === c.id && !['general', 'miscellaneous'].includes(String(t.name || '').toLowerCase()))
              .map(t => ({
                ...t,
                question_count: topicStats[t.id] || 0,
              })),
          };
        }),
    }));

    return NextResponse.json({ subjects: result });
  } catch (error) {
    console.error('Syllabus error:', error);
    return NextResponse.json({ error: 'Failed to fetch syllabus. Please try again in a moment.' }, { status: 500 });
  }
}
