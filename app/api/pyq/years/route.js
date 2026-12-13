import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const supabase = await getDb();
    let allData = [];
    let hasMore = true;
    let offset = 0;
    const limit = 1000;

    while (hasMore) {
      const { data, error } = await supabase
        .from('questions')
        .select('year_asked, subject_id')
        .not('year_asked', 'is', null)
        .neq('year_asked', '')
        .neq('verification_status', 'archived_missing_media')
        .eq('is_pyq', 1)
        .range(offset, offset + limit - 1);

      if (error) throw error;
      if (data.length > 0) {
        allData = allData.concat(data);
        offset += limit;
      }
      if (data.length < limit) {
        hasMore = false;
      }
    }

    const statsByYear = new Map();
    for (const row of allData) {
      if (!row.year_asked) continue;
      const matches = row.year_asked.match(/\b(20\d{2})\b/g);
      if (!matches) continue;
      const yr = matches[0]; // Primary year asked
      if (!statsByYear.has(yr)) {
        statsByYear.set(yr, { year: yr, total: 0, physics: 0, chemistry: 0, biology: 0 });
      }
      const bucket = statsByYear.get(yr);
      bucket.total++;
      if (row.subject_id === 1) bucket.physics++;
      else if (row.subject_id === 2) bucket.chemistry++;
      else if (row.subject_id === 3) bucket.biology++;
    }

    // Only surface authentic years with >= 25 verified questions (filters out orphan 1-Q rows like 2010)
    const yearDetails = Array.from(statsByYear.values())
      .filter(y => y.total >= 25)
      .map(y => ({
        ...y,
        mockQuestions: Math.min(180, y.total),
        isFullMock: y.total >= 150,
      }))
      .sort((a, b) => parseInt(b.year, 10) - parseInt(a.year, 10));

    const years = yearDetails.map(y => y.year);
    const recentFiveYears = yearDetails.slice(0, 5);

    return NextResponse.json({
      years,
      yearDetails,
      recentFiveYears,
    });
  } catch (error) {
    console.error('Failed to fetch available PYQ years:', error);
    return NextResponse.json({ error: 'Failed to fetch years. Please try again in a moment.' }, { status: 500 });
  }
}
