import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';

export const dynamic = 'force-dynamic';

const SUBJECT_MAP = {
  physics: 1,
  chemistry: 2,
  biology: 3,
  '1': 1,
  '2': 2,
  '3': 3,
};

export async function GET(request) {
  try {
    const supabase = await getDb();
    const { searchParams } = new URL(request.url);
    const subjectParam = searchParams.get('subjectId') || searchParams.get('subject');
    const classLevelParam = searchParams.get('classLevel') || searchParams.get('class');
    const chapterIdParam = searchParams.get('chapterId');
    const categoryParam = searchParams.get('category');
    const searchParam = searchParams.get('q')?.trim();

    let query = supabase
      .from('ncert_one_liners')
      .select('id, subject_id, chapter_id, topic_id, class_level, chapter_title, category, one_liner, exam_trap_note, ncert_reference, order_index')
      .eq('is_verified', true)
      .order('subject_id', { ascending: true })
      .order('class_level', { ascending: true })
      .order('chapter_id', { ascending: true })
      .order('order_index', { ascending: true })
      .limit(1500);

    if (subjectParam && subjectParam !== 'all') {
      const sid = SUBJECT_MAP[String(subjectParam).toLowerCase()] || Number(subjectParam);
      if (Number.isInteger(sid) && sid > 0) {
        query = query.eq('subject_id', sid);
      }
    }
    if (classLevelParam && classLevelParam !== 'all') {
      const cl = Number(classLevelParam);
      if (cl === 11 || cl === 12) {
        query = query.eq('class_level', cl);
      }
    }
    if (chapterIdParam && chapterIdParam !== 'all') {
      const chId = Number(chapterIdParam);
      if (Number.isInteger(chId) && chId > 0) {
        query = query.eq('chapter_id', chId);
      }
    }
    if (categoryParam && categoryParam !== 'all') {
      query = query.eq('category', categoryParam);
    }
    if (searchParam && searchParam.length > 0) {
      query = query.or(`one_liner.ilike.%${searchParam}%,chapter_title.ilike.%${searchParam}%,exam_trap_note.ilike.%${searchParam}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({
      oneLiners: data || [],
      total: (data || []).length,
    });
  } catch (error) {
    console.error('NCERT One-Liners error:', error);
    return NextResponse.json(
      { error: 'Failed to load NCERT One-Liners. Please try again.' },
      { status: 500 }
    );
  }
}
