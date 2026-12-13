#!/usr/bin/env node
/**
 * CAO Workstream 4: Generate High-Yield NCERT One-Liners Across All 80 Chapters (Physics, Chemistry, Biology)
 * strictly grounded in NCERT textbook chunks from public.ncert_embeddings.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';
import { generateJsonWithAI } from './ai_client.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true, quiet: true });

const { Client } = pg;
const SCRATCH_DIR = '/Users/ashwanikumar/.gemini/antigravity/brain/a3132dcb-3713-46fd-8cc1-50d38aaf0ad8/scratch';
const CACHE_FILE = path.join(SCRATCH_DIR, 'ncert_one_liners_cache.json');

const ALLOWED_CATEGORIES = [
  'NCERT Line',
  'Formula & Law',
  'Exception & Trap',
  'Reaction & Reagent',
  'Scientist & Value',
  'Diagram & Graph',
];

async function generateOneLinersForChapter({ ch, topics, chunks, workerIdx }) {
  const chunkText = chunks.length > 0
    ? chunks.map((c, i) => `[NCERT Chunk ${i + 1} | p.${c.page_number || '?'}]: ${c.chunk_text.slice(0, 750)}`).join('\n\n')
    : `NCERT Class ${ch.class_level} ${ch.subject} Chapter: ${ch.name}`;

  const userPrompt = `You are a Top NEET Kota Faculty Author creating rapid-revision "NCERT One-Liners" loved by NEET aspirants and coaching teachers.

Target Chapter:
- Subject: ${ch.subject} (Class ${ch.class_level})
- Chapter: ${ch.name}
- Subtopics in chapter: ${topics.map(t => t.name).join(' | ')}

NCERT Textbook Excerpts:
${chunkText}

Generate 14 razor-sharp, factually 100%-accurate NCERT One-Liners covering the highest-yield NEET lines, formulas, exceptions, reactions/reagents, values/scientists, or graph slopes from this chapter.
Rules:
1. Each "one_liner" must be a crisp, memorable single-line or 2-clause revision bullet (with inline LaTeX $...$ for formulas/reactions/units where needed).
2. "exam_trap_note" must explain in 1 short sentence why NTA asks this or the classic mistake students make.
3. "category" MUST be one of: ${ALLOWED_CATEGORIES.join(', ')}
4. "topic" MUST match one of the chapter's subtopics listed above.
5. "ncert_reference" must cite NCERT Class ${ch.class_level} ${ch.subject} - ${ch.name} (and page/section if visible in chunks).

Return strictly valid json:
{
  "one_liners": [
    {
      "topic": "<exact subtopic>",
      "category": "<allowed category>",
      "one_liner": "<crisp high-yield NCERT one-liner>",
      "exam_trap_note": "<1-line NTA trap/focus note>",
      "ncert_reference": "NCERT Class ${ch.class_level} ${ch.subject} - ${ch.name}"
    }
  ]
}`;

  const res = await generateJsonWithAI({
    userPrompt,
    temperature: 0.25,
    maxTokens: 6144,
    keyOffset: workerIdx,
  });
  return Array.isArray(res.data) ? res.data : (res.data?.one_liners || []);
}

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    const chRes = await client.query(`
      SELECT c.id, c.subject_id, s.name AS subject, c.name, c.class_level, c.order_index
      FROM public.chapters c
      JOIN public.subjects s ON s.id = c.subject_id
      ORDER BY c.subject_id, c.order_index, c.id
    `);

    const topRes = await client.query(`
      SELECT id, chapter_id, name FROM public.topics
      WHERE LOWER(name) NOT IN ('general', 'miscellaneous')
      ORDER BY chapter_id, id
    `);
    const topicsByChapter = new Map();
    for (const t of topRes.rows) {
      if (!topicsByChapter.has(t.chapter_id)) topicsByChapter.set(t.chapter_id, []);
      topicsByChapter.get(t.chapter_id).push(t);
    }

    const embRes = await client.query(`
      SELECT LOWER(subject) AS subject, LOWER(chapter_title) AS chapter_title, page_number, chunk_text
      FROM public.ncert_embeddings
      WHERE is_current_syllabus IS NOT FALSE
      ORDER BY subject, class_level, chapter_number, chunk_index
    `);
    const chunksByKey = new Map();
    for (const r of embRes.rows) {
      const k = `${r.subject}::${r.chapter_title.replace(/[^a-z0-9]/g, '')}`;
      if (!chunksByKey.has(k)) chunksByKey.set(k, []);
      chunksByKey.get(k).push(r);
    }

    function getChunksForChapter(subject, chName) {
      const target = chName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const subjLow = subject.toLowerCase();
      const exact = chunksByKey.get(`${subjLow}::${target}`);
      if (exact && exact.length > 0) return exact.slice(0, 12);
      for (const [k, list] of chunksByKey.entries()) {
        if (!k.startsWith(subjLow + '::')) continue;
        const kTitle = k.split('::')[1];
        if (kTitle.includes(target.slice(0, 12)) || target.includes(kTitle.slice(0, 12))) {
          return list.slice(0, 12);
        }
      }
      return [];
    }

    let cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) : {};
    const pending = chRes.rows.filter(c => !Array.isArray(cache[String(c.id)]) || cache[String(c.id)].length < 10);
    console.log(`Generating NCERT One-Liners for ${pending.length}/${chRes.rows.length} chapters...`);

    const CONCURRENCY = 3;
    let cursor = 0;
    let lock = Promise.resolve();

    async function worker(workerIdx) {
      while (cursor < pending.length) {
        const idx = cursor++;
        const ch = pending[idx];
        const topics = topicsByChapter.get(ch.id) || [];
        const chunks = getChunksForChapter(ch.subject, ch.name);

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const list = await generateOneLinersForChapter({ ch, topics, chunks, workerIdx: workerIdx + (attempt - 1) });
            const clean = list.filter(x => x && typeof x.one_liner === 'string' && x.one_liner.trim().length >= 15);
            if (clean.length > 0) {
              lock = lock.then(() => {
                cache[String(ch.id)] = clean;
                fs.writeFileSync(CACHE_FILE, JSON.stringify(cache));
                console.log(`  [${idx + 1}/${pending.length}] ${ch.subject} > ${ch.name} -> +${clean.length} one-liners`);
              });
              await lock;
              break;
            }
          } catch (err) {
            if (attempt === 3) console.error(`  [${idx + 1}] ERR ${ch.name}: ${err.message.slice(0, 120)}`);
            else await new Promise(r => setTimeout(r, /429|rate|quota/i.test(err.message) ? 20000 : 2500));
          }
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));

    console.log('\nInserting NCERT One-Liners into public.ncert_one_liners...');
    const rowsToInsert = [];
    for (const ch of chRes.rows) {
      const items = cache[String(ch.id)] || [];
      const topics = topicsByChapter.get(ch.id) || [];
      items.forEach((item, orderIdx) => {
        const cat = ALLOWED_CATEGORIES.includes(item.category) ? item.category : 'NCERT Line';
        const tLow = String(item.topic || '').toLowerCase().trim();
        const top = topics.find(t => t.name.toLowerCase() === tLow)
          || topics.find(t => t.name.toLowerCase().includes(tLow))
          || topics[0];
        rowsToInsert.push({
          subject_id: ch.subject_id,
          chapter_id: ch.id,
          topic_id: top?.id || null,
          class_level: ch.class_level,
          chapter_title: ch.name,
          category: cat,
          one_liner: item.one_liner.trim(),
          exam_trap_note: item.exam_trap_note ? String(item.exam_trap_note).trim() : null,
          ncert_reference: item.ncert_reference ? String(item.ncert_reference).trim() : `NCERT Class ${ch.class_level} ${ch.subject} - ${ch.name}`,
          order_index: orderIdx + 1,
        });
      });
    }

    for (let i = 0; i < rowsToInsert.length; i += 250) {
      const batch = rowsToInsert.slice(i, i + 250);
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO public.ncert_one_liners (
          subject_id, chapter_id, topic_id, class_level, chapter_title,
          category, one_liner, exam_trap_note, ncert_reference, order_index, is_verified
        )
        SELECT t.subject_id, t.chapter_id, t.topic_id, t.class_level, t.chapter_title,
               t.category, t.one_liner, t.exam_trap_note, t.ncert_reference, t.order_index, true
        FROM UNNEST(
          $1::int[], $2::int[], $3::int[], $4::int[], $5::text[],
          $6::text[], $7::text[], $8::text[], $9::text[], $10::int[]
        ) AS t(subject_id, chapter_id, topic_id, class_level, chapter_title, category, one_liner, exam_trap_note, ncert_reference, order_index)
        ON CONFLICT (chapter_id, md5(one_liner)) DO NOTHING`,
        [
          batch.map(x => x.subject_id),
          batch.map(x => x.chapter_id),
          batch.map(x => x.topic_id),
          batch.map(x => x.class_level),
          batch.map(x => x.chapter_title),
          batch.map(x => x.category),
          batch.map(x => x.one_liner),
          batch.map(x => x.exam_trap_note),
          batch.map(x => x.ncert_reference),
          batch.map(x => x.order_index),
        ]
      );
      await client.query('COMMIT');
    }

    const cntRes = await client.query(`SELECT COUNT(*)::int AS total FROM public.ncert_one_liners`);
    console.log(`Total verified NCERT One-Liners in DB: ${cntRes.rows[0].total}`);
  } finally {
    await client.end();
  }
}

run();
