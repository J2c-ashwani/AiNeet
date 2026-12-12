import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getDb } from '@/lib/core/db';
import { safeUpsert } from '@/lib/core/db-safe';
import { createSupabaseServerClient } from '@/utils/supabase/server';
import { getLevelFromXP } from '@/lib/scoring';
import { rateLimit } from '@/lib/rate-limit';
import { sanitizeString, validateEmail, validatePassword } from '@/lib/validate';
import { isFeatureEnabled } from '@/lib/feature-flags';

export async function POST(request) {
    try {
        const supabase = await getDb();
        
        let body;
        try {
            body = await request.json();
        } catch (parseErr) {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }
        const { name, email, password, targetYear, referralCode, tracking, resend } = body;

        // Handle explicit OTP resend requests gracefully
        if (resend === true) {
            if (!email || !validateEmail(email)) {
                return NextResponse.json({ error: 'Valid email is required to resend OTP' }, { status: 400 });
            }
            const supabaseAuthResend = await createSupabaseServerClient();
            const { error: resendErr } = await supabaseAuthResend.auth.resend({
                type: 'signup',
                email: email.toLowerCase().trim(),
            });
            if (resendErr) {
                return NextResponse.json({ error: resendErr.message || 'Could not resend verification code' }, { status: 400 });
            }
            return NextResponse.json({ success: true, message: 'Verification code resent cleanly.' });
        }

        // Rate Limiting (10 req/min per IP)
        const forwardedFor = request.headers.get('x-forwarded-for');
        const ip = (forwardedFor ? forwardedFor.split(',')[0].trim() : '') || request.headers.get('x-real-ip') || 'unknown';
        const userAgent = request.headers.get('user-agent') || 'unknown-device';
        const limitPos = await rateLimit(`${ip}:register`, 10, 60000, 'closed');
        if (!limitPos.success) {
            return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
        }

        // Risk Scoring
        let fraudRiskScore = 0;
        const deviceHash = crypto.createHash('sha256').update(`${ip}:${userAgent}`).digest('hex');

        if (limitPos.remaining < 3) fraudRiskScore += 20;

        const { data: matchedDevice } = await supabase.from('users').select('id').eq('device_hash', deviceHash).limit(1).maybeSingle();
        if (matchedDevice) {
            fraudRiskScore += 50;
        }

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Name, email and password required' }, { status: 400 });
        }

        // Input validation
        const cleanName = sanitizeString(name, 100);
        if (cleanName.length < 2) {
            return NextResponse.json({ error: 'Name must be at least 2 characters' }, { status: 400 });
        }
        if (!validateEmail(email)) {
            return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
        }
        const pwCheck = validatePassword(password);
        if (!pwCheck.valid) {
            return NextResponse.json({ error: pwCheck.message }, { status: 400 });
        }

        const cleanEmail = email.toLowerCase().trim();

        // Check if email already exists in our users table (and archive orphaned rows whose auth user was deleted)
        const { data: existing } = await supabase
            .from('users')
            .select('id')
            .eq('email', cleanEmail)
            .maybeSingle();

        if (existing) {
            const { data: existingAuth } = await supabase.auth.admin.getUserById(existing.id).catch(() => ({ data: null }));
            if (existingAuth?.user) {
                return NextResponse.json({ error: 'This email is already registered. Please sign in instead.' }, { status: 409 });
            }
            await supabase
                .from('users')
                .update({
                    email: `${existing.id}+archived_${Date.now()}@orphan.local`,
                    account_status: 'deleted',
                    deleted_at: new Date().toISOString(),
                })
                .eq('id', existing.id);
        }

        // Create user via Supabase Admin API with immediate confirmation (no OTP required)
        let authData, authError;
        try {
            const result = await supabase.auth.admin.createUser({
                email: cleanEmail,
                password,
                email_confirm: true,
                user_metadata: {
                    full_name: cleanName
                }
            });
            authData = result.data;
            authError = result.error;
        } catch (signUpCrash) {
            console.error('Supabase admin.createUser crashed:', signUpCrash);
            return NextResponse.json({ error: 'Authentication service unavailable. Please try again later.' }, { status: 503 });
        }

        if (authError || !authData.user) {
            console.error('Supabase createUser error:', authError);
            const msgLower = (authError?.message || '').toLowerCase();
            if (msgLower.includes('already') || msgLower.includes('registered') || msgLower.includes('exists')) {
                return NextResponse.json({ error: 'This email is already registered. Please sign in instead.' }, { status: 409 });
            }
            return NextResponse.json({ error: authError?.message || 'Registration failed' }, { status: 400 });
        }

        const id = authData.user.id;
        const myReferralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
        const referralsEnabled = await isFeatureEnabled('referrals');

        let referredBy = null;
        if (referralsEnabled && referralCode) {
            const { data: referrer } = await supabase
                .from('users')
                .select('id')
                .eq('referral_code', referralCode.trim().toUpperCase())
                .maybeSingle();

            if (referrer) {
                referredBy = referrer.id;
            }
        }

        // Upsert profile so trg_auth_user_sync_public_users never causes a 23505 users_pkey collision;
        // roll back the newly created auth.users record if profile persistence still fails.
        try {
            await safeUpsert('users', {
                id,
                name: cleanName,
                email: cleanEmail,
                password_hash: 'supabase_auth_managed',
                target_year: parseInt(targetYear, 10) || 2027,
                referral_code: myReferralCode,
                referred_by: referredBy,
                utm_source: tracking?.utmSource || null,
                utm_medium: tracking?.utmMedium || null,
                utm_campaign: tracking?.utmCampaign || null,
                acquired_via: tracking?.acquiredVia || (referredBy ? 'referral' : 'organic'),
                device_hash: deviceHash,
                fraud_risk_score: fraudRiskScore
            }, { onConflict: 'id' }, {
                route: '/api/auth/register',
                userId: id,
            });
        } catch (profileUpsertErr) {
            await supabase.auth.admin.deleteUser(id).catch(() => {});
            throw profileUpsertErr;
        }

        // Sign in immediately to provide session tokens (works for both mobile Bearer token and web cookies)
        const supabaseAuth = await createSupabaseServerClient();
        let sessionToken = '';
        let refreshToken = '';
        try {
            const { data: signInData } = await supabaseAuth.auth.signInWithPassword({
                email: cleanEmail,
                password: password,
            });
            sessionToken = signInData?.session?.access_token || '';
            refreshToken = signInData?.session?.refresh_token || '';
        } catch (loginErr) {
            console.warn('Auto login after registration non-fatal error:', loginErr?.message);
        }

        return NextResponse.json({
            success: true,
            token: sessionToken,
            access_token: sessionToken,
            refresh_token: refreshToken,
            user: {
                id,
                name: cleanName,
                email: cleanEmail,
                xp: 0,
                level: 1,
                streak: 0,
            },
            message: 'Account created successfully.',
        }, { status: 201 });

    } catch (error) {
        console.error('Register error:', error);
        return NextResponse.json({ error: 'Something went wrong during signup.' }, { status: 500 });
    }
}
