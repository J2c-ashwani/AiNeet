#!/usr/bin/env node
/**
 * CAO Audit Remediation: Reclassify every existing question out of 'General'/'Miscellaneous' and
 * round-robin mismatches into its true canonical subtopic, calibrate 3-tier difficulty (easy/medium/hard),
 * clean OCR symbol glitches (m F -> \mu F, W -> \Omega), upgrade stub explanations ('Physics PYQ' / 'Chemistry PYQ'),
 * and archive unsolvable figure-dependent questions lacking images.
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
const CHECKPOINT_FILE = path.join(SCRATCH_DIR, 'reclassify_checkpoint.json');

function chunkArray(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function processChapterBatch({ subject, classLevel, chapterName, topics, batch, workerIdx }) {
  const topicNames = topics.map(t => t.name);
  const itemsPayload = batch.map(q => ({
    id: q.id,
    text: q.text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    correct_option: q.correct_option,
    needs_explanation: !q.explanation || q.explanation.trim().length < 45 || /^(physics|chemistry|biology)\s*pyq$/i.test(q.explanation.trim()),
  }));

  const userPrompt = `You are a Senior NTA NEET Faculty HOD for ${subject}.
Review these existing questions belonging to:
Subject: ${subject} (Class ${classLevel})
Chapter: ${chapterName}
Allowed Canonical Topics (MUST pick exact string from this list):
${topicNames.map((t, i) => `${i + 1}. ${t}`).join('\n')}

For EACH item in the input array, return a JSON object with:
- "id": exact integer id from input
- "topic": exact string from Allowed Canonical Topics above (pick the closest true subtopic; NEVER invent a new name)
- "difficulty": "easy" (Level 1 NCERT direct/single-step), "medium" (Level 2 standard NEET), or "hard" (Level 3 multi-concept/tricky)
- "archive_missing_media": true ONLY if solving the question strictly requires seeing a missing figure/circuit/graph/diagram not present in text; otherwise false
- "clean_units": true ONLY if text or options contain OCR symbol glitches like "m F" for "\\mu F", "m A" for "\\mu A", "50 W" for "50 \\Omega", or garbled subscripts; if true, include "text", "option_a", "option_b", "option_c", "option_d" with clean LaTeX/Unicode fixes (never alter mathematical values or answer order!)
- "explanation": REQUIRED if needs_explanation is true (2–5 crisp lines explaining the exact formula/NCERT concept and steps leading to correct_option). If needs_explanation is false, omit or set null.

Input questions:
${JSON.stringify(itemsPayload)}

Return valid json object strictly:
{
  "results": [
    {
      "id": 123,
      "topic": "<exact allowed topic>",
      "difficulty": "easy" | "medium" | "hard",
      "archive_missing_media": false,
      "clean_units": false,
      "explanation": "<step-by-step explanation if needed, else null>"
    }
  ]
}`;

  const res = await generateJsonWithAI({
    userPrompt,
    temperature: 0.15,
    maxTokens: 8192,
    keyOffset: workerIdx,
  });
  const list = Array.isArray(res.data) ? res.data : (res.data?.results || []);
  return list;
}

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    const topicsRes = await client.query(`
      SELECT t.id, t.chapter_id, t.name
      FROM public.topics t
      WHERE LOWER(t.name) NOT IN ('general', 'miscellaneous')
      ORDER BY t.chapter_id, t.id
    `);
    const topicsByChapter = new Map();
    for (const t of topicsRes.rows) {
      if (!topicsByChapter.has(t.chapter_id)) topicsByChapter.set(t.chapter_id, []);
      topicsByChapter.get(t.chapter_id).push(t);
    }

    const qRes = await client.query(`
      SELECT q.id, q.subject_id, s.name AS subject, q.chapter_id, c.name AS chapter, c.class_level,
             q.topic_id, q.text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option,
             q.explanation, q.difficulty
      FROM public.questions q
      JOIN public.subjects s ON s.id = q.subject_id
      JOIN public.chapters c ON c.id = q.chapter_id
      WHERE q.cao_review_version IS NULL
      ORDER BY q.subject_id, q.chapter_id, q.id
    `);

    let checkpoint = fs.existsSync(CHECKPOINT_FILE)
      ? JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'))
      : {};

    const unreviewed = qRes.rows.filter(r => !checkpoint[String(r.id)]);
    console.log(`Loaded ${qRes.rows.length} unreviewed questions (${unreviewed.length} pending AI review).`);

    // Group pending by chapter_id in batches of 12 (smaller batch keeps explanation generation rich & fast)
    const byChapter = new Map();
    for (const q of unreviewed) {
      if (!byChapter.has(q.chapter_id)) byChapter.set(q.chapter_id, []);
      byChapter.get(q.chapter_id).push(q);
    }

    const tasks = [];
    for (const [chId, rows] of byChapter.entries()) {
      const chTopics = topicsByChapter.get(chId) || [];
      if (chTopics.length === 0) continue;
      for (const batch of chunkArray(rows, 12)) {
        tasks.push({
          chapterId: chId,
          subject: rows[0].subject,
          classLevel: rows[0].class_level,
          chapterName: rows[0].chapter,
          topics: chTopics,
          batch,
        });
      }
    }

    console.log(`Prepared ${tasks.length} chapter batches for classification & explanation enrichment.`);
    const CONCURRENCY = 3;
    let cursor = 0;
    let lock = Promise.resolve();

    async function worker(workerIdx) {
      while (cursor < tasks.length) {
        const idx = cursor++;
        const task = tasks[idx];
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const results = await processChapterBatch({ ...task, workerIdx: workerIdx + (attempt - 1) });
            const byId = new Map(results.map(r => [Number(r.id), r]));
            lock = lock.then(() => {
              for (const q of task.batch) {
                const r = byId.get(q.id);
                if (r) {
                  checkpoint[String(q.id)] = r;
                }
              }
              fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint));
              console.log(`  [Batch ${idx + 1}/${tasks.length}] ${task.subject} > ${task.chapterName} (${task.batch.length} Qs)`);
            });
            await lock;
            break;
          } catch (err) {
            if (attempt === 3) {
              console.error(`  [Batch ${idx + 1}] FAILED: ${err.message.slice(0, 140)}`);
            } else {
              const waitMs = /429|rate|quota/i.test(err.message) ? 20000 : 2500;
              await new Promise(r => setTimeout(r, waitMs));
            }
          }
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));

    console.log('\nApplying reviewed updates to public.questions...');
    const chMeta = await client.query(`SELECT id, name, class_level, subject_id FROM public.chapters`);
    const chMap = new Map(chMeta.rows.map(c => [c.id, c]));
    const subjNames = { 1: 'Physics', 2: 'Chemistry', 3: 'Biology' };

    const updateRows = [];
    for (const q of qRes.rows) {
      const r = checkpoint[String(q.id)];
      if (!r) continue;
      const chTopics = topicsByChapter.get(q.chapter_id) || [];
      if (chTopics.length === 0) continue;

      const wantedTopLow = String(r.topic || '').toLowerCase().trim();
      const matchedTopic = chTopics.find(t => t.name.toLowerCase() === wantedTopLow)
        || chTopics.find(t => t.name.toLowerCase().includes(wantedTopLow) || wantedTopLow.includes(t.name.toLowerCase()))
        || chTopics[0];

      const diff = ['easy', 'medium', 'hard'].includes(r.difficulty) ? r.difficulty : 'medium';
      const vs = r.archive_missing_media ? 'archived_missing_media' : 'verified';
      const newText = (r.clean_units && r.text && r.text.trim().length >= 15) ? r.text.trim() : q.text;
      const newA = (r.clean_units && r.option_a) ? String(r.option_a).trim() : q.option_a;
      const newB = (r.clean_units && r.option_b) ? String(r.option_b).trim() : q.option_b;
      const newC = (r.clean_units && r.option_c) ? String(r.option_c).trim() : q.option_c;
      const newD = (r.clean_units && r.option_d) ? String(r.option_d).trim() : q.option_d;
      const expl = (r.explanation && String(r.explanation).trim().length >= 25 && (!q.explanation || q.explanation.trim().length < 45 || /^(physics|chemistry|biology)\s*pyq$/i.test(q.explanation.trim())))
        ? String(r.explanation).trim()
        : q.explanation;

      const cm = chMap.get(q.chapter_id);
      const ncertRef = cm ? `NCERT Class ${cm.class_level} ${subjNames[cm.subject_id]} - ${cm.name}` : null;

      updateRows.push({
        id: q.id,
        topicId: matchedTopic.id,
        difficulty: diff,
        verificationStatus: vs,
        text: newText,
        a: newA,
        b: newB,
        c: newC,
        d: newD,
        explanation: expl,
        ncertRef,
      });
    }

    // Batch update via UNNEST inside transaction (batches of 250)
    for (const batch of chunkArray(updateRows, 250)) {
      await client.query('BEGIN');
      await client.query(
        `UPDATE public.questions AS q
         SET topic_id = u.topic_id,
             difficulty = u.difficulty,
             verification_status = u.verification_status,
             text = u.text,
             option_a = u.opt_a,
             option_b = u.opt_b,
             option_c = u.opt_c,
             option_d = u.opt_d,
             explanation = u.explanation,
             ncert_reference = COALESCE(q.ncert_reference, u.ncert_ref),
             difficulty_calibrated = true,
             subtopic_verified = true,
             ocr_cleaned = true,
             cao_review_version = 'cao-v1'
         FROM UNNEST(
           $1::int[], $2::int[], $3::text[], $4::text[], $5::text[],
           $6::text[], $7::text[], $8::text[], $9::text[], $10::text[], $11::text[]
         ) AS u(id, topic_id, difficulty, verification_status, text, opt_a, opt_b, opt_c, opt_d, explanation, ncert_ref)
         WHERE q.id = u.id`,
        [
          batch.map(x => x.id),
          batch.map(x => x.topicId),
          batch.map(x => x.difficulty),
          batch.map(x => x.verificationStatus),
          batch.map(x => x.text),
          batch.map(x => x.a),
          batch.map(x => x.b),
          batch.map(x => x.c),
          batch.map(x => x.d),
          batch.map(x => x.explanation),
          batch.map(x => x.ncertRef),
        ]
      );
      await client.query('COMMIT');
    }

    // Clean up catch-all topics ('General', 'Miscellaneous') that now have 0 questions
    const catchAlls = await client.query(`
      SELECT t.id, t.chapter_id, t.name
      FROM public.topics t
      WHERE LOWER(t.name) IN ('general', 'miscellaneous')
    `);
    for (const row of catchAlls.rows) {
      const qCnt = await client.query(`SELECT COUNT(*)::int AS cnt FROM public.questions WHERE topic_id = $1`, [row.id]);
      if (qCnt.rows[0].cnt === 0) {
        await client.query(`DELETE FROM public.mistake_log WHERE subtopic_id = $1`, [row.id]);
        await client.query(`DELETE FROM public.recommendation_explanations WHERE recommended_topic_id = $1`, [row.id]);
        await client.query(`DELETE FROM public.user_performance WHERE topic_id = $1`, [row.id]);
        await client.query(`DELETE FROM public.topics WHERE id = $1`, [row.id]);
      }
    }

    console.log(`Updated ${updateRows.length} existing questions cleanly.`);
  } finally {
    await client.end();
  }
}

run();
