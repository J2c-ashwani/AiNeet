/**
 * Resolves the canonical public base URL for share links, redirects, and diagnostics.
 * Prefers live request host headers so Render, Vercel, custom domains, and local dev
 * never emit broken DNS URLs.
 */
export function getPublicBaseUrl(request = null) {
    if (request?.headers?.get) {
        const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
        if (forwardedHost) {
            const host = forwardedHost.split(',')[0].trim();
            const rawProto = request.headers.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
            const proto = rawProto.split(',')[0].trim();
            if (host) {
                return `${proto}://${host}`;
            }
        }
    }

    const configured = process.env.NEXT_PUBLIC_APP_URL
        || process.env.NEXT_PUBLIC_SITE_URL
        || process.env.BASE_URL
        || (process.env.RENDER_EXTERNAL_HOSTNAME ? `https://${process.env.RENDER_EXTERNAL_HOSTNAME}` : '');

    if (configured && configured.trim() && !configured.includes('localhost:3000')) {
        return configured.replace(/\/+$/, '');
    }

    return 'https://aineet.onrender.com';
}

export function getRuntimeOrigin() {
    if (process.env.NEET_API_ORIGIN && process.env.NEET_API_ORIGIN.trim()) {
        return process.env.NEET_API_ORIGIN.trim();
    }
    if (process.env.RENDER || process.env.RENDER_SERVICE_ID || process.env.RENDER_EXTERNAL_HOSTNAME) {
        return 'render';
    }
    return process.env.VERCEL ? 'vercel' : 'nodejs';
}
