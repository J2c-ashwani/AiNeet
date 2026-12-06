import Link from 'next/link';

export default function NotFound() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: '5rem', fontWeight: 900, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', lineHeight: 1 }}>404</div>
            <h1 style={{ fontWeight: 800, marginTop: 16, marginBottom: 12 }}>Page Not Found</h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 450, lineHeight: 1.6, marginBottom: 32 }}>
                This page doesn't exist, or it has been moved. Let's get you back on track with your NEET preparation.
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
                <a href="/dashboard" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                    🏠 Go to Dashboard
                </a>
                <a href="/" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                    🏠 Homepage
                </a>
            </div>
        </div>
    );
}
