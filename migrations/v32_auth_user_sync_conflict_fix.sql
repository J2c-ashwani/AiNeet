-- v32 Enterprise Auth-to-Users Conflict-Safe Sync, Delete-Archival Trigger & Orphan Repair
-- Safe to run multiple times (idempotent).

BEGIN;

-- 1. Update trigger function so email collisions with orphaned public.users rows never block new auth.users sync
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
    v_existing_id text;
    v_auth_exists boolean;
BEGIN
    v_email := lower(trim(COALESCE(NEW.email, NEW.id::text || '@auth.local')));
    v_name := COALESCE(
        NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
        NULLIF(split_part(v_email, '@', 1), ''),
        'Student'
    );
    v_ref := upper(substr(md5(NEW.id::text || ':' || v_email), 1, 8));

    -- If another public.users row already owns this email, check whether it's an orphan whose auth.users row was deleted
    SELECT u.id INTO v_existing_id
    FROM public.users u
    WHERE u.email = v_email AND u.id <> NEW.id::text
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
        SELECT EXISTS (SELECT 1 FROM auth.users a WHERE a.id::text = v_existing_id) INTO v_auth_exists;
        IF NOT v_auth_exists THEN
            UPDATE public.users
            SET email = v_existing_id || '+archived_' || floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint || '@orphan.local',
                account_status = 'deleted',
                deleted_at = COALESCE(deleted_at, NOW())
            WHERE id = v_existing_id;
        END IF;
    END IF;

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

-- 2. Archive/free email on public.users whenever an auth.users row is deleted from Supabase Auth Dashboard
CREATE OR REPLACE FUNCTION public.handle_auth_user_archive()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $function$
BEGIN
    UPDATE public.users
    SET email = OLD.id::text || '+deleted_' || floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint || '@orphan.local',
        account_status = 'deleted',
        deleted_at = COALESCE(deleted_at, NOW())
    WHERE id = OLD.id::text
      AND email NOT LIKE '%@orphan.local';

    RETURN OLD;
END;
$function$;

DROP TRIGGER IF EXISTS trg_auth_user_archive_public_users ON auth.users;
CREATE TRIGGER trg_auth_user_archive_public_users
    AFTER DELETE ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_auth_user_archive();

-- 3. Archive any existing orphaned public.users rows whose email collides with an active auth.users account
UPDATE public.users u
SET email = u.id || '+archived_' || floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint || '@orphan.local',
    account_status = 'deleted',
    deleted_at = COALESCE(u.deleted_at, NOW())
WHERE NOT EXISTS (SELECT 1 FROM auth.users a WHERE a.id::text = u.id)
  AND EXISTS (
      SELECT 1 FROM auth.users a2
      WHERE lower(trim(a2.email)) = lower(trim(u.email))
        AND a2.id::text <> u.id
  );

-- 4. Reconcile any active auth.users missing from public.users (including manually recreated Supabase Auth users)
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

COMMIT;
