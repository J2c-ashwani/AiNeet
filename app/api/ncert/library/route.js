import { NextResponse } from 'next/server';
import { NCERT_BOOKS, getChapterPdfUrl, getBookUrl } from '@/lib/ncert-data';
import { getDb } from '@/lib/db';

/**
 * GET /api/ncert/library
 * Returns all NCERT books with chapter-wise PDF links, verified PYQ counts, and NCERT One-Liner counts.
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const subject = searchParams.get('subject');
    const classNum = searchParams.get('class');

    let books = NCERT_BOOKS;
    if (subject) books = books.filter(b => b.subject === subject.toLowerCase());
    if (classNum) books = books.filter(b => b.class === parseInt(classNum, 10));

    let pyqByChapter = {};
    let chapterIdMap = {};
    let oneLinerByChapterId = {};

    try {
      const db = getDb();
      const [pyqRows, chRows, olRows] = await Promise.all([
        db.all(`
          SELECT
            c.id AS chapter_id,
            LOWER(s.name) AS subject_name,
            c.name AS chapter_name,
            COUNT(q.id) FILTER (WHERE q.is_pyq = 1 AND COALESCE(q.verification_status,'verified') <> 'archived_missing_media') AS pyq_count
          FROM chapters c
          JOIN subjects s ON s.id = c.subject_id
          LEFT JOIN questions q ON q.chapter_id = c.id
          GROUP BY c.id, s.name, c.name
        `),
        db.all(`SELECT id, LOWER(name) AS name, subject_id FROM chapters`),
        db.all(`SELECT chapter_id, COUNT(*) AS cnt FROM ncert_one_liners WHERE is_verified = true GROUP BY chapter_id`).catch(() => []),
      ]);

      pyqRows.forEach(row => {
        const key = row.chapter_name.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
        const subjKey = `${row.subject_name}::${key}`;
        pyqByChapter[subjKey] = parseInt(row.pyq_count || 0, 10);
        chapterIdMap[subjKey] = row.chapter_id;
        if (pyqByChapter[key] === undefined) {
          pyqByChapter[key] = parseInt(row.pyq_count || 0, 10);
        }
      });

      chRows.forEach(row => {
        const key = row.name.replace(/[^a-z0-9 ]/g, '').trim();
        const subjName = row.subject_id === 1 ? 'physics' : row.subject_id === 2 ? 'chemistry' : 'biology';
        chapterIdMap[`${subjName}::${key}`] = row.id;
      });

      olRows.forEach(row => {
        oneLinerByChapterId[row.chapter_id] = parseInt(row.cnt || 0, 10);
      });
    } catch (dbErr) {
      console.error('[NCERT library] DB query failed:', dbErr.message);
    }

    const resolveChapterMeta = (subjectName, title) => {
      const cleanTitle = title.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
      const subj = subjectName.toLowerCase();
      const subjKey = `${subj}::${cleanTitle}`;

      if (chapterIdMap[subjKey] !== undefined) {
        const chId = chapterIdMap[subjKey];
        return {
          chapterId: chId,
          pyqCount: pyqByChapter[subjKey] || 0,
          oneLinerCount: oneLinerByChapterId[chId] || 0,
        };
      }

      const prefix = cleanTitle.split(' ').slice(0, 4).join(' ');
      const prefixEntry = Object.entries(chapterIdMap).find(([k]) => {
        if (!k.startsWith(`${subj}::`)) return false;
        const chClean = k.split('::')[1];
        return chClean.startsWith(prefix) || cleanTitle.startsWith(chClean.split(' ').slice(0, 4).join(' '));
      });
      if (prefixEntry) {
        const chId = prefixEntry[1];
        return {
          chapterId: chId,
          pyqCount: pyqByChapter[prefixEntry[0]] || 0,
          oneLinerCount: oneLinerByChapterId[chId] || 0,
        };
      }

      return { chapterId: null, pyqCount: 0, oneLinerCount: 0 };
    };

    const enriched = books.map(book => ({
      ...book,
      bookUrl: getBookUrl(book.code),
      chapters: book.chapters.map(ch => {
        const meta = resolveChapterMeta(book.subject, ch.title);
        return {
          ...ch,
          chapterId: meta.chapterId,
          pdfUrl: getChapterPdfUrl(book.code, ch.ch),
          pyqCount: meta.pyqCount,
          oneLinerCount: meta.oneLinerCount,
        };
      }),
    }));

    return NextResponse.json({ books: enriched });
  } catch (error) {
    console.error('NCERT Library API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch NCERT library. Please try again in a moment.' },
      { status: 500 }
    );
  }
}
