import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const DOWNLOADS_DIR = '/Users/ashwanikumar/Downloads/playstore_assets';
const PUBLIC_LOGO_PATH = path.join(process.cwd(), 'public', 'logo.png');

const DIRS = [
  DOWNLOADS_DIR,
  path.join(DOWNLOADS_DIR, 'logo'),
  path.join(DOWNLOADS_DIR, 'feature_graphic'),
  path.join(DOWNLOADS_DIR, 'phone_screenshots'),
  path.join(DOWNLOADS_DIR, 'tablet_7inch_screenshots'),
  path.join(DOWNLOADS_DIR, 'tablet_10inch_screenshots'),
];

for (const d of DIRS) {
  fs.mkdirSync(d, { recursive: true });
}

if (!fs.existsSync(PUBLIC_LOGO_PATH)) {
  throw new Error(`Missing brand logo at ${PUBLIC_LOGO_PATH}`);
}

const logoBuffer = fs.readFileSync(PUBLIC_LOGO_PATH);
const logoBase64 = `data:image/png;base64,${logoBuffer.toString('base64')}`;

const CHROME_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

async function launchBrowser() {
  for (const executablePath of CHROME_CANDIDATES) {
    if (fs.existsSync(executablePath)) {
      return chromium.launch({ executablePath, headless: true });
    }
  }
  return chromium.launch({ headless: true });
}

function getBaseStyles(w, h, { isTablet = false } = {}) {
  const scale = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return `
  <meta charset="utf-8"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${w}px;
      height: ${h}px;
      overflow: hidden;
      font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #080C18;
      color: #F8FAFC;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      position: relative;
      width: ${w}px;
      height: ${h}px;
      padding: ${Math.round(58 * scale)}px ${Math.round(52 * scale)}px ${Math.round(44 * scale)}px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      background:
        radial-gradient(circle at 14% 12%, rgba(99, 102, 241, 0.28) 0%, transparent 45%),
        radial-gradient(circle at 86% 24%, rgba(56, 189, 248, 0.20) 0%, transparent 42%),
        radial-gradient(circle at 50% 92%, rgba(16, 185, 129, 0.22) 0%, transparent 46%),
        #080C18;
    }
    .grid-bg {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(148, 163, 184, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(148, 163, 184, 0.045) 1px, transparent 1px);
      background-size: ${Math.round(44 * scale)}px ${Math.round(44 * scale)}px;
      mask-image: radial-gradient(circle at 50% 45%, black 35%, transparent 90%);
      pointer-events: none;
    }
    .brand-bar {
      position: relative;
      z-index: 10;
      display: inline-flex;
      align-items: center;
      gap: ${Math.round(14 * scale)}px;
      padding: ${Math.round(10 * scale)}px ${Math.round(22 * scale)}px ${Math.round(10 * scale)}px ${Math.round(12 * scale)}px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.85);
      border: 1.5px solid rgba(129, 140, 248, 0.35);
      box-shadow: 0 14px 35px rgba(0, 0, 0, 0.45);
    }
    .brand-bar img {
      width: ${Math.round(42 * scale)}px;
      height: ${Math.round(42 * scale)}px;
      border-radius: ${Math.round(11 * scale)}px;
      object-fit: cover;
    }
    .brand-bar span {
      font-size: ${Math.round(21 * scale)}px;
      font-weight: 800;
      letter-spacing: 0.6px;
      color: #F8FAFC;
    }
    .hero-head {
      position: relative;
      z-index: 10;
      text-align: center;
      max-width: ${Math.round(920 * scale)}px;
      margin-top: ${Math.round(14 * scale)}px;
    }
    .hero-title {
      font-size: ${Math.round(62 * scale)}px;
      font-weight: 900;
      line-height: 1.08;
      letter-spacing: -1.4px;
      color: #FFFFFF;
    }
    .hl-cyan {
      background: linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #34D399 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hl-amber {
      background: linear-gradient(135deg, #FBBF24 0%, #F59E0B 50%, #34D399 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-sub {
      margin-top: ${Math.round(16 * scale)}px;
      font-size: ${Math.round(26 * scale)}px;
      font-weight: 500;
      line-height: 1.38;
      color: #CBD5E1;
    }

    /* Sleek Android Device Frame (Pixel / Galaxy punch-hole camera, NO iPhone notch) */
    .android-stage {
      position: relative;
      z-index: 10;
      width: ${isTablet ? Math.round(900 * scale) : Math.round(690 * scale)}px;
      height: ${isTablet ? Math.round(1340 * scale) : Math.round(1425 * scale)}px;
      margin-top: ${Math.round(18 * scale)}px;
      display: flex;
      justify-content: center;
    }
    .android-chassis {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: ${isTablet ? Math.round(38 * scale) : Math.round(52 * scale)}px;
      background: linear-gradient(145deg, #334155 0%, #1E293B 48%, #0F172A 100%);
      padding: ${Math.round(11 * scale)}px;
      box-shadow:
        0 ${Math.round(38 * scale)}px ${Math.round(90 * scale)}px rgba(0, 0, 0, 0.85),
        0 0 ${Math.round(70 * scale)}px rgba(99, 102, 241, 0.22),
        inset 0 1px 2px rgba(255, 255, 255, 0.22);
    }
    /* Android hardware buttons on right rail */
    .btn-vol {
      position: absolute;
      right: -${Math.round(4 * scale)}px;
      top: ${Math.round(210 * scale)}px;
      width: ${Math.round(5 * scale)}px;
      height: ${Math.round(112 * scale)}px;
      background: #475569;
      border-radius: 0 4px 4px 0;
    }
    .btn-pwr {
      position: absolute;
      right: -${Math.round(4 * scale)}px;
      top: ${Math.round(355 * scale)}px;
      width: ${Math.round(5 * scale)}px;
      height: ${Math.round(64 * scale)}px;
      background: #64748B;
      border-radius: 0 4px 4px 0;
    }
    .android-bezel {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: ${isTablet ? Math.round(30 * scale) : Math.round(43 * scale)}px;
      background: #060913;
      padding: ${Math.round(6 * scale)}px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .android-screen {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: ${isTablet ? Math.round(25 * scale) : Math.round(38 * scale)}px;
      background: #080C18;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid rgba(51, 65, 85, 0.7);
    }
    /* Android Status Bar + Centered Circular Punch-Hole Camera */
    .android-statusbar {
      position: relative;
      height: ${Math.round(48 * scale)}px;
      padding: 0 ${Math.round(28 * scale)}px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: ${Math.round(16 * scale)}px;
      font-weight: 700;
      color: #E2E8F0;
      background: rgba(15, 23, 42, 0.75);
      flex-shrink: 0;
    }
    .punch-hole {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: ${Math.round(18 * scale)}px;
      height: ${Math.round(18 * scale)}px;
      border-radius: 50%;
      background: radial-gradient(circle at 38% 35%, #1E293B 0%, #020617 68%, #000000 100%);
      border: 1.5px solid #1E293B;
      box-shadow: inset 0 0 4px rgba(56, 189, 248, 0.35);
    }
    .sb-right {
      display: flex;
      align-items: center;
      gap: ${Math.round(9 * scale)}px;
      font-size: ${Math.round(14 * scale)}px;
      font-weight: 700;
      color: #CBD5E1;
    }
    .battery-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .battery-shell {
      width: ${Math.round(22 * scale)}px;
      height: ${Math.round(12 * scale)}px;
      border: 1.5px solid #CBD5E1;
      border-radius: 3px;
      padding: 1.5px;
      position: relative;
    }
    .battery-fill {
      width: 85%;
      height: 100%;
      background: #34D399;
      border-radius: 1px;
    }
    .app-topbar {
      padding: ${Math.round(16 * scale)}px ${Math.round(24 * scale)}px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0F172A;
      border-bottom: 1px solid rgba(51, 65, 85, 0.85);
      flex-shrink: 0;
    }
    .app-brand {
      display: flex;
      align-items: center;
      gap: ${Math.round(12 * scale)}px;
    }
    .app-brand img {
      width: ${Math.round(36 * scale)}px;
      height: ${Math.round(36 * scale)}px;
      border-radius: ${Math.round(9 * scale)}px;
    }
    .app-brand-text {
      font-size: ${Math.round(21 * scale)}px;
      font-weight: 800;
      color: #F8FAFC;
      letter-spacing: -0.2px;
    }
    .app-badge {
      padding: ${Math.round(6 * scale)}px ${Math.round(13 * scale)}px;
      border-radius: 999px;
      font-size: ${Math.round(13 * scale)}px;
      font-weight: 800;
      background: rgba(99, 102, 241, 0.2);
      color: #A5B4FC;
      border: 1px solid rgba(129, 140, 248, 0.4);
    }
    .app-body {
      flex: 1;
      padding: ${Math.round(18 * scale)}px ${Math.round(20 * scale)}px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: ${Math.round(13 * scale)}px;
      overflow: hidden;
    }
    /* Material 3 Bottom Navigation + Android Gesture Pill */
    .m3-bottom-nav {
      height: ${Math.round(78 * scale)}px;
      background: #0F172A;
      border-top: 1px solid rgba(51, 65, 85, 0.9);
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      align-items: center;
      padding: 0 ${Math.round(10 * scale)}px;
      flex-shrink: 0;
    }
    .m3-tab {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: ${Math.round(5 * scale)}px;
      color: #94A3B8;
      font-size: ${Math.round(13 * scale)}px;
      font-weight: 700;
    }
    .m3-tab.active { color: #F8FAFC; }
    .m3-pill {
      padding: ${Math.round(5 * scale)}px ${Math.round(16 * scale)}px;
      border-radius: 999px;
      font-size: ${Math.round(19 * scale)}px;
      line-height: 1;
    }
    .m3-tab.active .m3-pill {
      background: rgba(99, 102, 241, 0.28);
      color: #A5B4FC;
    }
    .android-gesture-bar {
      height: ${Math.round(24 * scale)}px;
      background: #0F172A;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .android-gesture-pill {
      width: ${Math.round(150 * scale)}px;
      height: ${Math.round(5 * scale)}px;
      border-radius: 999px;
      background: rgba(203, 213, 225, 0.52);
    }

    /* Common UI Primitives matching Flutter V2 NeetTokens */
    .card {
      background: #111A2E;
      border: 1.2px solid #263449;
      border-radius: ${Math.round(18 * scale)}px;
      padding: ${Math.round(18 * scale)}px;
    }
    .card-glow-indigo {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.24) 0%, rgba(15, 23, 42, 0.95) 65%);
      border: 1.5px solid rgba(129, 140, 248, 0.45);
    }
    .card-glow-emerald {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.20) 0%, rgba(15, 23, 42, 0.95) 70%);
      border: 1.5px solid rgba(16, 185, 129, 0.45);
    }
    .lbl {
      font-size: ${Math.round(13 * scale)}px;
      font-weight: 800;
      letter-spacing: 0.9px;
      text-transform: uppercase;
      color: #94A3B8;
    }
    .h2 {
      font-size: ${Math.round(24 * scale)}px;
      font-weight: 800;
      color: #F8FAFC;
      line-height: 1.25;
    }
    .h3 {
      font-size: ${Math.round(19 * scale)}px;
      font-weight: 700;
      color: #F8FAFC;
      line-height: 1.3;
    }
    .muted {
      font-size: ${Math.round(15 * scale)}px;
      color: #94A3B8;
      line-height: 1.45;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: ${Math.round(6 * scale)}px ${Math.round(12 * scale)}px;
      border-radius: ${Math.round(10 * scale)}px;
      font-size: ${Math.round(13 * scale)}px;
      font-weight: 800;
    }
    .cta-btn {
      width: 100%;
      padding: ${Math.round(16 * scale)}px;
      border-radius: ${Math.round(14 * scale)}px;
      background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
      color: #FFFFFF;
      font-weight: 800;
      font-size: ${Math.round(17 * scale)}px;
      text-align: center;
      box-shadow: 0 10px 25px rgba(99, 102, 241, 0.35);
    }
  </style>`;
}

