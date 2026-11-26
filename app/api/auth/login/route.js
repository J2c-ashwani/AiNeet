import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { createSupabaseServerClient } from '@/utils/supabase/server';
import { getLevelFromXP } from '@/lib/scoring';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request) {
    try {
        const supabaseAdmin = await getDb();
        const supabaseAuth = await createSupabaseServerClient();
        let _body;
        try { _body = await request.json(); } catch (parseErr) {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }
        const { email, password, tracking } = _body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        // Rate Limiting (5 req/min per IP)
        const ip = request.headers.get('x-forwarded-for') || 'unknown';
        const limitPos = await rateLimit(`${ip}:login`, 5, 60000, 'closed');
        if (!limitPos.success) {
            return NextResponse.json({ error: 'Too many login attempts. Please try again later.' }, { status: 429 });
        }

        const cleanEmail = email.toLowerCase().trim();

        // Supabase Native SignIn via SSR Cookies
        let { data: authData, error: authError } = await supabaseAuth.auth.signInWithPassword({
            email: cleanEmail,
            password: password
        });

        // Require explicit email verification when REQUIRE_EMAIL_CONFIRMATION=true;
        // otherwise keep backward compatibility for accounts created during email-OTP transition.
        if (
            process.env.REQUIRE_EMAIL_CONFIRMATION !== 'true' &&
            authError &&
            authError.message?.toLowerCase().includes('email not confirmed')
        ) {
            try {
                const { data: dbUser } = await supabaseAdmin
                    .from('users')
                    .select('id')
                    .eq('email', cleanEmail)
                    .single();

                if (dbUser?.id) {
                    await supabaseAdmin.auth.admin.updateUserById(dbUser.id, { email_confirm: true });
                    const retry = await supabaseAuth.auth.signInWithPassword({
                        email: cleanEmail,
                        password: password
                    });
                    if (retry.data?.user) {
                        authData = retry.data;
                        authError = null;
                    }
                }
            } catch (confirmErr) {
                console.error('Auto-confirm retry error:', confirmErr);
            }
        }

        if (authError || !authData?.user) {
            console.error('Supabase Login Error:', authError);
            return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
        }

        const authUserId = authData.user.id;

        const { data: user } = await supabaseAdmin
            .from('users')
            .select('*')
            .eq('id', authUserId)
            .single();

        // Log session for journey analytics
        if (tracking?.utmSource || tracking?.acquiredVia) {
            await supabaseAdmin.from('user_sessions').insert({
                user_id: authUserId,
                source: tracking.acquiredVia || tracking.utmSource
            });
        }

        const sessionToken = authData.session?.access_token || '';
        const refreshToken = authData.session?.refresh_token || '';

        if (user) {
            const levelInfo = getLevelFromXP(user.xp);
            return NextResponse.json({
                success: true,
                token: sessionToken,
                access_token: sessionToken,
                refresh_token: refreshToken,
                user: { id: user.id, name: user.name, email: user.email, xp: user.xp, level: user.level, streak: user.streak, levelInfo }
            });
        }

        // Failsafe returned minimal user
        return NextResponse.json({
            success: true,
            token: sessionToken,
            access_token: sessionToken,
            refresh_token: refreshToken,
            user: { id: authUserId, email: authData.user.email, name: authData.user.user_metadata?.full_name || 'User' }
        });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Login failed. Please check your connection and try again.' }, { status: 500 });
    }
}
