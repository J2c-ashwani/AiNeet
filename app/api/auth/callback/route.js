import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/utils/supabase/server';
import { getDb } from '@/lib/core/db';

export async function GET(request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    const rawNext = searchParams.get('next') ?? '/';
    // Prevent open-redirect attacks: allow only same-origin relative paths
    const next = (rawNext.startsWith('/') && !rawNext.startsWith('//') && !rawNext.includes('\\'))
        ? rawNext
        : '/';

    if (code) {
        const supabase = await createSupabaseServerClient();
        
        try {
            const { data, error } = await supabase.auth.exchangeCodeForSession(code);
            
            if (!error) {
                // Ensure public.users row exists for OAuth users before redirecting into app
                const authUser = data?.user;
                if (authUser?.id) {
                    const adminDb = await getDb();
                    const emailLower = (authUser.email || `${authUser.id}@auth.local`).toLowerCase().trim();
                    const fullName = authUser.user_metadata?.full_name || authUser.user_metadata?.name || emailLower.split('@')[0] || 'Student';
                    await adminDb.from('users').upsert({
                        id: authUser.id,
                        name: fullName,
                        email: emailLower,
                        password_hash: 'supabase_auth_managed',
                        role: 'student',
                        xp: 0,
                        level: 1,
                        streak: 0,
                        subscription_tier: 'free',
                        subscription_status: 'active',
                    }, { onConflict: 'id', ignoreDuplicates: true });
                }
                // Successful exchange, redirect to final path
                return NextResponse.redirect(`${origin}${next}`);
            } else {
                console.error('Supabase Auth Callback Error:', error);
                // MD UX FIX: Send bad/expired links directly to a clean login state with parameter
                return NextResponse.redirect(`${origin}/login?error=reset_link_invalid`);
            }
        } catch (err) {
            console.error('Auth callback exception:', err);
            return NextResponse.redirect(`${origin}/login?error=reset_link_invalid`);
        }
    }

    // No code present, invalid route
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