function renderAndroidShell({
  w,
  h,
  isTablet = false,
  headlineHtml,
  subtitle,
  appBadge,
  activeTab = 0,
  showBottomNav = true,
  bodyHtml,
}) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  const tabs = [
    { icon: '⌂', label: 'Home' },
    { icon: '◈', label: 'DPP' },
    { icon: '✎', label: 'Tests' },
    { icon: '✦', label: 'AI Tutor' },
    { icon: '◉', label: 'Profile' },
  ];
  return `<!DOCTYPE html><html><head>${getBaseStyles(w, h, { isTablet })}</head>
  <body>
    <div class="canvas">
      <div class="grid-bg"></div>
      <div class="brand-bar">
        <img src="${logoBase64}" alt="AI NEET Coach"/>
        <span>AI NEET COACH</span>
      </div>

      <div class="hero-head">
        <div class="hero-title">${headlineHtml}</div>
        <div class="hero-sub">${subtitle}</div>
      </div>

      <div class="android-stage">
        <div class="android-chassis">
          ${isTablet ? '' : '<div class="btn-vol"></div><div class="btn-pwr"></div>'}
          <div class="android-bezel">
            <div class="android-screen">
              <div class="android-statusbar">
                <span>9:41</span>
                <div class="punch-hole"></div>
                <div class="sb-right">
                  <span>5G</span>
                  <svg width="${Math.round(16 * s)}" height="${Math.round(12 * s)}" viewBox="0 0 16 12" fill="#CBD5E1">
                    <rect x="0" y="8" width="2.8" height="4" rx="0.8"/>
                    <rect x="4.2" y="5.5" width="2.8" height="6.5" rx="0.8"/>
                    <rect x="8.4" y="3" width="2.8" height="9" rx="0.8"/>
                    <rect x="12.6" y="0" width="2.8" height="12" rx="0.8"/>
                  </svg>
                  <div class="battery-pill">
                    <span>92%</span>
                    <div class="battery-shell"><div class="battery-fill"></div></div>
                  </div>
                </div>
              </div>

              <div class="app-topbar">
                <div class="app-brand">
                  <img src="${logoBase64}" alt="Logo"/>
                  <div class="app-brand-text">AI NEET Coach</div>
                </div>
                <span class="app-badge">${appBadge}</span>
              </div>

              <div class="app-body">${bodyHtml}</div>

              ${
                showBottomNav
                  ? `<div class="m3-bottom-nav">
                      ${tabs
                        .map(
                          (t, idx) =>
                            `<div class="m3-tab ${idx === activeTab ? 'active' : ''}">
                              <div class="m3-pill">${t.icon}</div>
                              <span>${t.label}</span>
                            </div>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
              <div class="android-gesture-bar"><div class="android-gesture-pill"></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// ---------------------------------------------------------------------------
// 8 Android Play Store Screenshots matching real Flutter V2 screens
// ---------------------------------------------------------------------------

function screen01HomeDashboard(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Your Personal <span class="hl-cyan">AI NEET Mentor</span>',
    subtitle: 'Daily study targets, 80 NCERT chapters & live readiness tracking.',
    appBadge: 'NEET 2027',
    activeTab: 0,
    bodyHtml: `
      <div class="card card-glow-indigo" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="lbl" style="color:#A5B4FC;">AI DAILY STUDY PLAN</div>
          <div class="h2" style="margin-top:6px;">Today: Units & Chemical Bonding</div>
          <div class="muted" style="margin-top:4px;color:#CBD5E1;">3 targeted drills • Est. 45 mins</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:${Math.round(36 * s)}px;font-weight:900;color:#34D399;">14d</div>
          <div style="font-size:${Math.round(13 * s)}px;font-weight:700;color:#94A3B8;">STREAK</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(12 * s)}px;">
        <div class="card" style="text-align:center;padding:${Math.round(16 * s)}px ${Math.round(10 * s)}px;">
          <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#34D399;">80</div>
          <div class="lbl" style="margin-top:4px;">NCERT Ch.</div>
        </div>
        <div class="card" style="text-align:center;padding:${Math.round(16 * s)}px ${Math.round(10 * s)}px;">
          <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#38BDF8;">3,244</div>
          <div class="lbl" style="margin-top:4px;">Verified Qs</div>
        </div>
        <div class="card" style="text-align:center;padding:${Math.round(16 * s)}px ${Math.round(10 * s)}px;">
          <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#F59E0B;">1,119</div>
          <div class="lbl" style="margin-top:4px;">One-Liners</div>
        </div>
      </div>

      <div class="lbl" style="margin-top:4px;">QUICK PRACTICE TOOLS</div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:${Math.round(14 * s)}px;">
        <div class="card" style="border-color:rgba(16,185,129,0.5);">
          <span class="tag" style="background:rgba(16,185,129,0.18);color:#34D399;">NEW • 3 LEVELS</span>
          <div class="h3" style="margin-top:10px;">Chapterwise DPP</div>
          <div class="muted" style="margin-top:4px;">Easy · Medium · Hard with instant solution</div>
        </div>
        <div class="card" style="border-color:rgba(56,189,248,0.45);">
          <span class="tag" style="background:rgba(56,189,248,0.18);color:#38BDF8;">2019–2023 PYQs</span>
          <div class="h3" style="margin-top:10px;">Custom & PYQ Tests</div>
          <div class="muted" style="margin-top:4px;">Full 180-Q papers & subtopic drills</div>
        </div>
        <div class="card" style="border-color:rgba(129,140,248,0.45);">
          <span class="tag" style="background:rgba(129,140,248,0.18);color:#A5B4FC;">CAMERA SCAN</span>
          <div class="h3" style="margin-top:10px;">AI Doubt Solver</div>
          <div class="muted" style="margin-top:4px;">Snap question photo for NCERT steps</div>
        </div>
        <div class="card" style="border-color:rgba(245,158,11,0.45);">
          <span class="tag" style="background:rgba(245,158,11,0.18);color:#FBBF24;">HIGH YIELD</span>
          <div class="h3" style="margin-top:10px;">NCERT One-Liners</div>
          <div class="muted" style="margin-top:4px;">Exam traps & NCERT line citations</div>
        </div>
      </div>

      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="h3">Physics: Laws of Motion</div>
          <div class="muted">Last Session • Level 2 Medium DPP • 9/10 Solved</div>
        </div>
        <span class="tag" style="background:rgba(99,102,241,0.25);color:#C7D2FE;">Resume →</span>
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="lbl">SUBJECT READINESS SNAPSHOT</span>
          <span class="muted" style="font-size:${Math.round(13 * s)}px;color:#34D399;font-weight:700;">Synced Live</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;">
          <div style="background:#0F172A;border-radius:12px;padding:${Math.round(11 * s)}px;border:1px solid rgba(245,158,11,0.35);">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#FBBF24;">Physics</div>
            <div style="font-size:${Math.round(22 * s)}px;font-weight:900;margin-top:2px;">74%</div>
          </div>
          <div style="background:#0F172A;border-radius:12px;padding:${Math.round(11 * s)}px;border:1px solid rgba(56,189,248,0.35);">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#38BDF8;">Chemistry</div>
            <div style="font-size:${Math.round(22 * s)}px;font-weight:900;margin-top:2px;">81%</div>
          </div>
          <div style="background:#0F172A;border-radius:12px;padding:${Math.round(11 * s)}px;border:1px solid rgba(16,185,129,0.35);">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#34D399;">Biology</div>
            <div style="font-size:${Math.round(22 * s)}px;font-weight:900;margin-top:2px;">88%</div>
          </div>
        </div>
      </div>
    `,
  });
}

function screen02ChapterwiseDpp(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Chapterwise <span class="hl-amber">3-Level DPP</span> Practice',
    subtitle: 'Finish a chapter, then master Easy, Medium & Hard levels untimed.',
    appBadge: '3-LEVEL DPP',
    activeTab: 1,
    bodyHtml: `
      <div style="display:flex;gap:${Math.round(10 * s)}px;">
        <span class="tag" style="background:#F59E0B;color:#080C18;">⚡ Physics</span>
        <span class="tag" style="background:#1E293B;color:#CBD5E1;border:1px solid #334155;">🧪 Chemistry</span>
        <span class="tag" style="background:#1E293B;color:#CBD5E1;border:1px solid #334155;">🧬 Biology</span>
        <span class="tag" style="margin-left:auto;background:rgba(99,102,241,0.22);color:#A5B4FC;">Class 11</span>
      </div>

      <div class="card" style="border-color:rgba(245,158,11,0.5);">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div class="lbl" style="color:#FBBF24;">CHAPTER 01 · 6 SUBTOPICS</div>
            <div class="h2" style="margin-top:4px;">Units and Measurement</div>
          </div>
          <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">28 Questions</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;margin-top:${Math.round(14 * s)}px;">
          <div style="background:#0A1526;border:1.5px solid #10B981;border-radius:${Math.round(12 * s)}px;padding:${Math.round(12 * s)}px;">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#34D399;">LEVEL 1</div>
            <div style="font-size:${Math.round(18 * s)}px;font-weight:900;margin-top:2px;">Easy</div>
            <div style="font-size:${Math.round(13 * s)}px;color:#94A3B8;margin-top:4px;">10 / 10 Done ✓</div>
          </div>
          <div style="background:rgba(245,158,11,0.12);border:2px solid #F59E0B;border-radius:${Math.round(12 * s)}px;padding:${Math.round(12 * s)}px;">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#FBBF24;">LEVEL 2 • ACTIVE</div>
            <div style="font-size:${Math.round(18 * s)}px;font-weight:900;margin-top:2px;">Medium</div>
            <div style="font-size:${Math.round(13 * s)}px;color:#FDE68A;margin-top:4px;">6 / 10 Solved</div>
          </div>
          <div style="background:#0A1526;border:1.5px solid #EF4444;border-radius:${Math.round(12 * s)}px;padding:${Math.round(12 * s)}px;">
            <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#F87171;">LEVEL 3</div>
            <div style="font-size:${Math.round(18 * s)}px;font-weight:900;margin-top:2px;">Hard</div>
            <div style="font-size:${Math.round(13 * s)}px;color:#94A3B8;margin-top:4px;">8 Exam-Trap Qs</div>
          </div>
        </div>
      </div>

      <div class="card card-glow-emerald">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="tag" style="background:rgba(56,189,248,0.18);color:#38BDF8;">Q4 · Dimensional Analysis</span>
          <span class="tag" style="background:rgba(16,185,129,0.22);color:#34D399;">✓ Checked</span>
        </div>
        <div class="h3" style="font-size:${Math.round(17 * s)}px;">
          If Planck's constant <i>h</i>, speed <i>c</i> &amp; gravitational constant <i>G</i> are base units, the dimensions of mass <i>M</i> are:
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:${Math.round(10 * s)}px;margin-top:12px;">
          <div style="background:rgba(16,185,129,0.22);border:1.5px solid #10B981;padding:${Math.round(11 * s)}px;border-radius:10px;font-weight:800;color:#A7F3D0;">(A) [h¹/² c¹/² G⁻¹/²] ✓</div>
          <div style="background:#0F172A;border:1px solid #334155;padding:${Math.round(11 * s)}px;border-radius:10px;color:#CBD5E1;">(B) [h⁻¹/² c³/² G¹/²]</div>
        </div>
        <div style="margin-top:12px;padding:${Math.round(12 * s)}px;border-radius:10px;background:rgba(15,23,42,0.9);border-left:3px solid #10B981;font-size:${Math.round(14 * s)}px;color:#CBD5E1;">
          <b style="color:#34D399;">NCERT Explanation:</b> Balancing exponents of M, L, T gives a = 1/2, b = 1/2, c = -1/2 (Planck Mass).
        </div>
      </div>

      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="h3">Ch. 02 • Motion in a Straight Line</div>
          <div class="muted">7 Subtopics • Easy (10) · Medium (10) · Hard (8)</div>
        </div>
        <span class="tag" style="background:rgba(99,102,241,0.25);color:#A5B4FC;">Practice →</span>
      </div>

      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="h3">Ch. 03 • Motion in a Plane</div>
          <div class="muted">7 Subtopics • Vectors, Projectile &amp; Circular Motion</div>
        </div>
        <span class="tag" style="background:rgba(99,102,241,0.25);color:#A5B4FC;">Practice →</span>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:${Math.round(10 * s)}px;">
        <div style="padding:${Math.round(13 * s)}px;border-radius:12px;border:1.5px solid #475569;text-align:center;font-weight:800;color:#CBD5E1;">↺ Reset Sheet</div>
        <div style="padding:${Math.round(13 * s)}px;border-radius:12px;background:#10B981;text-align:center;font-weight:900;color:#080C18;">Unlock Level 3 Hard →</div>
      </div>
    `,
  });
}

function screen03PyqNavigation(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  const chips = [1, 2, 3, 4, '...', 176, 177, 178, 179, 180];
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Full <span class="hl-cyan">1–N Question Jumper</span> for PYQs',
    subtitle: 'View all questions at once & jump straight to the last question in 1 tap.',
    appBadge: 'Q 178 of 180 ▾',
    showBottomNav: false,
    bodyHtml: `
      <div class="card" style="padding:${Math.round(12 * s)}px ${Math.round(14 * s)}px;border-color:rgba(129,140,248,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="lbl" style="color:#A5B4FC;">ALL 180 QUESTIONS • 1-TAP JUMP</span>
          <span class="tag" style="background:linear-gradient(135deg,#6366F1,#8B5CF6);color:#FFF;">Last Q 180 ⇥</span>
        </div>
        <div style="display:flex;gap:${Math.round(7 * s)}px;align-items:center;flex-wrap:wrap;">
          ${chips
            .map((n) => {
              if (n === '...') return `<span style="color:#64748B;font-weight:800;padding:0 4px;">•••</span>`;
              const isCurr = n === 178;
              const isAns = [1, 2, 176, 177].includes(n);
              return `<div style="min-width:${Math.round(42 * s)}px;height:${Math.round(38 * s)}px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(15 * s)}px;${
                isCurr
                  ? 'background:#6366F1;color:#FFF;box-shadow:0 0 0 2px #A5B4FC;'
                  : isAns
                  ? 'background:rgba(16,185,129,0.22);color:#34D399;border:1px solid #10B981;'
                  : 'background:#0F172A;color:#CBD5E1;border:1px solid #334155;'
              }">${n}</div>`;
            })
            .join('')}
        </div>
      </div>

      <div class="card" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span class="tag" style="background:rgba(245,158,11,0.18);color:#FBBF24;">NEET 2023 PYQ • Biology</span>
            <span class="lbl">+4 / -1 MARKING</span>
          </div>
          <div class="h3" style="font-size:${Math.round(20 * s)}px;line-height:1.42;">
            Q178. Which micronutrient is required specifically for the photolysis (splitting) of water during light reactions in plants?
          </div>
          <div style="display:flex;flex-direction:column;gap:${Math.round(11 * s)}px;margin-top:${Math.round(18 * s)}px;">
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;background:#0F172A;border:1.2px solid #334155;font-size:${Math.round(16 * s)}px;color:#CBD5E1;">(A) Copper (Cu)</div>
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;background:rgba(99,102,241,0.22);border:2px solid #818CF8;font-size:${Math.round(16 * s)}px;font-weight:800;color:#FFFFFF;">(B) Manganese (Mn) ● Selected</div>
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;background:#0F172A;border:1.2px solid #334155;font-size:${Math.round(16 * s)}px;color:#CBD5E1;">(C) Molybdenum (Mo)</div>
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;background:#0F172A;border:1.2px solid #334155;font-size:${Math.round(16 * s)}px;color:#CBD5E1;">(D) Magnesium (Mg)</div>
          </div>

          <div style="margin-top:${Math.round(18 * s)}px;padding:${Math.round(14 * s)}px;border-radius:14px;background:#0B1324;border:1px solid #263449;">
            <div class="lbl" style="color:#A5B4FC;margin-bottom:10px;">INSTANT SECTION JUMP (Q1 – Q180)</div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:${Math.round(8 * s)}px;font-size:${Math.round(14 * s)}px;font-weight:700;">
              <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;border:1px solid #334155;color:#FBBF24;">Physics · Q1 – Q45</div>
              <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;border:1px solid #334155;color:#38BDF8;">Chemistry · Q46 – Q90</div>
              <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;border:1px solid #334155;color:#34D399;">Botany · Q91 – Q135</div>
              <div style="background:rgba(99,102,241,0.2);padding:${Math.round(10 * s)}px;border-radius:10px;border:1px solid #818CF8;color:#E0E7FF;">Zoology · Q136 – Q180 ●</div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;margin-top:${Math.round(14 * s)}px;">
          <div style="background:#0F172A;border:1px solid #263449;border-radius:12px;padding:${Math.round(12 * s)}px;display:flex;justify-content:space-between;align-items:center;">
            <span class="muted" style="font-size:${Math.round(14 * s)}px;">Answered: <b style="color:#34D399;">142</b> · Marked: <b style="color:#FBBF24;">3</b> · Left: <b>35</b></span>
            <span class="tag" style="background:rgba(56,189,248,0.16);color:#38BDF8;">01:48:22 Left</span>
          </div>
          <div style="display:grid;grid-template-columns:1.1fr 1fr 1.4fr;gap:${Math.round(10 * s)}px;">
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;border:1.5px solid #475569;text-align:center;font-weight:800;color:#E2E8F0;">⊞ All 180</div>
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;border:1.5px solid #F59E0B;text-align:center;font-weight:800;color:#FBBF24;">⚑ Review</div>
            <div style="padding:${Math.round(14 * s)}px;border-radius:12px;background:#10B981;text-align:center;font-weight:900;color:#080C18;">Save &amp; Next →</div>
          </div>
        </div>
      </div>
    `,
  });
}

function screen04DoubtSolver(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Snap Any Doubt. <span class="hl-cyan">Instant AI Solution.</span>',
    subtitle: 'Upload a textbook photo or type your question for NCERT step-by-step clarity.',
    appBadge: '24/7 AI TUTOR',
    activeTab: 3,
    bodyHtml: `
      <div class="card" style="background:rgba(56,189,248,0.12);border-color:rgba(56,189,248,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="tag" style="background:rgba(56,189,248,0.22);color:#38BDF8;">📷 SCANNED QUESTION (1280px OCR)</span>
          <span class="lbl">ORGANIC CHEM</span>
        </div>
        <div style="background:#F8FAFC;color:#0F172A;padding:${Math.round(14 * s)}px;border-radius:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:${Math.round(16 * s)}px;font-weight:700;line-height:1.45;">
          Identify the major product of:<br/>
          CH₃–C(CH₃)=CH₂ + HBr → ?
        </div>
      </div>

      <div class="card card-glow-emerald" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="${logoBase64}" style="width:${Math.round(30 * s)}px;height:${Math.round(30 * s)}px;border-radius:8px;"/>
              <span style="font-weight:900;color:#34D399;font-size:${Math.round(16 * s)}px;">STEP-BY-STEP MECHANISM</span>
            </div>
            <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">NCERT Class 11</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:${Math.round(12 * s)}px;font-size:${Math.round(15 * s)}px;line-height:1.5;color:#E2E8F0;">
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;border:1px solid #263449;">
              <b style="color:#38BDF8;">1. Electrophilic Attack (H⁺):</b> Alkene protonates to form the more stable <b>3° carbocation</b> (CH₃)₃C⁺ instead of a 1° carbocation.
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;border:1px solid #263449;">
              <b style="color:#A5B4FC;">2. Nucleophilic Attack (Br⁻):</b> Bromide ion attacks the tertiary carbocation center per Markovnikov's rule.
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;border:1px solid #263449;">
              <b style="color:#FBBF24;">3. Stability Order:</b> Tertiary (3°) &gt; Secondary (2°) &gt; Primary (1°).
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;border:1px dashed rgba(129,140,248,0.45);">
              <b style="color:#34D399;">NCERT Key Note:</b> Only peroxides (HBr + R₂O₂) reverse orientation via free-radical Anti-Markovnikov addition.
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;border:1px solid rgba(56,189,248,0.35);">
              <b style="color:#A5B4FC;">Exam Trap Warning:</b> Always check for hydride or methyl shift rearrangements before adding Br⁻ to secondary carbocations.
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:${Math.round(13 * s)}px;color:#94A3B8;padding:${Math.round(4 * s)}px 0;">
          <span>📖 NCERT Ch. 13: Hydrocarbons</span>
          <span style="color:#34D399;font-weight:800;">● Verified Solution</span>
        </div>

        <div style="background:rgba(16,185,129,0.22);border:1.5px solid #10B981;border-radius:14px;padding:${Math.round(14 * s)}px;text-align:center;font-weight:900;font-size:${Math.round(18 * s)}px;color:#A7F3D0;">
          ✓ Major Product: 2-Bromo-2-methylpropane
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:${Math.round(12 * s)}px;">
        <div class="cta-btn">📷 Scan Camera</div>
        <div style="padding:${Math.round(16 * s)}px;border-radius:14px;background:#1E293B;border:1.5px solid #334155;text-align:center;font-weight:800;font-size:${Math.round(17 * s)}px;">🖼 Gallery Upload</div>
      </div>
    `,
  });
}

function screen05NcertOneLiners(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: '80 NCERT Chapters &amp; <span class="hl-amber">One-Liners</span>',
    subtitle: 'Exact NCERT textbook lines, formula traps & diagram highlights.',
    appBadge: 'NCERT LIBRARY',
    activeTab: 0,
    bodyHtml: `
      <div style="display:flex;gap:${Math.round(10 * s)}px;">
        <span class="tag" style="background:#10B981;color:#080C18;">All (1,119)</span>
        <span class="tag" style="background:#1E293B;color:#FBBF24;border:1px solid #334155;">⚡ Physics</span>
        <span class="tag" style="background:#1E293B;color:#38BDF8;border:1px solid #334155;">🧪 Chemistry</span>
        <span class="tag" style="background:#1E293B;color:#34D399;border:1px solid #334155;">🧬 Biology</span>
      </div>

      <div class="card card-glow-emerald">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">Formula &amp; Law • Ecology</span>
          <span class="lbl">CLASS 12 BIO</span>
        </div>
        <div class="h3" style="margin-top:10px;">
          Verhulst-Pearl Logistic Growth is given by: dN/dt = rN[(K − N) / K]
        </div>
        <div style="margin-top:10px;padding:${Math.round(10 * s)}px;border-radius:10px;background:rgba(245,158,11,0.14);border-left:3px solid #F59E0B;font-size:${Math.round(14 * s)}px;color:#FDE68A;">
          <b>NTA Exam Trap:</b> Students often swap (K − N) into (N − K) in assertion-reason MCQs.
        </div>
        <div class="muted" style="margin-top:8px;font-size:${Math.round(13 * s)}px;">📖 NCERT Class 12 Biology — Organisms and Populations</div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag" style="background:rgba(56,189,248,0.18);color:#38BDF8;">NCERT Line • Plant Physiology</span>
          <span class="lbl">CLASS 11 BIO</span>
        </div>
        <div class="h3" style="margin-top:10px;">
          Chlorophyll <i>a</i> is the chief pigment associated with the reaction centre of Photosystems I &amp; II.
        </div>
        <div style="margin-top:10px;padding:${Math.round(10 * s)}px;border-radius:10px;background:rgba(245,158,11,0.14);border-left:3px solid #F59E0B;font-size:${Math.round(14 * s)}px;color:#FDE68A;">
          <b>NTA Exam Trap:</b> Chlorophyll b, xanthophylls &amp; carotenoids act as accessory antenna pigments.
        </div>
        <div class="muted" style="margin-top:8px;font-size:${Math.round(13 * s)}px;">📖 NCERT Class 11 Biology — Photosynthesis in Higher Plants</div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag" style="background:rgba(245,158,11,0.18);color:#FBBF24;">Diagram &amp; Graph • Mechanics</span>
          <span class="lbl">CLASS 11 PHY</span>
        </div>
        <div class="h3" style="margin-top:10px;">
          Area under a Force–Displacement graph equals Work Done; slope of Momentum–Time equals Net Force.
        </div>
        <div style="margin-top:10px;padding:${Math.round(10 * s)}px;border-radius:10px;background:rgba(245,158,11,0.14);border-left:3px solid #F59E0B;font-size:${Math.round(14 * s)}px;color:#FDE68A;">
          <b>NTA Exam Trap:</b> Area under Force–Time gives Impulse (change in momentum), not Work Done.
        </div>
        <div class="muted" style="margin-top:8px;font-size:${Math.round(13 * s)}px;">📖 NCERT Class 11 Physics — Work, Energy and Power</div>
      </div>

      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="h3">80 Chapters Covered • Class 11 &amp; 12</div>
          <div class="muted">Physics (282) · Chemistry (318) · Biology (519) One-Liners</div>
        </div>
        <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">Browse All →</span>
      </div>
    `,
  });
}

function screen06AnalyticsMistakes(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Weakness Analytics &amp; <span class="hl-cyan">Negative Repair</span>',
    subtitle: 'Spot negative-marking chapters fast & repair mistakes with 1-click drills.',
    appBadge: 'ANALYTICS',
    activeTab: 2,
    bodyHtml: `
      <div class="card card-glow-indigo" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="lbl" style="color:#A5B4FC;">MOCK TEST ACCURACY TREND</div>
          <div style="font-size:${Math.round(38 * s)}px;font-weight:900;color:#F8FAFC;margin-top:4px;">84.2% <span style="font-size:${Math.round(17 * s)}px;color:#34D399;">+6.4% this week</span></div>
          <div class="muted">Based on your recent completed mocks &amp; DPPs</div>
        </div>
        <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">Improving</span>
      </div>

      <div class="card">
        <div class="lbl" style="margin-bottom:12px;">SUBJECT MASTERY BREAKDOWN</div>
        ${[
          { name: 'Biology (Botany + Zoology)', pct: 88, color: '#10B981' },
          { name: 'Chemistry (Organic + Inorganic + Physical)', pct: 81, color: '#38BDF8' },
          { name: 'Physics (Mechanics + Electrodynamics)', pct: 74, color: '#F59E0B' },
        ]
          .map(
            (sub) => `
          <div style="margin-bottom:${Math.round(14 * s)}px;">
            <div style="display:flex;justify-content:space-between;font-size:${Math.round(15 * s)}px;font-weight:700;margin-bottom:6px;">
              <span>${sub.name}</span><span style="color:${sub.color};">${sub.pct}%</span>
            </div>
            <div style="height:${Math.round(10 * s)}px;background:#0F172A;border-radius:999px;overflow:hidden;">
              <div style="width:${sub.pct}%;height:100%;background:${sub.color};border-radius:999px;"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <div class="card" style="border-color:rgba(239,68,68,0.45);">
        <div class="lbl" style="color:#F87171;margin-bottom:10px;">HIGH NEGATIVE-MARKING CHAPTERS</div>
        <div style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;">
          <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
            <div><div class="h3" style="font-size:${Math.round(16 * s)}px;">Rotational Motion</div><div class="muted">7 wrong answers • Concept trap</div></div>
            <span class="tag" style="background:rgba(239,68,68,0.2);color:#FCA5A5;">-7 Marks</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
            <div><div class="h3" style="font-size:${Math.round(16 * s)}px;">Ionic Equilibrium</div><div class="muted">5 wrong answers • Formula sign</div></div>
            <span class="tag" style="background:rgba(239,68,68,0.2);color:#FCA5A5;">-5 Marks</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
            <div><div class="h3" style="font-size:${Math.round(16 * s)}px;">Electrostatics</div><div class="muted">4 wrong answers • Gauss surface symmetry</div></div>
            <span class="tag" style="background:rgba(239,68,68,0.2);color:#FCA5A5;">-4 Marks</span>
          </div>
        </div>
      </div>

      <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="lbl">RECOMMENDED TARGET DRILL</div>
          <div class="h3" style="margin-top:4px;">16 Unresolved Negative-Mark Qs Ready</div>
        </div>
        <span class="tag" style="background:rgba(56,189,248,0.18);color:#38BDF8;">Est. 18 mins</span>
      </div>

      <div class="cta-btn">⚡ Launch Mistake Notebook Repair Drill</div>
    `,
  });
}

