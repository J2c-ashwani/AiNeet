import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';
import { safeUpdate } from '@/lib/core/db-safe';
import { getLevelFromXP } from '@/lib/scoring';
import { getUserEntitlement } from '@/lib/entitlement';

export async function GET(request) {
    try {
        const supabase = await getDb();
        const authHeader = request.headers.get('authorization') || '';
        const decoded = await getUserFromRequest(request);
        if (!decoded) {
            // Native mobile Bearer requests need an explicit 401 so Dio interceptor triggers refreshToken();
            // unauthenticated browser requests without Authorization keep { user: null } for soft session checks.
            if (authHeader.toLowerCase().startsWith('bearer ')) {
                return NextResponse.json({ error: 'Session expired', user: null }, { status: 401 });
            }
            return NextResponse.json({ user: null });
        }

        const { data: user } = await supabase
            .from('users')
            .select('id, name, email, xp, level, streak, target_year, daily_goal, avatar, onboarding_completed, referral_code, subscription_tier')
            .eq('id', decoded.id)
            .single();

        if (!user) return NextResponse.json({ user: null });

        const [{ count: referralsCount }, entitlement] = await Promise.all([
            supabase
                .from('users')
                .select('*', { count: 'exact', head: true })
                .eq('referred_by', decoded.id),
            getUserEntitlement(decoded.id),
        ]);

        const effectiveTier = entitlement?.is_premium
            ? (entitlement.current_plan || user.subscription_tier || 'pro')
            : 'free';

        const levelInfo = getLevelFromXP(user.xp);
        return NextResponse.json({
            user: {
                ...user,
                subscription_tier: effectiveTier,
                is_premium: Boolean(entitlement?.is_premium),
                entitlement,
                referrals_count: referralsCount || 0,
                levelInfo
            }
        });
    } catch (error) {
        console.error('Auth me error:', error);
        return NextResponse.json({ error: 'Failed to load session profile' }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

        let _body;

        try { _body = await request.json(); } catch (parseErr) {

            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

        }

        const { name, targetYear, dailyGoal, password } = _body;

        const updates = {};

        if (name) updates.name = name;
        if (targetYear) updates.target_year = targetYear;
        if (dailyGoal) updates.daily_goal = dailyGoal;
        if (password) {
            if (typeof password !== 'string' || password.length < 8) {
                return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
            }
            // Service-role client must use auth.admin.updateUserById (auth.updateUser fails without cookie session)
            const { error: pwdError } = await supabase.auth.admin.updateUserById(decoded.id, { password });
            if (pwdError) throw pwdError;
        }

        if (Object.keys(updates).length === 0) return NextResponse.json({ success: true });

        await safeUpdate('users', { id: decoded.id }, updates, {
            route: '/api/auth/me',
            userId: decoded.id,
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Profile update error:', error);
        return NextResponse.json({ error: 'Failed to update profile. Please try again in a moment.' }, { status: 500 });
    }
}
