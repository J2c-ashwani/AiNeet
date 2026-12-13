-- Migration v33: CAO Enterprise Curriculum Upgrade, Quality Tracking & NCERT One-Liners
-- Safe, idempotent migration aligning schema for 3-level practice, granular subtopics, and NCERT One-Liners

BEGIN;

-- 1. Quality and verification metadata on questions
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS difficulty_calibrated BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS subtopic_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS ocr_cleaned BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS cao_review_version TEXT;

-- 2. Helpful indexes for fast 3-level chapterwise & year-wise PYQ filtering
CREATE INDEX IF NOT EXISTS idx_questions_chapter_difficulty_verified
  ON public.questions (chapter_id, difficulty, verification_status);

CREATE INDEX IF NOT EXISTS idx_questions_topic_difficulty_verified
  ON public.questions (topic_id, difficulty, verification_status);

CREATE INDEX IF NOT EXISTS idx_questions_pyq_year
  ON public.questions (is_pyq, year_asked)
  WHERE is_pyq = 1;

-- 3. NCERT One-Liners table (grounded in NCERT rationalized textbook chunks)
CREATE TABLE IF NOT EXISTS public.ncert_one_liners (
  id BIGSERIAL PRIMARY KEY,
  subject_id INTEGER NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  topic_id INTEGER REFERENCES public.topics(id) ON DELETE SET NULL,
  class_level INTEGER NOT NULL CHECK (class_level IN (11, 12)),
  chapter_title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'NCERT Line',
    'Formula & Law',
    'Exception & Trap',
    'Reaction & Reagent',
    'Scientist & Value',
    'Diagram & Graph'
  )),
  one_liner TEXT NOT NULL,
  exam_trap_note TEXT,
  ncert_reference TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_verified BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ncert_one_liners_lookup
  ON public.ncert_one_liners (subject_id, class_level, chapter_id, order_index);

CREATE UNIQUE INDEX IF NOT EXISTS idx_ncert_one_liners_unique_text
  ON public.ncert_one_liners (chapter_id, md5(one_liner));

ALTER TABLE public.ncert_one_liners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read verified ncert_one_liners" ON public.ncert_one_liners;
CREATE POLICY "Public read verified ncert_one_liners"
  ON public.ncert_one_liners
  FOR SELECT
  USING (is_verified = true);

COMMIT;
