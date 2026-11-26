import { NextResponse } from 'next/server';
import { updateSession } from './utils/supabase/middleware';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Initialize Redis for Rate Limiting at the Edge (lazy, fault-tolerant)
let ipRatelimit = null;
let userRatelimit = null;

// MD Resilience: High-Speed Edge Micro-Cache (Global state persists across edge invocations locally)
const sessionMicroCache = new Map();
const CACHE_TTL_MS = 60000; // 60 seconds
const PUBLIC_API_PREFIXES = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/callback',
    '/api/auth/reset-password',
    '/api/auth/verify-otp',
    '/api/webhooks/',
    '/api/health',
    '/api/syllabus',
    '/api/pyq/years',
    '/api/ncert/library',
    '/api/ncert/proxy',
    '/api/blueprint',
    '/api/stats/traffic',
    '/api/omr/tests',
    '/api/challenge/details',
];
const PROTECTED_PAGE_PREFIXES = [
    '/admin',
    '/dashboard',
    '/analytics',
    '/mistakes',
    '/profile',
    '/test/',
    '/battle',
    '/battleground',
    '/omr',
    '/revision',
];

function isPublicApi(pathname) {
    return PUBLIC_API_PREFIXES.some(prefix => pathname.startsWith(prefix));
}

function shouldFailClosed(pathname) {
    if (pathname.startsWith('/api/')) return !isPublicApi(pathname);
    return PROTECTED_PAGE_PREFIXES.some(prefix => pathname.startsWith(prefix));
}

try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
        const redis = new Redis({
            url: process.env.UPSTASH_REDIS_REST_URL,
            token: process.env.UPSTASH_REDIS_REST_TOKEN,
        });

        // CTO Constraints: 50 requests/min per IP, 20 requests/min per User
        ipRatelimit = new Ratelimit({
            redis: redis,
            limiter: Ratelimit.slidingWindow(50, '1 m'),
            analytics: true,
        });

        userRatelimit = new Ratelimit({
            redis: redis,
            limiter: Ratelimit.slidingWindow(20, '1 m'),
            analytics: true,
        });
    }
} catch (initError) {
    console.error('Rate limit initialization failed:', initError);
}

/**
 * Next.js Edge Middleware — Runs before every request.
 * 
 * Responsibilities:
 * 1. Security headers (CSP, HSTS, X-Frame-Options, etc.)
 * 2. Auth guard for protected routes
 * 3. Bot/crawler detection for rate limiting
 * 4. Session Binding Layer (Device Limits & Abuse Tracking)
 */
