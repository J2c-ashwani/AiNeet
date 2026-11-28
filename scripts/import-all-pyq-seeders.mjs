#!/usr/bin/env node
/**
 * Non-destructive idempotent PYQ importer across all scripts/seed_pyq_*.mjs and scripts/seed_real_pyqs.mjs.
 * Never deletes existing questions (preserves foreign keys in test_answers, mistake_log, rag_explanations).
 */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import pg from 'pg';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(ROOT, '.env') });
dotenv.config({ path: path.join(ROOT, '.env.local'), override: true });

const { Client } = pg;

function norm(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function extractSeederData(filePath) {
    let code = fs.readFileSync(filePath, 'utf8');
    if (!code.includes('CHAPTER_NAME')) return null;
    code = code.replace(/^[\s\S]*?(?=const CHAPTER_NAME\s*=)/, '');
    code = code.replace(/async\s+function\s+(?:run|seed|main)\s*\([\s\S]*$/, '');
    code += '\nmodule.exports = { CHAPTER_NAME, SUBJECT_NAME, ANSWER_KEY: typeof ANSWER_KEY !== "undefined" ? ANSWER_KEY : {}, QUESTIONS: typeof QUESTIONS !== "undefined" ? QUESTIONS : [], TOPICS: typeof TOPICS !== "undefined" ? TOPICS : [] };';
    const sandbox = { module: { exports: {} }, exports: {} };
    vm.runInNewContext(code, sandbox);
    return sandbox.module.exports;
}

async function main() {
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL is required');
    }

    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });
    await client.connect();

    try {
        const subjects = (await client.query('SELECT id, name FROM subjects')).rows;
        const chapters = (await client.query('SELECT id, name, subject_id FROM chapters')).rows;
        const topics = (await client.query('SELECT id, name, chapter_id FROM topics')).rows;
        const existing = (await client.query('SELECT chapter_id, text FROM questions')).rows;

        const existingByChap = new Map();
        for (const row of existing) {
            if (!existingByChap.has(row.chapter_id)) existingByChap.set(row.chapter_id, new Set());
            existingByChap.get(row.chapter_id).add(norm(row.text));
        }

        const files = fs.readdirSync(path.join(ROOT, 'scripts'))
            .filter(f => (f.startsWith('seed_pyq_') && f.endsWith('.mjs')) || f === 'seed_real_pyqs.mjs')
            .sort();

        let totalInserted = 0;
        let totalSkippedDupes = 0;
        let totalInvalid = 0;

        for (const f of files) {
            if (f === 'seed_pyq_human_repro.mjs') continue; // Empty legacy draft superseded by seed_pyq_human_reproduction.mjs
            const data = extractSeederData(path.join(ROOT, 'scripts', f));
            if (!data) continue;

            const subj = subjects.find(s => norm(s.name) === norm(data.SUBJECT_NAME));
            if (!subj) continue;

            const chNorm = norm(data.CHAPTER_NAME);
            const chap = chapters.find(c =>
                c.subject_id === subj.id &&
                (norm(c.name) === chNorm || norm(c.name).includes(chNorm) || chNorm.includes(norm(c.name)))
            );
            if (!chap) {
                console.warn(`⚠️ Unmatched chapter "${data.CHAPTER_NAME}" in ${f}`);
                continue;
            }

            if (!existingByChap.has(chap.id)) existingByChap.set(chap.id, new Set());
            const seenTexts = existingByChap.get(chap.id);
            const chapTopics = topics.filter(t => t.chapter_id === chap.id);

            let fileInserted = 0;
            for (const q of data.QUESTIONS || []) {
                const answer = String(q.correct_option || data.ANSWER_KEY?.[q.qNo] || '').trim().toUpperCase();
                const text = String(q.text || '').trim();
                const optA = String(q.A || q.option_a || '').trim();
                const optB = String(q.B || q.option_b || '').trim();
                const optC = String(q.C || q.option_c || '').trim();
                const optD = String(q.D || q.option_d || '').trim();

                if (!text || !optA || !optB || !optC || !optD || !['A', 'B', 'C', 'D'].includes(answer)) {
                    totalInvalid++;
                    continue;
                }

                const textKey = norm(text);
                if (seenTexts.has(textKey)) {
                    totalSkippedDupes++;
                    continue;
                }

                const tNorm = norm(q.topic);
                let topicRow = chapTopics.find(t => norm(t.name) === tNorm || norm(t.name).includes(tNorm) || tNorm.includes(norm(t.name)));
                if (!topicRow) topicRow = chapTopics[0];
                if (!topicRow) {
                    const insT = await client.query(
                        'INSERT INTO topics (chapter_id, name, weightage) VALUES ($1, $2, 1) RETURNING id, name, chapter_id',
                        [chap.id, q.topic || chap.name]
                    );
                    topicRow = insT.rows[0];
                    chapTopics.push(topicRow);
                }

                await client.query(
                    `INSERT INTO questions (
                        topic_id, chapter_id, subject_id, text,
                        option_a, option_b, option_c, option_d,
                        correct_option, difficulty, explanation,
                        is_pyq, exam_name, year_asked, tags,
                        verification_status, confidence_score, quality_score
                    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
                    [
                        topicRow.id, chap.id, subj.id, text,
                        optA, optB, optC, optD,
                        answer, q.difficulty || 'medium', q.explanation || null,
                        1, 'NEET', q.year ? String(q.year) : null, 'pyq,neet,real',
                        'verified', 95, 10.0,
                    ]
                );

                seenTexts.add(textKey);
                totalInserted++;
                fileInserted++;
            }

            if (fileInserted > 0) {
                console.log(`✅ ${subj.name.padEnd(10)} | ${chap.name.padEnd(42)} | +${fileInserted}`);
            }
        }

        const counts = await client.query(`
            SELECT s.name AS subject, count(q.id)::int AS questions
            FROM subjects s
            LEFT JOIN questions q ON q.subject_id = s.id
            GROUP BY s.id, s.name ORDER BY s.id
        `);
        const gaps = await client.query(`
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
        const chapGaps = await client.query(`
            SELECT c.id, s.name AS subject, c.name AS chapter
            FROM chapters c JOIN subjects s ON s.id = c.subject_id
            LEFT JOIN questions q ON q.chapter_id = c.id
            GROUP BY c.id, s.name, c.name
            HAVING count(q.id) = 0
            ORDER BY c.id
        `);

        console.log(`\nImport summary: inserted=${totalInserted}, skippedDupes=${totalSkippedDupes}, invalid=${totalInvalid}`);
        console.table(counts.rows);
        console.table(gaps.rows);
        console.log('Remaining 0-question chapters:', chapGaps.rows);
    } finally {
        await client.end();
    }
}

main().catch(err => {
    console.error('Import failed:', err);
    process.exit(1);
});