function screen07OmrScanner(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  const rows = [
    { q: '01', pick: 1, ans: 1, ok: true },
    { q: '02', pick: 2, ans: 2, ok: true },
    { q: '03', pick: 0, ans: 3, ok: false },
    { q: '04', pick: 3, ans: 3, ok: true },
    { q: '05', pick: 1, ans: 1, ok: true },
  ];
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Scan <span class="hl-amber">OMR Sheets</span> in Seconds',
    subtitle: 'Evaluate offline coaching mock OMR sheets cleanly via Android Camera.',
    appBadge: 'OMR SCANNER',
    activeTab: 2,
    bodyHtml: `
      <div class="card" style="background:#0B1324;border:1.5px dashed #38BDF8;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="tag" style="background:rgba(56,189,248,0.2);color:#38BDF8;">OMR BUBBLE ALIGNMENT LOCKED</span>
          <span class="lbl">Q1 – Q180</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;background:#F8FAFC;color:#0F172A;padding:${Math.round(14 * s)}px;border-radius:14px;">
          ${rows
            .map(
              (r) => `
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <b style="width:${Math.round(38 * s)}px;font-size:${Math.round(15 * s)}px;">Q${r.q}</b>
              <div style="display:flex;gap:${Math.round(14 * s)}px;">
                ${['A', 'B', 'C', 'D']
                  .map((opt, idx) => {
                    const isFilled = idx === r.pick;
                    const ring = isFilled ? (r.ok ? '#10B981' : '#EF4444') : '#CBD5E1';
                    const bg = isFilled ? (r.ok ? '#10B981' : '#EF4444') : '#FFFFFF';
                    const fg = isFilled ? '#FFFFFF' : '#475569';
                    return `<div style="width:${Math.round(32 * s)}px;height:${Math.round(32 * s)}px;border-radius:50%;border:2px solid ${ring};background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${Math.round(14 * s)}px;">${opt}</div>`;
                  })
                  .join('')}
              </div>
              <span style="font-weight:800;font-size:${Math.round(14 * s)}px;color:${r.ok ? '#059669' : '#DC2626'};">${
                r.ok ? '+4 ✓' : '-1 (Ans D)'
              }</span>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(12 * s)}px;">
        <div class="card card-glow-emerald" style="text-align:center;">
          <div style="font-size:${Math.round(30 * s)}px;font-weight:900;color:#34D399;">148</div>
          <div class="lbl">Correct (+4)</div>
        </div>
        <div class="card" style="text-align:center;border-color:rgba(239,68,68,0.45);">
          <div style="font-size:${Math.round(30 * s)}px;font-weight:900;color:#F87171;">18</div>
          <div class="lbl">Wrong (-1)</div>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:${Math.round(30 * s)}px;font-weight:900;color:#94A3B8;">14</div>
          <div class="lbl">Skipped (0)</div>
        </div>
      </div>

      <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;text-align:center;">
        <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
          <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#FBBF24;">Physics</div>
          <div style="font-size:${Math.round(19 * s)}px;font-weight:900;">142 / 180</div>
        </div>
        <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
          <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#38BDF8;">Chemistry</div>
          <div style="font-size:${Math.round(19 * s)}px;font-weight:900;">148 / 180</div>
        </div>
        <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
          <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#34D399;">Biology</div>
          <div style="font-size:${Math.round(19 * s)}px;font-weight:900;">284 / 360</div>
        </div>
      </div>

      <div class="card card-glow-indigo" style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div class="lbl" style="color:#A5B4FC;">NET COMPUTED SCORE</div>
          <div style="font-size:${Math.round(34 * s)}px;font-weight:900;color:#FFF;">574 <span style="font-size:${Math.round(18 * s)}px;color:#94A3B8;">/ 720</span></div>
        </div>
        <span class="tag" style="background:#10B981;color:#080C18;">Save to Analytics</span>
      </div>
    `,
  });
}

function screen08BattlegroundRevision(w, h, isTablet) {
  const s = w >= 1500 ? 1.32 : isTablet ? 1.06 : 1;
  return renderAndroidShell({
    w,
    h,
    isTablet,
    headlineHtml: 'Smart <span class="hl-cyan">Revision &amp; 1v1</span> Battleground',
    subtitle: 'Active-recall flashcards + live NEET peer duels to stay exam sharp.',
    appBadge: 'REVISION + DUEL',
    activeTab: 4,
    bodyHtml: `
      <div class="card card-glow-emerald" style="text-align:center;padding:${Math.round(24 * s)}px ${Math.round(18 * s)}px;">
        <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">SPACED REPETITION • DUE NOW</span>
        <div class="h2" style="margin-top:12px;">Krebs Cycle (TCA): Substrate-Level Phosphorylation</div>
        <div class="muted" style="margin-top:8px;color:#E2E8F0;font-size:${Math.round(16 * s)}px;">
          Conversion of Succinyl-CoA to Succinic Acid generates 1 GTP (1 ATP equivalent) per cycle.
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;margin-top:16px;">
          <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(239,68,68,0.2);color:#FCA5A5;font-weight:800;">Again • 1m</div>
          <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(56,189,248,0.2);color:#7DD3FC;font-weight:800;">Good • 1d</div>
          <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(16,185,129,0.22);color:#34D399;font-weight:800;">Easy • 4d</div>
        </div>
      </div>

      <div class="card card-glow-indigo">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="tag" style="background:rgba(129,140,248,0.25);color:#C7D2FE;">⚔️ 1v1 NEET BATTLEGROUND</span>
          <span class="lbl">10 MIN SPRINT</span>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;background:#0F172A;padding:${Math.round(16 * s)}px;border-radius:14px;">
          <div style="text-align:center;">
            <div style="font-weight:900;font-size:${Math.round(18 * s)}px;color:#34D399;">You</div>
            <div class="muted">Physics • 8/10</div>
          </div>
          <div style="font-size:${Math.round(24 * s)}px;font-weight:900;color:#FBBF24;">VS</div>
          <div style="text-align:center;">
            <div style="font-weight:900;font-size:${Math.round(18 * s)}px;color:#38BDF8;">Peer Challenger</div>
            <div class="muted">Physics • 7/10</div>
          </div>
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="lbl">STUDY GROUP CONSISTENCY</span>
          <span class="tag" style="background:rgba(16,185,129,0.18);color:#34D399;">Active Cohort</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
          <div><div class="h3" style="font-size:${Math.round(16 * s)}px;">Daily Flashcard Queue</div><div class="muted">12 of 15 due NCERT cards reviewed today</div></div>
          <span class="tag" style="background:rgba(56,189,248,0.18);color:#38BDF8;">80%</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
          <div><div class="h3" style="font-size:${Math.round(16 * s)}px;">Recent Battleground Accuracy</div><div class="muted">Biology &amp; Organic Chem • Avg 85% speed</div></div>
          <span class="tag" style="background:rgba(245,158,11,0.18);color:#FBBF24;">+120 XP</span>
        </div>
      </div>

      <div class="cta-btn">⚔️ Challenge a Friend via Room Code / WhatsApp</div>
    `,
  });
}

function renderFeatureGraphic() {
  return `<!DOCTYPE html><html><head>
  <meta charset="utf-8"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1024px;
      height: 500px;
      overflow: hidden;
      font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background:
        radial-gradient(circle at 18% 20%, rgba(99, 102, 241, 0.34) 0%, transparent 50%),
        radial-gradient(circle at 86% 80%, rgba(16, 185, 129, 0.25) 0%, transparent 48%),
        #080C18;
      color: #F8FAFC;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 36px 52px;
      position: relative;
    }
    .left {
      max-width: 560px;
      z-index: 10;
    }
    .logo-row {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 18px;
    }
    .logo-row img {
      width: 66px;
      height: 66px;
      border-radius: 16px;
      box-shadow: 0 12px 30px rgba(56, 189, 248, 0.3);
    }
    .logo-row .name {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 0.4px;
    }
    .title {
      font-size: 46px;
      font-weight: 900;
      line-height: 1.08;
      letter-spacing: -1px;
    }
    .grad {
      background: linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #34D399 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .sub {
      margin-top: 14px;
      font-size: 19px;
      color: #CBD5E1;
      line-height: 1.4;
    }
    .pills {
      margin-top: 18px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .pill {
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(129, 140, 248, 0.45);
      font-size: 14px;
      font-weight: 800;
      color: #E2E8F0;
    }
    .mini-android {
      width: 310px;
      height: 440px;
      margin-top: 38px;
      border-radius: 36px;
      background: linear-gradient(145deg, #334155, #0F172A);
      padding: 8px;
      transform: rotate(-4deg);
      box-shadow: 0 28px 60px rgba(0, 0, 0, 0.85), 0 0 40px rgba(56, 189, 248, 0.25);
    }
    .mini-screen {
      width: 100%;
      height: 100%;
      background: #080C18;
      border-radius: 29px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 11px;
      position: relative;
    }
    .mini-punch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #020617;
      border: 1px solid #334155;
      margin: 0 auto 4px;
    }
  </style></head>
  <body>
    <div class="left">
      <div class="logo-row">
        <img src="${logoBase64}" alt="AI NEET Coach"/>
        <div class="name">AI NEET COACH</div>
      </div>
      <div class="title">Your Personal <span class="grad">AI NEET Tutor</span> for Android</div>
      <div class="sub">80 NCERT Chapters · 3-Level Chapterwise DPP · 5-Year PYQ Mocks · Instant Camera Doubt Solver</div>
      <div class="pills">
        <span class="pill">⚡ Easy / Medium / Hard DPP</span>
        <span class="pill">📖 1,119 NCERT One-Liners</span>
        <span class="pill">📷 Camera AI &amp; OMR Scan</span>
      </div>
    </div>

    <div class="mini-android">
      <div class="mini-screen">
        <div class="mini-punch"></div>
        <div style="display:flex;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid #1E293B;">
          <img src="${logoBase64}" style="width:24px;height:24px;border-radius:6px;"/>
          <span style="font-weight:800;font-size:14px;">AI NEET Coach</span>
        </div>
        <div style="background:#111A2E;border:1px solid #263449;border-radius:12px;padding:12px;">
          <div style="font-size:11px;font-weight:800;color:#FBBF24;">CHAPTERWISE 3-LEVEL DPP</div>
          <div style="font-size:15px;font-weight:800;margin-top:4px;">Units and Measurement</div>
          <div style="display:flex;gap:6px;margin-top:8px;font-size:11px;font-weight:800;">
            <span style="background:rgba(16,185,129,0.2);color:#34D399;padding:4px 8px;border-radius:6px;">L1 Easy</span>
            <span style="background:rgba(245,158,11,0.2);color:#FBBF24;padding:4px 8px;border-radius:6px;">L2 Med</span>
            <span style="background:rgba(239,68,68,0.2);color:#F87171;padding:4px 8px;border-radius:6px;">L3 Hard</span>
          </div>
        </div>
        <div style="background:linear-gradient(135deg,rgba(99,102,241,0.25),#0F172A);border:1px solid rgba(129,140,248,0.5);border-radius:12px;padding:12px;">
          <div style="font-size:11px;font-weight:800;color:#A5B4FC;">2019–2023 PYQ TEST JUMPER</div>
          <div style="font-size:14px;font-weight:700;margin-top:4px;">Q1 – Q180 Instant Navigation</div>
        </div>
        <div style="background:#111A2E;border:1px solid rgba(16,185,129,0.45);border-radius:12px;padding:12px;">
          <div style="font-size:11px;font-weight:800;color:#34D399;">24/7 CAMERA DOUBT SOLVER</div>
          <div style="font-size:13px;color:#CBD5E1;margin-top:4px;">Step-by-step NCERT solutions</div>
        </div>
      </div>
    </div>
  </body></html>`;
}

async function buildAllAssets() {
  console.log('Launching Chromium/Chrome for Play Store asset generation...');
  const browser = await launchBrowser();
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();

  // 1. Exact 512x512 App Icon (clean square from public/logo.png)
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(
    `<html><body style="margin:0;background:#080C18;display:flex;align-items:center;justify-content:center;width:512px;height:512px;"><img src="${logoBase64}" style="width:512px;height:512px;object-fit:cover;"/></body></html>`
  );
  await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'logo', 'ic_launcher_512.png'), type: 'png' });

  // 2. Exact 1024x500 Feature Graphic
  await page.setViewportSize({ width: 1024, height: 500 });
  await page.setContent(renderFeatureGraphic());
  await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'feature_graphic', 'feature_graphic.png'), type: 'png' });

  const screens = [
    { id: '01_home_dashboard', render: screen01HomeDashboard },
    { id: '02_chapterwise_dpp', render: screen02ChapterwiseDpp },
    { id: '03_pyq_full_navigation', render: screen03PyqNavigation },
    { id: '04_camera_doubt_solver', render: screen04DoubtSolver },
    { id: '05_ncert_oneliners', render: screen05NcertOneLiners },
    { id: '06_analytics_mistakes', render: screen06AnalyticsMistakes },
    { id: '07_omr_scanner', render: screen07OmrScanner },
    { id: '08_battleground_revision', render: screen08BattlegroundRevision },
  ];

  // 3. Phone Screenshots (1080x1920)
  await page.setViewportSize({ width: 1080, height: 1920 });
  for (const s of screens) {
    await page.setContent(s.render(1080, 1920, false));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'phone_screenshots', `${s.id}.png`), type: 'png' });
  }

  // 4. 7-inch Android Tablet Screenshots (1200x1920)
  await page.setViewportSize({ width: 1200, height: 1920 });
  for (const s of screens) {
    await page.setContent(s.render(1200, 1920, true));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'tablet_7inch_screenshots', `${s.id}.png`), type: 'png' });
  }

  // 5. 10-inch Android Tablet Screenshots (1600x2560)
  await page.setViewportSize({ width: 1600, height: 2560 });
  for (const s of screens) {
    await page.setContent(s.render(1600, 2560, true));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'tablet_10inch_screenshots', `${s.id}.png`), type: 'png' });
  }

  await browser.close();
  console.log(`Generated Play Store assets cleanly in ${DOWNLOADS_DIR}`);
}

buildAllAssets().catch((err) => {
  console.error('Asset generation failed:', err);
  process.exit(1);
});
