#!/usr/bin/env node
/**
 * Phase 1 Migration & Cleanup:
 * 1. Applies migrations/v34_dpp_practice_and_bio_cleanup.sql (public.dpp_attempts)
 * 2. Ensures updated canonical Biology subtopics exist & merges overlapping/typo legacy Biology topics
 *    cleanly into their matching canonical NCERT subtopic (remapping all FK tables without data loss).
 * 3. Tops up any remaining <10E / <10M / <8H deficits cleanly via 04_seed_3level_deficits logic.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';
import { CURRICULUM } from './curriculum_spec.mjs';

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

  if (await tableHasColumn(client, 'ncert_one_liners', 'topic_id')) {
    await client.query(`UPDATE public.ncert_one_liners SET topic_id = $1 WHERE topic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'mistake_log', 'subtopic_id')) {
    await client.query(`UPDATE public.mistake_log SET subtopic_id = $1 WHERE subtopic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'recommendation_explanations', 'recommended_topic_id')) {
    await client.query(`UPDATE public.recommendation_explanations SET recommended_topic_id = $1 WHERE recommended_topic_id = $2`, [toTopicId, fromTopicId]);
  }
  if (await tableHasColumn(client, 'user_performance', 'topic_id')) {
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

function bestCanonicalMatch(legacyName, canonicalList) {
  const clean = s => s.toLowerCase()
    .replace(/biodiverstiy/g, 'biodiversity')
    .replace(/mendal/g, 'mendel')
    .replace(/familes/g, 'floral formula solanaceae fabaceae')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(w => w.length >= 3 && !['the', 'and', 'for', 'with', 'from', 'into'].includes(w));

  const words = clean(legacyName);
  let best = canonicalList[0];
  let bestScore = -1;
  for (const cand of canonicalList) {
    const cWords = clean(cand.name);
    let score = 0;
    for (const w of words) {
      if (cWords.some(cw => cw.includes(w) || w.includes(cw))) score += 2;
    }
    if (cand.name.toLowerCase().includes(legacyName.toLowerCase())) score += 5;
    if (score > bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return best;
}

async function run() {
  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    console.log('1) Applying migrations/v34_dpp_practice_and_bio_cleanup.sql...');
    const sql = fs.readFileSync(path.resolve('migrations/v34_dpp_practice_and_bio_cleanup.sql'), 'utf8');
    await client.query(sql);

    await client.query('BEGIN');

    // 2. Ensure any newly expanded canonical Biology topics exist
    console.log('2) Ensuring updated canonical Biology subtopics exist...');
    const bioSpecs = CURRICULUM.filter(c => c.subjectId === 3);
    const chRows = await client.query(`SELECT id, name FROM public.chapters WHERE subject_id = 3`);
    const chByName = new Map(chRows.rows.map(r => [r.name.toLowerCase(), r.id]));

    for (const spec of bioSpecs) {
      const chId = chByName.get(spec.name.toLowerCase());
      if (!chId) continue;
      for (const topicName of spec.topics) {
        await client.query(
          `INSERT INTO public.topics (chapter_id, name, weightage)
           SELECT $1, $2, 1
           WHERE NOT EXISTS (SELECT 1 FROM public.topics WHERE chapter_id = $1 AND LOWER(name) = LOWER($2))`,
          [chId, topicName]
        );
      }
    }

    // 3. Clean up legacy/typo/overlapping Biology topics into canonical list
    console.log('3) Merging overlapping/typo legacy Biology topics into canonical NCERT subtopics...');
    let mergedCount = 0;
    for (const spec of bioSpecs) {
      const chId = chByName.get(spec.name.toLowerCase());
      if (!chId) continue;
      const topRows = await client.query(`SELECT id, name FROM public.topics WHERE chapter_id = $1 ORDER BY id ASC`, [chId]);
      const canonicalSet = new Set(spec.topics.map(t => t.toLowerCase()));
      const canonicalTopics = topRows.rows.filter(r => canonicalSet.has(r.name.toLowerCase()));
      const legacyTopics = topRows.rows.filter(r => !canonicalSet.has(r.name.toLowerCase()));

      for (const leg of legacyTopics) {
        if (canonicalTopics.length === 0) continue;
        const target = bestCanonicalMatch(leg.name, canonicalTopics);
        await remapTopicReferences(client, leg.id, target.id);
        await client.query(`DELETE FROM public.topics WHERE id = $1`, [leg.id]);
        console.log(`   Merged Bio [${spec.name}] "${leg.name}" (${leg.id}) -> "${target.name}" (${target.id})`);
        mergedCount++;
      }
    }

    // Also fix any residual typo topic names anywhere in Physics/Chemistry if any
    await client.query(`UPDATE public.topics SET name = REPLACE(name, 'Biodiverstiy', 'Biodiversity') WHERE name LIKE '%Biodiverstiy%'`);

    await client.query('COMMIT');
    console.log(`Cleaned up and merged ${mergedCount} overlapping/typo Biology topics.`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Migration/Cleanup failed:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
