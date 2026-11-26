import { ImageResponse } from '@vercel/og';
import { getDb } from '@/lib/core/db';
import { sanitizeString } from '@/lib/validate';

export const runtime = 'edge';

const OG_THEME = {
    bg: '#0a0e1a',
    card: 'rgba(17, 24, 39, 0.85)',
    textPrimary: '#f1f5f9',
    textSlate: '#cbd5e1',
    textMuted: '#94a3b8',
    brand: '#a5b4fc',
    score: '#38bdf8',
    band: '#10b981',
    streak: '#f59e0b',
};

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const testId = sanitizeString(searchParams.get('testId') || '', 128);

        if (!testId) {
            return new Response('Missing or invalid testId', { status: 400 });
        }

        const supabase = await getDb();

        const { data: test } = await supabase
            .from('tests')
            .select(`
                *,
                users (name, streak)
            `)
            .eq('id', testId)
            .single();

        if (!test) {
            return new Response('Test not found', { status: 404 });
        }

        test.name = test.users?.name || 'Aspirant';
        test.streak = test.users?.streak || 0;

        const score = test.score || 0;
        const totalMarks = Math.max(4, ((test.correct_count || 0) + (test.incorrect_count || 0) + (test.unanswered_count || 0)) * 4);

        let scoreBand = 'Practice score';
        if (score > 650) scoreBand = 'Elite score band';
        else if (score > 550) scoreBand = 'Strong score band';
        else if (score > 400) scoreBand = 'Developing score band';

        return new ImageResponse(
            (
                <div
                    style={{
                        height: '100%',
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: OG_THEME.bg,
                        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.25) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139, 92, 246, 0.2) 0%, transparent 50%)',
                        color: OG_THEME.textPrimary,
                        fontFamily: 'sans-serif',
                        padding: 40,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 40 }}>
                        <div style={{ fontSize: 32 }}>🧠</div>
                        <div style={{ fontWeight: 'bold', fontSize: 30, color: OG_THEME.brand }}>AI NEET Coach</div>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            padding: '50px 80px',
                            backgroundColor: OG_THEME.card,
                            borderRadius: 24,
                            border: '2px solid rgba(99, 102, 241, 0.4)',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        }}
                    >
                        <div style={{ marginBottom: 10, fontSize: 28, color: OG_THEME.textSlate }}>
                            {test.name}&apos;s Score
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: 20 }}>
                            <div style={{ fontWeight: '900', fontSize: 96, lineHeight: '1', color: OG_THEME.score }}>
                                {score}
                            </div>
                            <div style={{ fontWeight: 'bold', fontSize: 36, marginLeft: 8, color: OG_THEME.textMuted }}>
                                /{totalMarks}
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 40, marginTop: 24 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ textTransform: 'uppercase', letterSpacing: 2, fontSize: 16, color: OG_THEME.textMuted }}>Band</div>
                                <div style={{ fontWeight: 'bold', fontSize: 24, marginTop: 8, color: OG_THEME.band }}>{scoreBand}</div>
                            </div>
                            <div style={{ width: 2, backgroundColor: 'rgba(255,255,255,0.15)' }} />
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <div style={{ textTransform: 'uppercase', letterSpacing: 2, fontSize: 16, color: OG_THEME.textMuted }}>Streak</div>
                                <div style={{ fontWeight: 'bold', fontSize: 24, marginTop: 8, color: OG_THEME.streak }}>🔥 {test.streak} Days</div>
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: 40, fontWeight: 'bold', fontSize: 22, color: OG_THEME.textMuted }}>
                        Can you beat this score? → aineetcoach.com
                    </div>
                </div>
            ),
            {
                width: 1200,
                height: 630,
            }
        );
    } catch (e) {
        console.error(e);
        return new Response('Failed to generate image. Please try again in a moment.', { status: 500 });
    }
}
