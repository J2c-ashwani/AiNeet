-- v30 Enterprise Schema, RLS Compatibility, RPC Dedup & RAG Vector Index Fix
-- Safe to run multiple times (idempotent).

BEGIN;

-- 1. Allow 'free', 'pro', and 'premium' tiers on public.users
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_subscription_tier_check;
ALTER TABLE public.users
    ADD CONSTRAINT users_subscription_tier_check
    CHECK (subscription_tier = ANY (ARRAY['free'::text, 'pro'::text, 'premium'::text]));

-- 2. Drop broken UUID-overloaded submit_test_transaction variants that referenced
--    non-existent columns (mistake_log.last_mistake_at, user_performance.subject/chapter)
--    so PostgREST resolves the canonical 11-arg (p_test_id text, p_user_id text, ...) RPC unambiguously.
DROP FUNCTION IF EXISTS public.submit_test_transaction(
    text, uuid, numeric, integer, integer, integer,
    timestamp with time zone, integer, jsonb, jsonb, jsonb, jsonb,
    integer, integer, numeric
);
DROP FUNCTION IF EXISTS public.submit_test_transaction(
    text, uuid, text, numeric, integer, integer, integer,
    timestamp with time zone, jsonb, integer, numeric,
    jsonb, jsonb, jsonb, jsonb, integer
);

-- Ensure canonical 11-arg submit_test_transaction exists and handles test_answers cleanly
CREATE OR REPLACE FUNCTION public.submit_test_transaction(
    p_test_id text,
    p_user_id text,
    p_score numeric,
    p_correct_count integer,
    p_incorrect_count integer,
    p_unanswered_count integer,
    p_completed_at timestamp with time zone,
    p_time_taken_seconds integer,
    p_answers jsonb,
    p_mistakes jsonb,
    p_performances jsonb
)
RETURNS void
LANGUAGE plpgsql
AS $function$
DECLARE
    perf RECORD;
    mistake RECORD;
BEGIN
    UPDATE tests SET
        score = p_score,
        correct_count = p_correct_count,
        incorrect_count = p_incorrect_count,
        unanswered_count = p_unanswered_count,
        time_taken_seconds = p_time_taken_seconds,
        completed_at = p_completed_at
    WHERE id = p_test_id AND user_id = p_user_id;

    IF p_answers IS NOT NULL AND jsonb_array_length(p_answers) > 0 THEN
        INSERT INTO test_answers (test_id, user_id, question_id, selected_option, is_correct, time_spent_seconds)
        SELECT
            p_test_id,
            p_user_id::uuid,
            (value->>'question_id')::integer,
            (value->>'selected_option')::text,
            (value->>'is_correct')::integer,
            (value->>'time_spent_seconds')::integer
        FROM jsonb_array_elements(p_answers);
    END IF;

    IF p_mistakes IS NOT NULL AND jsonb_array_length(p_mistakes) > 0 THEN
        FOR mistake IN SELECT * FROM jsonb_array_elements(p_mistakes)
        LOOP
            INSERT INTO mistake_log (
                user_id, question_id, test_id, selected_option, correct_option, mistake_type, mistake_count, logged_at
            )
            VALUES (
                p_user_id,
                (mistake.value->>'question_id')::integer,
                p_test_id,
                (mistake.value->>'selected_option')::text,
                (mistake.value->>'correct_option')::text,
                (mistake.value->>'mistake_type')::text,
                1,
                p_completed_at
            )
            ON CONFLICT (user_id, question_id)
            DO UPDATE SET
                mistake_count = COALESCE(mistake_log.mistake_count, 0) + 1,
                logged_at = p_completed_at,
                test_id = p_test_id,
                selected_option = EXCLUDED.selected_option,
                correct_option = EXCLUDED.correct_option,
                mistake_type = COALESCE(EXCLUDED.mistake_type, mistake_log.mistake_type);
        END LOOP;
    END IF;

    IF p_performances IS NOT NULL AND jsonb_array_length(p_performances) > 0 THEN
        FOR perf IN SELECT * FROM jsonb_array_elements(p_performances)
        LOOP
            INSERT INTO user_performance (user_id, topic_id, total_attempted, total_correct, avg_time_seconds, accuracy, last_attempted)
            VALUES (
                p_user_id,
                (perf.value->>'topic_id')::integer,
                (perf.value->>'total_attempted')::integer,
                (perf.value->>'total_correct')::integer,
                (perf.value->>'avg_time_seconds')::numeric,
                (perf.value->>'accuracy')::numeric,
                p_completed_at
            )
            ON CONFLICT (user_id, topic_id)
            DO UPDATE SET
                total_attempted = EXCLUDED.total_attempted,
                total_correct = EXCLUDED.total_correct,
                avg_time_seconds = EXCLUDED.avg_time_seconds,
                accuracy = EXCLUDED.accuracy,
                last_attempted = EXCLUDED.last_attempted;
        END LOOP;
    END IF;
