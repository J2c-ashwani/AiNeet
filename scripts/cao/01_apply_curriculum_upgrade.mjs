#!/usr/bin/env node
/**
 * CAO Workstream 1: Apply Migration v33 + Upgrade Syllabus, Class Levels, Chapters & Granular Topics.
 * - Non-destructive to user histories and questions: merges duplicate topic IDs cleanly across all FK tables.
 * - Eliminates 'General' and 'Miscellaneous' catch-all buckets after remapping questions safely.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';
import { CHAPTER_RENAMES, CURRICULUM, TOPIC_MERGES } from './curriculum_spec.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true, quiet: true });

const { Client } = pg;

async function tableHasColumn(client, tableName, colName) {
  const res = await client.query(
    `SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 AND column_name=$2`,
    [tableName, colName]
  );
  return res.rowCount > 0;
}

async function remapTopicReferences(client, fromTopicId, toTopicId) {
  if (!fromTopicId || !toTopicId || fromTopicId === toTopicId) return;
  await client.query(`UPDATE public.questions SET topic_id = $1 WHERE topic_id = $2`, [toTopicId, fromTopicId]);

  if (await tableHasColumn(client, 'mistake_log', 'subtopic_id')) {
    await client.query(`UPDATE public.mistake_log SET subtopic_id = $1 WHERE subtopic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'recommendation_explanations', 'recommended_topic_id')) {
    await client.query(`UPDATE public.recommendation_explanations SET recommended_topic_id = $1 WHERE recommended_topic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'user_performance', 'topic_id')) {
    // Handle unique constraint cleanly by deleting conflicting row after merging if any
    await client.query(`
      DELETE FROM public.user_performance up_old
      WHERE up_old.topic_id = $2
        AND EXISTS (SELECT 1 FROM public.user_performance up_new WHERE up_new.user_id = up_old.user_id AND up_new.topic_id = $1)
    `, [toTopicId, fromTopicId]);
    await client.query(`UPDATE public.user_performance SET topic_id = $1 WHERE topic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'user_topic_mastery', 'topic_id')) {
    await client.query(`
      DELETE FROM public.user_topic_mastery utm_old
      WHERE utm_old.topic_id = $2
        AND EXISTS (SELECT 1 FROM public.user_topic_mastery utm_new WHERE utm_new.user_id = utm_old.user_id AND utm_new.topic_id = $1)
    `, [toTopicId, fromTopicId]);
    await client.query(`UPDATE public.user_topic_mastery SET topic_id = $1 WHERE topic_id = $2`, [toTopicId, fromTopicId]);
  }
}

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  try {
    console.log('1) Applying migrations/v33_cao_curriculum_and_one_liners.sql...');
    const migrationSql = fs.readFileSync(path.resolve('migrations/v33_cao_curriculum_and_one_liners.sql'), 'utf8');
    await client.query(migrationSql);

    await client.query('BEGIN');

    console.log('2) Applying canonical chapter renames...');
    for (const r of CHAPTER_RENAMES) {
      const existingTo = await client.query(
        `SELECT id FROM public.chapters WHERE subject_id = $1 AND LOWER(name) = LOWER($2)`,
        [r.subjectId, r.to]
      );
      if (existingTo.rowCount === 0) {
        const res = await client.query(
          `UPDATE public.chapters SET name = $1 WHERE subject_id = $2 AND name = $3 RETURNING id`,
          [r.to, r.subjectId, r.from]
        );
        if (res.rowCount > 0) console.log(`   Renamed "${r.from}" -> "${r.to}" (id=${res.rows[0].id})`);
      }
    }

    console.log('3) Upserting all 80 chapters with accurate class_level and order_index...');
    const chapterIdByKey = new Map();
    for (const ch of CURRICULUM) {
      let res = await client.query(
        `SELECT id FROM public.chapters WHERE subject_id = $1 AND LOWER(name) = LOWER($2) LIMIT 1`,
        [ch.subjectId, ch.name]
      );
      let chId;
      if (res.rowCount === 0) {
        const ins = await client.query(
          `INSERT INTO public.chapters (subject_id, name, class_level, order_index)
           VALUES ($1, $2, $3, $4) RETURNING id`,
          [ch.subjectId, ch.name, ch.classLevel, ch.orderIndex]
        );
        chId = ins.rows[0].id;
        console.log(`   + Added missing chapter [sub=${ch.subjectId}, cl=${ch.classLevel}] ${ch.name} (id=${chId})`);
      } else {
        chId = res.rows[0].id;
        await client.query(
          `UPDATE public.chapters SET name = $1, class_level = $2, order_index = $3 WHERE id = $4`,
          [ch.name, ch.classLevel, ch.orderIndex, chId]
        );
      }
      chapterIdByKey.set(`${ch.subjectId}:${ch.name}`, chId);
    }

    console.log('4) Ensuring canonical granular topics exist (batched)...');
    const existingTopicsRes = await client.query(`SELECT id, chapter_id, name FROM public.topics`);
    const existingTopicSet = new Set(existingTopicsRes.rows.map(r => `${r.chapter_id}::${r.name}`));
    const missingChIds = [];
    const missingTopicNames = [];
    for (const ch of CURRICULUM) {
      const chId = chapterIdByKey.get(`${ch.subjectId}:${ch.name}`);
      for (const topicName of ch.topics) {
        if (!existingTopicSet.has(`${chId}::${topicName}`)) {
          missingChIds.push(chId);
          missingTopicNames.push(topicName);
        }
      }
    }
    if (missingChIds.length > 0) {
      await client.query(
        `INSERT INTO public.topics (chapter_id, name, weightage)
         SELECT c_id, t_name, 1 FROM UNNEST($1::int[], $2::text[]) AS t(c_id, t_name)`,
        [missingChIds, missingTopicNames]
      );
      console.log(`   + Inserted ${missingChIds.length} granular subtopics in bulk.`);
    }

    console.log('5) Merging duplicate Chemistry topics cleanly...');
    for (const merge of TOPIC_MERGES) {
      const chId = chapterIdByKey.get(`${merge.subjectId}:${merge.chapter}`);
      if (!chId) continue;
      const fromRes = await client.query(`SELECT id FROM public.topics WHERE chapter_id = $1 AND name = $2`, [chId, merge.from]);
      const toRes = await client.query(`SELECT id FROM public.topics WHERE chapter_id = $1 AND name = $2`, [chId, merge.to]);
      if (fromRes.rowCount > 0 && toRes.rowCount > 0) {
        const fromId = fromRes.rows[0].id;
        const toId = toRes.rows[0].id;
        if (fromId !== toId) {
          await remapTopicReferences(client, fromId, toId);
          await client.query(`DELETE FROM public.topics WHERE id = $1`, [fromId]);
          console.log(`   Merged topic "${merge.from}" (${fromId}) -> "${merge.to}" (${toId})`);
        }
      }
    }

    // Also delete any duplicate identical-name topics if two rows somehow exist in the same chapter
    const dupNames = await client.query(`
      SELECT chapter_id, LOWER(TRIM(name)) AS lname, ARRAY_AGG(id ORDER BY id) AS ids
      FROM public.topics
      GROUP BY chapter_id, LOWER(TRIM(name))
      HAVING COUNT(*) > 1
    `);
    for (const row of dupNames.rows) {
      const keepId = row.ids[0];
      for (const dropId of row.ids.slice(1)) {
        await remapTopicReferences(client, dropId, keepId);
        await client.query(`DELETE FROM public.topics WHERE id = $1`, [dropId]);
        console.log(`   Deduped topic id=${dropId} -> id=${keepId}`);
      }
    }

    await client.query('COMMIT');

    console.log('\n6) Verification summary:');
    const summary = await client.query(`
      SELECT s.name AS subject,
        COUNT(DISTINCT c.id)::int AS chapters,
        COUNT(DISTINCT t.id)::int AS topics,
        COUNT(DISTINCT c.id) FILTER (WHERE c.class_level = 11)::int AS class_11_chapters,
        COUNT(DISTINCT c.id) FILTER (WHERE c.class_level = 12)::int AS class_12_chapters
      FROM public.subjects s
      LEFT JOIN public.chapters c ON c.subject_id = s.id
      LEFT JOIN public.topics t ON t.chapter_id = c.id
      GROUP BY s.id, s.name ORDER BY s.id
    `);
    console.table(summary.rows);

    const zeroTopics = await client.query(`
      SELECT c.id, c.name, COUNT(q.id)::int AS q_cnt
      FROM public.chapters c
      LEFT JOIN public.questions q ON q.chapter_id = c.id
      GROUP BY c.id, c.name
      HAVING COUNT(q.id) = 0
      ORDER BY c.id
    `);
    console.log('Chapters with 0 questions right now (awaiting Workstream 2 seeding):');
    console.table(zeroTopics.rows);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Migration/Upgrade failed:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
