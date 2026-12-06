import { NextResponse } from 'next/server';
import { getDb } from '@/lib/core/db';
import { getUserFromRequest } from '@/lib/core/auth';

export async function GET(request) {
    try {
        const supabase = await getDb();
        const decoded = await getUserFromRequest(request);
        if (!decoded) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

        const { data: badges } = await supabase
            .from('user_achievements')
            .select('*')
            .eq('user_id', decoded.id)
            .order('earned_at', { ascending: false });

        const normalizedBadges = (badges || []).map((b) => ({
            ...b,
            achievement_id: b.achievement_id || b.badge_type || 'trophy',
            name: b.name || b.badge_name || b.badge_type || 'Achievement',
        }));

        return NextResponse.json({ badges: normalizedBadges });
    } catch (error) {
        console.error('Achievements error:', error);
        return NextResponse.json({ error: 'Failed to fetch achievements. Please try again in a moment.' }, { status: 500 });
    }
}
