import { getDb } from './core/db.js';
import * as Sentry from '@sentry/nextjs';

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {string} role
 * @property {number} [xp]
 */

/**
 * Ensures a synchronized `public.users` profile exists for an authenticated Supabase Auth user.
 * Reconciles orphaned `public.users` rows left behind after Auth deletions when `users_email_key` conflicts.
 */
export async function ensurePublicUserProfile(adminDb, authUser) {
    if (!authUser?.id) return null;

    let { data: profile, error: profileErr } = await adminDb
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

    if (!profile && (!profileErr || profileErr.code === 'PGRST116')) {
        const emailLower = (authUser.email || `${authUser.id}@auth.local`).toLowerCase().trim();
        const fallbackName = authUser.user_metadata?.full_name
            || authUser.user_metadata?.name
            || emailLower.split('@')[0]
            || 'Student';
        const referralCode = `${authUser.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'NC'}${Math.floor(10 + Math.random() * 89)}`;

        const { data: emailOwner } = await adminDb
            .from('users')
            .select('id')
            .eq('email', emailLower)
            .maybeSingle();

        if (emailOwner && emailOwner.id !== authUser.id) {
            const { data: authOwner } = await adminDb.auth.admin.getUserById(emailOwner.id).catch(() => ({ data: null }));
            if (!authOwner?.user) {
                await adminDb
                    .from('users')
                    .update({
                        email: `${emailOwner.id}+archived_${Date.now()}@orphan.local`,
                        account_status: 'deleted',
                        deleted_at: new Date().toISOString(),
                    })
                    .eq('id', emailOwner.id);
            }
        }

        await adminDb.from('users').upsert({
            id: authUser.id,
            name: fallbackName,
            email: emailLower,
            password_hash: 'supabase_auth_managed',
            role: 'student',
            xp: 0,
            level: 1,
            streak: 0,
            subscription_tier: 'free',
            subscription_status: 'active',
            referral_code: referralCode,
        }, { onConflict: 'id', ignoreDuplicates: true });

        const refetch = await adminDb.from('users').select('*').eq('id', authUser.id).maybeSingle();
        if (refetch.data) {
            profile = refetch.data;
            profileErr = null;
        }
    }

    if (profileErr && profileErr.code !== 'PGRST116') {
        Sentry.captureException(profileErr);
    }

    return profile || null;
}

/**
 * Strict Global Auth Gate.
 * Retrieves and validates the user securely from Bearer headers or request cookies.
 * @param {Request} request 
 * @returns {Promise<User | null>}
 */
export async function getUserFromRequest(request) {
    try {
        const authHeader = request.headers?.get ? request.headers.get('authorization') : null;
        let token = null;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }

        let user = null;
        const adminDb = await getDb();

        if (token) {
            const { data, error: authError } = await adminDb.auth.getUser(token);
            if (authError || !data?.user) {
                return null; // Invalid, expired, or malformed Bearer token
            }
            user = data.user;
        } else {
            const { createSupabaseServerClient } = await import('../utils/supabase/server.js');
            const supabase = await createSupabaseServerClient();
            const { data, error: authError } = await supabase.auth.getUser();
            if (authError || !data?.user) {
                return null; // No valid cookie session
            }
            user = data.user;
        }

        if (!user) return null;

        // Fetch and heal user profile securely scoped strictly to the token's authenticated user.id
        const profile = await ensurePublicUserProfile(adminDb, user);

        if (profile && profile.account_status === 'deleted') {
            return null;
        }

        return {
            id: user.id,
            email: user.email || profile?.email || '',
            name: profile?.name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student',
            role: profile?.role || 'student',
            ...(profile || {})
        };
    } catch (error) {
        console.error('CRITICAL: Supabase Global get user error:', error);
        Sentry.captureException(error);
        return null;
    }
}
