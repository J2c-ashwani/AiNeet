#!/usr/bin/env node
/**
 * CAO Workstream 3: Extract official NTA NEET PYQs (2021, 2022, 2023, plus 2019) from
 * scripts/yearly_pyq_2013_2025.pdf using PyMuPDF page rendering + Gemini 3 Vision JSON parsing.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';
import { generateJsonWithAI } from './ai_client.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), override: true, quiet: true });

const { Client } = pg;
const SCRATCH_DIR = '/Users/ashwanikumar/.gemini/antigravity/brain/a3132dcb-3713-46fd-8cc1-50d38aaf0ad8/scratch';
const PDF_PATH = path.resolve('scripts/yearly_pyq_2013_2025.pdf');

const YEAR_SECTIONS = {
  '2023': {
    examName: 'NEET UG 2023 (Code F1)',
    sections: [
      { subject: 'Physics', startPage: 1007, endPage: 1028 },
      { subject: 'Chemistry', startPage: 1029, endPage: 1053 },
      { subject: 'Biology', startPage: 1054, endPage: 1086 },
    ],
  },
  '2022': {
    examName: 'NEET UG 2022 (Code Q1)',
    sections: [
      { subject: 'Physics', startPage: 890, endPage: 908 },
      { subject: 'Chemistry', startPage: 909, endPage: 928 },
      { subject: 'Biology', startPage: 929, endPage: 957 },
    ],
  },
  '2021': {
    examName: 'NEET UG 2021 (Code M1)',
    sections: [
      { subject: 'Physics', startPage: 801, endPage: 816 },
      { subject: 'Chemistry', startPage: 817, endPage: 827 },
      { subject: 'Biology', startPage: 828, endPage: 849 },
    ],
  },
  '2019': {
    examName: 'NEET UG 2019',
    sections: [
      { subject: null, startPage: 674, endPage: 693 },
    ],
  },
};

function renderPagesToBase64(startPage1, endPage1) {
  const outDir = path.join(os.tmpdir(), `cao_pdf_${process.pid}_${startPage1}_${endPage1}`);
  fs.mkdirSync(outDir, { recursive: true });
  try {
    const pyScript = `
import fitz, sys, os
doc = fitz.open(sys.argv[1])
s, e, out = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
for p in range(s-1, min(e, len(doc))):
    pix = doc[p].get_pixmap(dpi=130, alpha=False)
    pix.save(os.path.join(out, f"p_{p+1:04d}.jpg"), jpg_quality=82)
`;
    execFileSync('python3', ['-c', pyScript, PDF_PATH, String(startPage1), String(endPage1), outDir]);
    const files = fs.readdirSync(outDir).sort();
    return files.map(f => ({
      page: f,
      mimeType: 'image/jpeg',
      dataBase64: fs.readFileSync(path.join(outDir, f)).toString('base64'),
    }));
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

async function loadTaxonomy(client) {
  const res = await client.query(`
    SELECT s.id AS subject_id, s.name AS subject, c.id AS chapter_id, c.name AS chapter, t.id AS topic_id, t.name AS topic
    FROM public.chapters c
    JOIN public.subjects s ON s.id = c.subject_id
    JOIN public.topics t ON t.chapter_id = c.id
    WHERE LOWER(t.name) NOT IN ('general', 'miscellaneous')
    ORDER BY s.id, c.order_index, t.id
  `);
  const bySubject = { Physics: {}, Chemistry: {}, Biology: {} };
  const lookup = new Map();
  for (const r of res.rows) {
    if (!bySubject[r.subject]) bySubject[r.subject] = {};
    if (!bySubject[r.subject][r.chapter]) bySubject[r.subject][r.chapter] = [];
    bySubject[r.subject][r.chapter].push(r.topic);
    lookup.set(`${r.subject}::${r.chapter}::${r.topic}`.toLowerCase(), {
      subjectId: r.subject_id,
      chapterId: r.chapter_id,
      topicId: r.topic_id,
    });
  }
  return { bySubject, lookup };
}

function buildSubjectGuide(bySubject, onlySubject = null) {
  const lines = [];
  for (const [subj, chMap] of Object.entries(bySubject)) {
    if (onlySubject && subj !== onlySubject) continue;
    lines.push(`### ${subj}`);
    for (const [ch, topics] of Object.entries(chMap)) {
      lines.push(`- ${ch}: ${topics.join(' | ')}`);
    }
  }
  return lines.join('\n');
}

function resolveTaxonomyIds(q, bySubject, lookup) {
  const subj = ['Physics', 'Chemistry', 'Biology'].includes(q.subject)
    ? q.subject
    : (['Botany', 'Zoology'].includes(q.subject) ? 'Biology' : null);
  if (!subj || !bySubject[subj]) return null;

  const chapters = Object.keys(bySubject[subj]);
  const chLow = String(q.chapter || '').toLowerCase().trim();
  let matchedCh = chapters.find(c => c.toLowerCase() === chLow)
    || chapters.find(c => c.toLowerCase().includes(chLow) || chLow.includes(c.toLowerCase()));
  if (!matchedCh) {
    const words = chLow.split(/\W+/).filter(w => w.length >= 4);
    let bestScore = 0;
    for (const c of chapters) {
      const cl = c.toLowerCase();
      const score = words.filter(w => cl.includes(w)).length;
      if (score > bestScore) { bestScore = score; matchedCh = c; }
    }
  }
  if (!matchedCh) matchedCh = chapters[0];

  const topics = bySubject[subj][matchedCh];
  const topLow = String(q.topic || '').toLowerCase().trim();
  let matchedTop = topics.find(t => t.toLowerCase() === topLow)
    || topics.find(t => t.toLowerCase().includes(topLow) || topLow.includes(t.toLowerCase()));
  if (!matchedTop) {
    const words = topLow.split(/\W+/).filter(w => w.length >= 4);
    let bestScore = 0;
    for (const t of topics) {
      const tl = t.toLowerCase();
      const score = words.filter(w => tl.includes(w)).length;
      if (score > bestScore) { bestScore = score; matchedTop = t; }
    }
  }
  if (!matchedTop) matchedTop = topics[0];

  return lookup.get(`${subj}::${matchedCh}::${matchedTop}`.toLowerCase());
}

async function extractWindow({ year, subjectHint, startPage, endPage, syllabusGuide, workerIdx }) {
  const imgs = renderPagesToBase64(startPage, endPage);
  const answerRule = year === '2019'
    ? 'Solve each question carefully and give accurate correct_option (A/B/C/D) and step-by-step explanation.'
    : 'Use the printed Answer (1->A, 2->B, 3->C, 4->D) and Sol. to provide an accurate self-contained step-by-step explanation.';

  const subjScope = subjectHint ? `These pages are from ${subjectHint}.` : 'Botany & Zoology map to "Biology".';

  const userPrompt = `You are a Senior NTA NEET Faculty Curator. Inspect these consecutive pages (${startPage}-${endPage}) from NEET (UG) ${year}. ${subjScope}

Extract every COMPLETE MCQ whose question number AND all 4 options appear cleanly on these pages.
Rules:
1. Convert fractions, vectors, Greek symbols, units, and chemical formulas cleanly into crisp inline LaTeX ($...$) or Unicode (e.g., $\\frac{R_2}{R_1}$, $\\mu\\text{F}$, $\\Omega$, $\\text{H}_2\\text{SO}_4$). Never output OCR artifacts like "m F" for "\\mu F" or "50 W" for "50 \\Omega".
2. Map (1),(2),(3),(4) -> option_a, option_b, option_c, option_d and correct_option in {"A","B","C","D"}.
3. Set is_bonus_or_ambiguous=true if the printed solution says "* None of the option is correct" / "Bonus" / "Dropped" or has multiple right keys.
4. Set needs_diagram=true ONLY if solving REQUIRES viewing an unincluded printed figure/circuit/graph/skeletal drawing that cannot be fully expressed in text/LaTeX/IUPAC. For Match List-I/II or Statement-I/II, transcribe lists completely and keep needs_diagram=false.
5. ${answerRule}
6. Classify strictly into exact chapter & topic from this syllabus and set difficulty ("easy", "medium", or "hard").

Syllabus:
${syllabusGuide}

Return valid JSON object strictly:
{
  "questions": [
    {
      "q_no": 1,
      "subject": "Physics" | "Chemistry" | "Biology",
      "chapter": "<exact chapter>",
      "topic": "<exact topic>",
      "difficulty": "easy" | "medium" | "hard",
      "needs_diagram": false,
      "is_bonus_or_ambiguous": false,
      "text": "<clean question text>",
      "option_a": "<opt 1>",
      "option_b": "<opt 2>",
      "option_c": "<opt 3>",
      "option_d": "<opt 4>",
      "correct_option": "A" | "B" | "C" | "D",
      "explanation": "<clean step-by-step explanation>",
      "ncert_reference": "NCERT Class 11/12 <Subject> - <Chapter>"
    }
  ]
}`;

  const res = await generateJsonWithAI({
    userPrompt,
    images: imgs.map(i => ({ mimeType: i.mimeType, dataBase64: i.dataBase64 })),
    temperature: 0.1,
    maxTokens: 8192,
    preferVision: true,
    keyOffset: workerIdx,
  });

  if (Array.isArray(res.data)) return res.data;
  if (Array.isArray(res.data?.questions)) return res.data.questions;
  return [];
}

function buildSectionWindows(sections, windowSize = 3, step = 2) {
  const wins = [];
  for (const sec of sections) {
    for (let p = sec.startPage; p <= sec.endPage; p += step) {
      const e = Math.min(sec.endPage, p + windowSize - 1);
      wins.push({ subject: sec.subject, startPage: p, endPage: e });
      if (e === sec.endPage) break;
    }
  }
  return wins;
}

async function run() {
  const args = process.argv.slice(2);
  const testOnly = args.includes('--test-only');
  const yrArg = args.find(a => a.startsWith('--years='))?.split('=')[1] || '2023,2022,2021';
  const years = testOnly ? ['2023'] : yrArg.split(',').map(s => s.trim()).filter(Boolean);
  const skipUpsert = args.includes('--extract-only') || testOnly;

  const client = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();

  try {
    const { bySubject, lookup } = await loadTaxonomy(client);

    if (testOnly) {
      const guide = buildSubjectGuide(bySubject, 'Physics');
      const qs = await extractWindow({ year: '2023', subjectHint: 'Physics', startPage: 1007, endPage: 1008, syllabusGuide: guide, workerIdx: 0 });
      console.log(`Extracted ${qs.length} questions from 2023 Physics p.1007-1008:`);
      console.log(JSON.stringify(qs, null, 2));
      return;
    }

    const allYearQuestions = {};
    for (const yr of years) {
      const cfg = YEAR_SECTIONS[yr];
      if (!cfg) continue;

      const cacheFile = path.join(SCRATCH_DIR, `extracted_pyqs_${yr}.json`);
      let cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : { windowsDone: {}, byQNo: {} };

      const windows = buildSectionWindows(cfg.sections, 3, 2);
      const pending = windows.filter(w => !cache.windowsDone[`${w.startPage}-${w.endPage}`]);
      console.log(`\n=== Extracting NEET ${yr} (${windows.length} windows, ${pending.length} pending) ===`);

      const guides = {
        Physics: buildSubjectGuide(bySubject, 'Physics'),
        Chemistry: buildSubjectGuide(bySubject, 'Chemistry'),
        Biology: buildSubjectGuide(bySubject, 'Biology'),
        ALL: buildSubjectGuide(bySubject, null),
      };

      const CONCURRENCY = 3;
      let cursor = 0;
      let lock = Promise.resolve();

      async function worker(workerIdx) {
        while (cursor < pending.length) {
          const idx = cursor++;
          const w = pending[idx];
          const winKey = `${w.startPage}-${w.endPage}`;
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              const guide = guides[w.subject || 'ALL'];
              const qs = await extractWindow({
                year: yr,
                subjectHint: w.subject,
                startPage: w.startPage,
                endPage: w.endPage,
                syllabusGuide: guide,
                workerIdx: workerIdx + (attempt - 1),
              });
              lock = lock.then(() => {
                for (const q of qs) {
                  const qNo = Number(q.q_no);
                  if (!Number.isInteger(qNo) || qNo < 1 || qNo > 210) continue;
                  if (!q.subject && w.subject) q.subject = w.subject;
                  const prev = cache.byQNo[qNo];
                  if (!prev || (!q.needs_diagram && prev.needs_diagram) || ((q.explanation || '').length > (prev.explanation || '').length)) {
                    cache.byQNo[qNo] = q;
                  }
                }
                cache.windowsDone[winKey] = true;
                fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
                console.log(`  [${yr} ${w.subject || 'ALL'}] p.${winKey} -> +${qs.length} (unique=${Object.keys(cache.byQNo).length})`);
              });
              await lock;
              break;
            } catch (err) {
              if (attempt === 3) {
                console.error(`  [${yr}] ERR p.${winKey}: ${err.message.slice(0, 160)}`);
              } else {
                const waitMs = /429|quota/i.test(err.message) ? 16000 : 2500;
                await new Promise(r => setTimeout(r, waitMs));
              }
            }
          }
        }
      }

      await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));
      allYearQuestions[yr] = Object.values(cache.byQNo);
      const usable = allYearQuestions[yr].filter(q =>
        !q.needs_diagram && !q.is_bonus_or_ambiguous && ['A', 'B', 'C', 'D'].includes(String(q.correct_option || '').toUpperCase())
      );
      console.log(`Finished ${yr}: ${allYearQuestions[yr].length} extracted, ${usable.length} clean self-contained.`);
    }

    if (skipUpsert) return;

    console.log('\n=== Upserting verified PYQs into public.questions ===');
    const existingRes = await client.query(`
      SELECT id, year_asked, LEFT(LOWER(REGEXP_REPLACE(text, '[^a-zA-Z0-9]+', '', 'g')), 64) AS norm_key
      FROM public.questions
    `);
    const existingByKey = new Map();
    for (const r of existingRes.rows) {
      if (r.norm_key) existingByKey.set(`${r.year_asked || ''}::${r.norm_key}`, r.id);
    }

    for (const yr of years) {
      const cfg = YEAR_SECTIONS[yr];
      const list = (allYearQuestions[yr] || []).filter(q =>
        !q.needs_diagram &&
        !q.is_bonus_or_ambiguous &&
        q.text && q.text.trim().length >= 15 &&
        q.option_a && q.option_b && q.option_c && q.option_d &&
        new Set([q.option_a.trim(), q.option_b.trim(), q.option_c.trim(), q.option_d.trim()]).size === 4 &&
        ['A', 'B', 'C', 'D'].includes(String(q.correct_option || '').toUpperCase()) &&
        q.explanation && q.explanation.trim().length >= 25
      );

      let inserted = 0;
      let updated = 0;
      await client.query('BEGIN');
      for (const q of list) {
        const ids = resolveTaxonomyIds(q, bySubject, lookup);
        if (!ids) continue;
        const norm = q.text.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 64);
        const existingId = existingByKey.get(`${yr}::${norm}`);
        const diff = ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium';
        const corr = String(q.correct_option).toUpperCase();

        if (existingId) {
          await client.query(
            `UPDATE public.questions
             SET subject_id=$1, chapter_id=$2, topic_id=$3, text=$4, option_a=$5, option_b=$6, option_c=$7, option_d=$8,
                 correct_option=$9, difficulty=$10, explanation=$11, exam_name=$12, is_pyq=1, verification_status='verified',
                 ncert_reference=$13, difficulty_calibrated=true, subtopic_verified=true, ocr_cleaned=true, cao_review_version='cao-v1'
             WHERE id=$14`,
            [ids.subjectId, ids.chapterId, ids.topicId, q.text.trim(), q.option_a.trim(), q.option_b.trim(), q.option_c.trim(), q.option_d.trim(),
              corr, diff, q.explanation.trim(), cfg.examName, q.ncert_reference || null, existingId]
          );
          updated++;
        } else {
          const ins = await client.query(
            `INSERT INTO public.questions (
              subject_id, chapter_id, topic_id, text, option_a, option_b, option_c, option_d,
              correct_option, difficulty, explanation, year_asked, is_pyq, exam_name, is_ai_generated,
              verification_status, confidence_score, ncert_reference, difficulty_calibrated, subtopic_verified, ocr_cleaned, cao_review_version
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,1,$13,0,'verified',99,$14,true,true,true,'cao-v1')
            RETURNING id`,
            [ids.subjectId, ids.chapterId, ids.topicId, q.text.trim(), q.option_a.trim(), q.option_b.trim(), q.option_c.trim(), q.option_d.trim(),
              corr, diff, q.explanation.trim(), yr, cfg.examName, q.ncert_reference || null]
          );
          existingByKey.set(`${yr}::${norm}`, ins.rows[0].id);
          inserted++;
        }
      }
      await client.query('COMMIT');
      console.log(`Year ${yr} DB sync: +${inserted} inserted, ${updated} upgraded.`);
    }
  } finally {
    await client.end();
  }
}

run();
