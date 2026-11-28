#!/usr/bin/env node
/**
 * Generates NCERT-RAG-grounded verified NEET MCQs for any syllabus topic
 * that currently has 0 questions in public.questions, ensuring 100% syllabus coverage.
 */
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import pg from 'pg';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(ROOT, '.env') });
dotenv.config({ path: path.join(ROOT, '.env.local'), override: true });

const { Client } = pg;
const { getDb } = await import('../lib/core/db.js');
const { generateRagGroundedQuestions } = await import('../lib/rag_engine.js');

const TARGET_PER_TOPIC = 5;
const CONCURRENCY = 3;

async function main() {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });
    await client.connect();

    const supabase = await getDb();

    try {
        const { rows: emptyTopics } = await client.query(`
            SELECT t.id, t.name AS topic_name, c.id AS chapter_id, c.name AS chapter_name, s.id AS subject_id, s.name AS subject_name
            FROM topics t
            JOIN chapters c ON c.id = t.chapter_id
            JOIN subjects s ON s.id = c.subject_id
            LEFT JOIN questions q ON q.topic_id = t.id
            GROUP BY t.id, t.name, c.id, c.name, s.id, s.name
            HAVING count(q.id) = 0
            ORDER BY s.id, c.id, t.id
        `);

        console.log(`Found ${emptyTopics.length} zero-question topics to backfill via NCERT RAG...`);
        if (emptyTopics.length === 0) return;

        // Warm-up single topic first so any stale/revoked key enters cooldown before parallel fan-out
        const first = emptyTopics[0];
        let totalAdded = 0;
        const failures = [];

        async function processTopic(topic) {
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    const inserted = await generateRagGroundedQuestions({
                        supabase,
                        topicIds: [topic.id],
                        chapterIds: [topic.chapter_id],
                        subjectNames: [topic.subject_name],
                        count: TARGET_PER_TOPIC,
                        difficulty: 'medium',
                    });
                    if (inserted && inserted.length > 0) {
                        totalAdded += inserted.length;
                        console.log(`✅ [${topic.subject_name}] ${topic.chapter_name} > ${topic.topic_name}: +${inserted.length}`);
                        return;
                    }
                } catch (err) {
                    if (attempt === 2) {
                        failures.push({ id: topic.id, topic: topic.topic_name, error: err.message });
                        console.warn(`⚠️ Failed topic ${topic.id} (${topic.topic_name}): ${err.message}`);
                    } else {
                        await new Promise(r => setTimeout(r, 1500));
                    }
                }
            }
        }

        await processTopic(first);

        const queue = emptyTopics.slice(1);
        const workers = Array.from({ length: CONCURRENCY }, async () => {
            while (queue.length > 0) {
                const item = queue.shift();
                if (item) await processTopic(item);
            }
        });
        await Promise.all(workers);

        const { rows: summary } = await client.query(`
            SELECT
                count(*)::int AS total_topics,
                count(*) FILTER (WHERE cnt = 0)::int AS zero_q_topics,
                count(*) FILTER (WHERE cnt > 0 AND cnt < 5)::int AS under5_topics
            FROM (
                SELECT t.id, count(q.id) AS cnt
                FROM topics t LEFT JOIN questions q ON q.topic_id = t.id
                GROUP BY t.id
            ) x
        `);
        const { rows: subjCounts } = await client.query(`
            SELECT s.name AS subject, count(q.id)::int AS questions
            FROM subjects s LEFT JOIN questions q ON q.subject_id = s.id
            GROUP BY s.id, s.name ORDER BY s.id
        `);

        console.log(`\nBackfill complete: added=${totalAdded}, failures=${failures.length}`);
        console.table(subjCounts);
        console.table(summary);
        if (failures.length > 0) {
            console.log('Failures:', failures);
        }
    } finally {
        await client.end();
    }
}

main().catch(err => {
    console.error('Backfill failed:', err);
    process.exit(1);
});
