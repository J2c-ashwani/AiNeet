#!/usr/bin/env node
/**
 * CAO Step 6: Live Postgres Audit & Mobile Offline Syllabus Fallback Synchronization.
 * Verifies 80-chapter coverage, 3-level difficulty balance, zero catch-all buckets,
 * 5-year PYQ integrity, and NCERT One-Liners coverage, then regenerates live_syllabus_fallback.dart.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true, quiet: true });

const { Client } = pg;
const FALLBACK_PATH = path.resolve('mobile/lib/v2/features/practice/data/live_syllabus_fallback.dart');

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    console.log('=== CAO LIVE CURRICULUM & CONTENT AUDIT ===\n');

    const catchAllTopics = await client.query(`
      SELECT c.name AS chapter, t.name AS topic
      FROM public.topics t
      JOIN public.chapters c ON c.id = t.chapter_id
      WHERE LOWER(t.name) IN ('general', 'miscellaneous')
    `);
    console.log(`Catch-all ('General'/'Miscellaneous') topics remaining: ${catchAllTopics.rows.length}`);
    if (catchAllTopics.rows.length > 0) console.log(catchAllTopics.rows);

    const chAudit = await client.query(`
      SELECT c.id, s.name AS subject, c.class_level, c.order_index, c.name,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='easy')::int AS easy,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='medium')::int AS medium,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='hard')::int AS hard,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified')::int AS total_verified,
        COUNT(q.id) FILTER (WHERE q.verification_status='archived_missing_media')::int AS archived,
        (SELECT COUNT(*)::int FROM public.topics t WHERE t.chapter_id = c.id AND LOWER(t.name) NOT IN ('general', 'miscellaneous')) AS topic_count,
        (SELECT COUNT(*)::int FROM public.ncert_one_liners ol WHERE ol.chapter_id = c.id AND ol.is_verified = true) AS one_liner_count
      FROM public.chapters c
      JOIN public.subjects s ON s.id = c.subject_id
      LEFT JOIN public.questions q ON q.chapter_id = c.id
      GROUP BY c.id, s.name, c.class_level, c.order_index, c.name
      ORDER BY c.subject_id, c.class_level, c.order_index, c.id
    `);

    const lowLevelChapters = chAudit.rows.filter(r => r.easy < 10 || r.medium < 10 || r.hard < 7);
    const lowOneLiners = chAudit.rows.filter(r => r.one_liner_count < 10);
    const newPhysNames = [
      'Units and Measurement', 'Motion in a Straight Line', 'Motion in a Plane',
      'Laws of Motion', 'Work, Energy and Power', 'Gravitation',
    ];
    console.log(`\nTotal chapters: ${chAudit.rows.length}`);
    console.log(`Chapters below 3-level floor (10E/10M/7H): ${lowLevelChapters.length}`);
    if (lowLevelChapters.length > 0) console.table(lowLevelChapters);

    console.log(`Chapters with <10 NCERT One-Liners: ${lowOneLiners.length}`);
    if (lowOneLiners.length > 0) console.table(lowOneLiners);

    console.log('\nNew Class 11 Physics Mechanics Chapters Check:');
    console.table(chAudit.rows.filter(r => r.subject === 'Physics' && newPhysNames.includes(r.name)));

    const subjTotals = await client.query(`
      SELECT s.name AS subject,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified')::int AS verified_total,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='easy')::int AS easy,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='medium')::int AS medium,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified' AND q.difficulty='hard')::int AS hard,
        COUNT(q.id) FILTER (WHERE q.verification_status='archived_missing_media')::int AS archived_missing_media
      FROM public.subjects s
      LEFT JOIN public.questions q ON q.subject_id = s.id
      GROUP BY s.id, s.name
      ORDER BY s.id
    `);
    console.log('\nQuestion Bank Summary by Subject:');
    console.table(subjTotals.rows);

    const pyqRes = await client.query(`
      SELECT q.year_asked,
        COUNT(*) FILTER (WHERE s.name='Physics')::int AS physics,
        COUNT(*) FILTER (WHERE s.name='Chemistry')::int AS chemistry,
        COUNT(*) FILTER (WHERE s.name='Biology')::int AS biology,
        COUNT(*)::int AS total
      FROM public.questions q
      JOIN public.subjects s ON s.id = q.subject_id
      WHERE q.is_pyq = 1 AND q.verification_status = 'verified' AND q.year_asked IN ('2019','2020','2021','2022','2023')
      GROUP BY q.year_asked
      ORDER BY q.year_asked DESC
    `);
    console.log('\nVerified 5-Year PYQ Coverage (2019-2023):');
    console.table(pyqRes.rows);

    const olTotal = await client.query(`SELECT COUNT(*)::int AS total FROM public.ncert_one_liners WHERE is_verified = true`);
    console.log(`\nTotal verified NCERT One-Liners: ${olTotal.rows[0].total}`);

    // Regenerate mobile/lib/v2/features/practice/data/live_syllabus_fallback.dart
    const subjectsRes = await client.query(`SELECT id, name, icon, color FROM public.subjects ORDER BY id ASC`);
    const topicsRes = await client.query(`
      SELECT t.id, t.chapter_id, t.name,
        COUNT(q.id) FILTER (WHERE q.verification_status='verified')::int AS question_count
      FROM public.topics t
      LEFT JOIN public.questions q ON q.topic_id = t.id
      WHERE LOWER(t.name) NOT IN ('general', 'miscellaneous')
      GROUP BY t.id, t.chapter_id, t.name
      ORDER BY t.chapter_id ASC, t.id ASC
    `);

    const topicsByChapter = new Map();
    for (const t of topicsRes.rows) {
      if (!topicsByChapter.has(t.chapter_id)) topicsByChapter.set(t.chapter_id, []);
      topicsByChapter.get(t.chapter_id).push({
        id: t.id,
        name: t.name,
        question_count: t.question_count,
      });
    }

    const chaptersBySubject = new Map();
    for (const c of chAudit.rows) {
      if (!chaptersBySubject.has(c.subject)) chaptersBySubject.set(c.subject, []);
      chaptersBySubject.get(c.subject).push({
        id: c.id,
        name: c.name,
        class_level: c.class_level,
        order_index: c.order_index,
        question_count: c.total_verified,
        one_liner_count: c.one_liner_count,
        question_counts: {
          easy: c.easy,
          medium: c.medium,
          hard: c.hard,
        },
        topics: topicsByChapter.get(c.id) || [],
      });
    }

    const structured = subjectsRes.rows.map(s => ({
      id: s.id,
      name: s.name,
      icon: s.icon,
      color: s.color,
      chapters: chaptersBySubject.get(s.name) || [],
    }));

    const totalCh = chAudit.rows.length;
    const totalTop = topicsRes.rows.length;
    const dartBody = `/// Auto-synced from Postgres live syllabus (subjects=${structured.length}, chapters=${totalCh}, topics=${totalTop}).\n/// Do NOT invent synthetic IDs here — all IDs correspond 1:1 to public.subjects/chapters/topics.\nconst List<Map<String, dynamic>> kLiveSyllabusFallback = ${JSON.stringify(structured, null, 2)};\n`;

    fs.writeFileSync(FALLBACK_PATH, dartBody, 'utf8');
    console.log(`\nRegenerated ${FALLBACK_PATH} (subjects=${structured.length}, chapters=${totalCh}, topics=${totalTop}).`);
  } finally {
    await client.end();
  }
}

run();
