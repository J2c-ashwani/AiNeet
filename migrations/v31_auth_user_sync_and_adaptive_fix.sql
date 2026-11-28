-- v31 Enterprise Auth-to-Users Sync Trigger, Orphan Backfill & PYQ Verification Alignment
-- Safe to run multiple times (idempotent).

BEGIN;

-- 1. Automatic trigger keeping public.users synchronized with auth.users
CREATE OR REPLACE FUNCTION public.handle_auth_user_sync()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $function$
DECLARE
    v_email text;
    v_name text;
    v_ref text;
BEGIN
    v_email := lower(trim(COALESCE(NEW.email, NEW.id::text || '@auth.local')));
    v_name := COALESCE(
        NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
        NULLIF(split_part(v_email, '@', 1), ''),
        'Student'
    );
    v_ref := upper(substr(md5(NEW.id::text || ':' || v_email), 1, 8));

    INSERT INTO public.users (
        id,
        name,
        email,
        password_hash,
        role,
        xp,
        level,
        streak,
        subscription_tier,
        subscription_status,
        referral_code,
        created_at
    )
    VALUES (
        NEW.id::text,
        v_name,
        v_email,
        'supabase_auth_managed',
        'student',
        0,
        1,
        0,
        'free',
        'active',
        v_ref,
        COALESCE(NEW.created_at::timestamp, NOW())
    )
    ON CONFLICT DO NOTHING;

    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_auth_user_sync_public_users ON auth.users;
CREATE TRIGGER trg_auth_user_sync_public_users
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_auth_user_sync();

-- 2. Backfill existing orphan auth.users who lack a public.users row (e.g. OAuth signups)
INSERT INTO public.users (
    id,
    name,
    email,
    password_hash,
    role,
    xp,
    level,
    streak,
    subscription_tier,
    subscription_status,
    referral_code,
    created_at
)
SELECT
    a.id::text,
    COALESCE(
        NULLIF(trim(a.raw_user_meta_data->>'full_name'), ''),
        NULLIF(trim(a.raw_user_meta_data->>'name'), ''),
        NULLIF(split_part(lower(trim(COALESCE(a.email, a.id::text || '@auth.local'))), '@', 1), ''),
        'Student'
    ),
    lower(trim(COALESCE(a.email, a.id::text || '@auth.local'))),
    'supabase_auth_managed',
    'student',
    0,
    1,
    0,
    'free',
    'active',
    upper(substr(md5(a.id::text || ':' || COALESCE(a.email, '')), 1, 8)),
    COALESCE(a.created_at::timestamp, NOW())
FROM auth.users a
LEFT JOIN public.users u ON u.id = a.id::text
WHERE u.id IS NULL
ON CONFLICT DO NOTHING;

-- 3. Promote seeded real NEET PYQs that have complete options + valid answer key to 'verified'
UPDATE public.questions
SET
    verification_status = 'verified',
    confidence_score = GREATEST(COALESCE(confidence_score, 0), 95),
    quality_score = GREATEST(COALESCE(quality_score, 0), 9.0)
WHERE is_pyq = 1
  AND (verification_status IS NULL OR verification_status = 'pending')
  AND correct_option IN ('A', 'B', 'C', 'D')
  AND length(trim(COALESCE(text, ''))) > 10
  AND length(trim(COALESCE(option_a, ''))) > 0
  AND length(trim(COALESCE(option_b, ''))) > 0
  AND length(trim(COALESCE(option_c, ''))) > 0
  AND length(trim(COALESCE(option_d, ''))) > 0;

COMMIT;