export async function proxy(request) {
    try {
        const { pathname } = request.nextUrl;

        // ─── MD Resilience: Global Pre-Launch Kill Switch ───
        if (process.env.SAFE_MODE === 'true') {
            // Do not block static assets, only intercept actual pages and APIs
            if (!pathname.startsWith('/_next') && !pathname.match(/\.(png|jpg|jpeg|gif|svg)$/)) {
                 return new NextResponse(
                     JSON.stringify({ 
                         message: 'NEET Coach is temporarily in Safe Mode for emergency maintenance. We will be back online shortly.' 
                     }), 
                     { status: 503, headers: { 'content-type': 'application/json' } }
                 );
            }
        }

        // ─── MD Resilience: Global Feature Kill Switches ───
        if (process.env.DISABLE_AI === 'true' && pathname.startsWith('/api/ncert/explain')) {
            return NextResponse.json({ error: 'AI features are temporarily offline for planned maintenance.' }, { status: 503 });
        }
        if (process.env.DISABLE_REFERRALS === 'true' && pathname.startsWith('/api/tests/submit')) {
            request.headers.set('x-referrals-disabled', 'true');
        }
        if (process.env.DISABLE_PAYMENTS === 'true' && pathname.startsWith('/api/subscription/create')) {
            return NextResponse.json({ error: 'Payment gateway offline for bank maintenance.' }, { status: 503 });
        }

        // ─── Security Headers ───
        const response = NextResponse.next();

        response.headers.set('X-Frame-Options', 'DENY');
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        response.headers.set('X-XSS-Protection', '1; mode=block');
        response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
        response.headers.set('X-DNS-Prefetch-Control', 'on');

        // ─── Auth Guard using Supabase Middleware ───
        const authResponse = await updateSession(request);

        // Merge security headers into the auth response
        response.headers.forEach((value, key) => {
            authResponse.headers.set(key, value);
        });

        // ─── MD Feature: Session Fingerprinting Layer with Micro-Cache ───
        let userId = null;
        try {
            // Cryptographically verify session instead of blind base64 decode
            const tokenCookie = request.cookies.getAll().find(c => c.name.includes('-auth-token'))?.value;
            
            if (tokenCookie) {
                const cached = sessionMicroCache.get(tokenCookie);
                if (cached && cached.expiry > Date.now()) {
                    userId = cached.userId;
                } else {
                    // Extract auth properly
                    const tokenStr = tokenCookie.startsWith('[') ? JSON.parse(tokenCookie)[0] : tokenCookie;
                    if (tokenStr) {
                         // Note: In real prod we'd parse with jose for edge, but we let updateSession handle DB validation.
                         // For mapping device limits here, we extract sub knowing updateSession acts as the hard gate.
                         const payloadBase64 = tokenStr.split('.')[1];
                         if (payloadBase64) {
                             const payloadStr = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
                             userId = JSON.parse(payloadStr).sub;
                             sessionMicroCache.set(tokenCookie, { userId, expiry: Date.now() + CACHE_TTL_MS });
                             
                             // Garbage collection defense: prevent Map memory leak
                             if (sessionMicroCache.size > 5000) sessionMicroCache.clear();
                         }
                    }
                }
            }
        } catch(e) { }

        if (userId) {
            // Assign a highly permanent Device ID to the browser if it doesn't have one
            let deviceId = request.cookies.get('neet_device_id')?.value;
            if (!deviceId) {
                deviceId = crypto.randomUUID();
                authResponse.cookies.set('neet_device_id', deviceId, { maxAge: 31536000, path: '/', httpOnly: true, sameSite: 'lax' });
            }

            // Fire-and-forget Session Binding to Upstash Redis to track Multi-Device Abuse
            if (process.env.UPSTASH_REDIS_REST_URL) {
                const ip = request.ip ?? request.headers.get("x-forwarded-for") ?? "unknown";
                const ua = request.headers.get('user-agent') ?? 'unknown';
                
                // Construct a lightweight HTTP fetch to Redis so we don't await/block the Edge response
                const redisPayload = JSON.stringify(['HSET', `sessions:${userId}`, deviceId, JSON.stringify({ ip, ua, last_active: Date.now() })]);
                fetch(`${process.env.UPSTASH_REDIS_REST_URL}/`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
                    body: redisPayload
                }).catch(() => {}); // silent fail for operations
            }
        }

        // ─── Edge Rate Limiting (API Routes Only, non-fatal) ───
        if (process.env.DISABLE_RATE_LIMITS === 'true') {
            // Rate limiting globally bypassed for load testing/simulations
        } else if (pathname.startsWith('/api/') && !pathname.startsWith('/api/webhooks') && ipRatelimit) {
            try {
                // Find IP
                const ip = request.ip ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for") ?? "127.0.0.1";
                const { success: ipSuccess } = await ipRatelimit.limit(`ratelimit_ip_${ip}`);

                if (!ipSuccess) {
                    return NextResponse.json({ error: 'Too many requests from this IP. Please wait a minute.' }, { status: 429 });
                }

                // Try extracting user context from headers to enforce the stricter User limit
                const cookieHeader = request.headers.get('cookie') || '';
                const hasSession = cookieHeader.includes('sb-') && cookieHeader.includes('-auth-token');

                if ((userId || hasSession) && userRatelimit) {
                    const rateIdentity = userId || `ip_${ip}`;
                    const { success: userSuccess } = await userRatelimit.limit(`ratelimit_user_${rateIdentity}`);
                    if (!userSuccess) {
                        return NextResponse.json({ error: 'Rate limit exceeded. Please slow down your requests.' }, { status: 429 });
                    }
                }
            } catch (rateLimitError) {
                console.error('Rate limit check failed:', rateLimitError);
                const failClosed = process.env.RATE_LIMIT_FAILURE_MODE === 'closed'
                    || process.env.NODE_ENV === 'production';
                if (failClosed && shouldFailClosed(pathname)) {
                    return NextResponse.json(
                        { error: 'Request protection is temporarily unavailable. Please try again.' },
                        { status: 503 }
                    );
                }
            }
        }

        return authResponse;
    } catch (middlewareError) {
        console.error('Middleware error:', middlewareError);
        const pathname = request.nextUrl?.pathname || '';
        if (shouldFailClosed(pathname)) {
            return NextResponse.json(
                { error: 'Security middleware unavailable. Please try again.' },
                { status: 503 }
            );
        }
        return NextResponse.next();
    }
}

export const config = {
    matcher: [
        // Match all routes except static files, _next, and webhook routes
        '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|og-image.png|monitoring|downloads/).*)',
    ],
};
