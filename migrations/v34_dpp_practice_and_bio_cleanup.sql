-- Migration v34: Chapterwise 3-Level DPP Practice Attempts & Progress Tracking
-- Matches public.users(id) TEXT PK and public.questions(id) / chapters(id) INTEGER PKs.

BEGIN;

CREATE TABLE IF NOT EXISTS public.dpp_attempts (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  chapter_id INTEGER NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  selected_option TEXT CHECK (selected_option IN ('A', 'B', 'C', 'D')),
  is_correct BOOLEAN NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_dpp_user_question UNIQUE (user_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_dpp_attempts_user_chapter_level
  ON public.dpp_attempts (user_id, chapter_id, difficulty);

ALTER TABLE public.dpp_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own dpp_attempts" ON public.dpp_attempts;
CREATE POLICY "Users read own dpp_attempts"
  ON public.dpp_attempts
  FOR SELECT
  USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users insert own dpp_attempts" ON public.dpp_attempts;
CREATE POLICY "Users insert own dpp_attempts"
  ON public.dpp_attempts
  FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS "Users update own dpp_attempts" ON public.dpp_attempts;
CREATE POLICY "Users update own dpp_attempts"
  ON public.dpp_attempts
  FOR UPDATE
  USING (auth.uid()::text = user_id);

COMMIT;