END;
$function$;

-- 3. Ensure unique constraints/indexes for deterministic upserts
CREATE UNIQUE INDEX IF NOT EXISTS idx_mistake_log_user_question_unique
    ON public.mistake_log (user_id, question_id);

-- 4. Fix 3072-dim vector index on ncert_embeddings using pgvector halfvec HNSW expression index
--    (standard ivfflat/hnsw vector indexes fail above 2000 dims; halfvec supports up to 4000 dims).
DROP INDEX IF EXISTS public.idx_ncert_embedding_vector;
CREATE INDEX IF NOT EXISTS idx_ncert_embedding_halfvec_hnsw
    ON public.ncert_embeddings
    USING hnsw ((embedding::halfvec(3072)) halfvec_cosine_ops);

-- 5. Keep hybrid_ncert_search indexed via halfvec HNSW while returning identical FLOAT similarity columns
CREATE OR REPLACE FUNCTION public.hybrid_ncert_search(
    query_embedding  vector(3072),
    query_text       TEXT,
    filter_subject   TEXT    DEFAULT NULL,
    filter_chapter   INT     DEFAULT NULL,
    filter_class     INT     DEFAULT NULL,
    top_k            INT     DEFAULT 5,
    vector_weight    FLOAT   DEFAULT 0.7,
    bm25_weight      FLOAT   DEFAULT 0.3
)
RETURNS TABLE (
    id              UUID,
    chunk_text      TEXT,
    chapter_title   TEXT,
    topic_slug      TEXT,
    ncert_keywords  TEXT[],
    concept_tags    TEXT[],
    source_url      TEXT,
    page_number     INT,
    vector_score    FLOAT,
    bm25_score      FLOAT,
    hybrid_score    FLOAT
)
LANGUAGE SQL STABLE AS $$
    WITH vector_results AS (
        SELECT
            e.id, e.chunk_text, e.chapter_title, e.topic_slug,
            e.ncert_keywords, e.concept_tags, e.source_url, e.page_number,
            1 - ((e.embedding::halfvec(3072)) <=> (query_embedding::halfvec(3072))) AS vscore
        FROM ncert_embeddings e
        WHERE
            (filter_subject IS NULL OR e.subject = filter_subject) AND
            (filter_chapter IS NULL OR e.chapter_number = filter_chapter) AND
            (filter_class   IS NULL OR e.class_level = filter_class) AND
            e.is_current_syllabus = TRUE AND
            e.deleted_from_current_syllabus = FALSE AND
            e.corpus_status = 'active' AND
            e.embedding IS NOT NULL
        ORDER BY (e.embedding::halfvec(3072)) <=> (query_embedding::halfvec(3072))
        LIMIT top_k * 3
    ),
    bm25_results AS (
        SELECT
            e.id,
            ts_rank_cd(e.fts_document, plainto_tsquery('english', query_text)) AS bscore
        FROM ncert_embeddings e
        WHERE
            (filter_subject IS NULL OR e.subject = filter_subject) AND
            e.is_current_syllabus = TRUE AND
            e.deleted_from_current_syllabus = FALSE AND
            e.corpus_status = 'active' AND
            e.fts_document @@ plainto_tsquery('english', query_text)
        ORDER BY bscore DESC
        LIMIT top_k * 3
    )
    SELECT
        v.id, v.chunk_text, v.chapter_title, v.topic_slug,
        v.ncert_keywords, v.concept_tags, v.source_url, v.page_number,
        v.vscore::float                                   AS vector_score,
        COALESCE(b.bscore, 0)::float                      AS bm25_score,
        ((v.vscore * vector_weight) + (COALESCE(b.bscore, 0) * bm25_weight))::float AS hybrid_score
    FROM vector_results v
    LEFT JOIN bm25_results b ON b.id = v.id
    ORDER BY hybrid_score DESC
    LIMIT top_k;
$$;

COMMIT;
