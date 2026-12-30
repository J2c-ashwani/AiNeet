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

const logoBase64 = `data:image/png;base64,${fs.readFileSync(PUBLIC_LOGO_PATH).toString('base64')}`;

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

function getSharedHead(w, h, { theme = 'indigo', isTablet = false } = {}) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  const themes = {
    indigo: `
      radial-gradient(circle at 18% 12%, rgba(99, 102, 241, 0.42) 0%, transparent 48%),
      radial-gradient(circle at 86% 26%, rgba(56, 189, 248, 0.28) 0%, transparent 45%),
      radial-gradient(circle at 50% 96%, rgba(16, 185, 129, 0.24) 0%, transparent 48%),
      #070B16`,
    emerald: `
      radial-gradient(circle at 82% 14%, rgba(16, 185, 129, 0.36) 0%, transparent 48%),
      radial-gradient(circle at 15% 45%, rgba(56, 189, 248, 0.26) 0%, transparent 46%),
      radial-gradient(circle at 55% 95%, rgba(99, 102, 241, 0.24) 0%, transparent 46%),
      #061018`,
    cyan: `
      radial-gradient(circle at 20% 18%, rgba(56, 189, 248, 0.38) 0%, transparent 48%),
      radial-gradient(circle at 88% 35%, rgba(139, 92, 246, 0.30) 0%, transparent 46%),
      radial-gradient(circle at 45% 94%, rgba(16, 185, 129, 0.22) 0%, transparent 45%),
      #070D19`,
    amber: `
      radial-gradient(circle at 78% 12%, rgba(245, 158, 11, 0.30) 0%, transparent 46%),
      radial-gradient(circle at 18% 30%, rgba(16, 185, 129, 0.26) 0%, transparent 46%),
      radial-gradient(circle at 50% 95%, rgba(59, 130, 246, 0.24) 0%, transparent 48%),
      #0A0D16`,
    rose: `
      radial-gradient(circle at 82% 16%, rgba(244, 63, 94, 0.28) 0%, transparent 46%),
      radial-gradient(circle at 18% 28%, rgba(99, 102, 241, 0.32) 0%, transparent 48%),
      radial-gradient(circle at 55% 96%, rgba(16, 185, 129, 0.25) 0%, transparent 46%),
      #090B17`,
    violet: `
      radial-gradient(circle at 22% 14%, rgba(168, 85, 247, 0.36) 0%, transparent 48%),
      radial-gradient(circle at 82% 32%, rgba(245, 158, 11, 0.24) 0%, transparent 46%),
      radial-gradient(circle at 50% 94%, rgba(56, 189, 248, 0.24) 0%, transparent 46%),
      #090919`,
  };
  return `<meta charset="utf-8"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: ${w}px;
      height: ${h}px;
      overflow: hidden;
      font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #070B16;
      color: #F8FAFC;
      -webkit-font-smoothing: antialiased;
    }
    .canvas {
      position: relative;
      width: ${w}px;
      height: ${h}px;
      padding: ${Math.round(52 * s)}px ${Math.round(48 * s)}px 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      background: ${themes[theme] || themes.indigo};
      overflow: hidden;
    }
    .dots {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(226, 232, 240, 0.11) 1.2px, transparent 1.2px);
      background-size: ${Math.round(32 * s)}px ${Math.round(32 * s)}px;
      mask-image: linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.12) 65%, transparent 100%);
      pointer-events: none;
    }
    .brand-bar {
      position: relative;
      z-index: 30;
      display: inline-flex;
      align-items: center;
      gap: ${Math.round(12 * s)}px;
      padding: ${Math.round(8 * s)}px ${Math.round(20 * s)}px ${Math.round(8 * s)}px ${Math.round(10 * s)}px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.88);
      border: 1.5px solid rgba(148, 163, 184, 0.28);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
    }
    .brand-bar img {
      width: ${Math.round(38 * s)}px;
      height: ${Math.round(38 * s)}px;
      border-radius: ${Math.round(10 * s)}px;
    }
    .brand-bar span {
      font-size: ${Math.round(19 * s)}px;
      font-weight: 800;
      letter-spacing: 0.7px;
      color: #F8FAFC;
    }
    .hero {
      position: relative;
      z-index: 30;
      text-align: center;
      margin-top: ${Math.round(22 * s)}px;
      max-width: ${Math.round(960 * s)}px;
    }
    .kicker {
      display: inline-block;
      padding: ${Math.round(6 * s)}px ${Math.round(16 * s)}px;
      border-radius: 999px;
      font-size: ${Math.round(15 * s)}px;
      font-weight: 800;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #E2E8F0;
      margin-bottom: ${Math.round(14 * s)}px;
    }
    .h1 {
      font-size: ${Math.round(70 * s)}px;
      font-weight: 900;
      line-height: 1.04;
      letter-spacing: -1.8px;
      color: #FFFFFF;
    }
    .sub {
      margin-top: ${Math.round(14 * s)}px;
      font-size: ${Math.round(25 * s)}px;
      font-weight: 500;
      line-height: 1.32;
      color: #CBD5E1;
    }
    .g-cyan {
      background: linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #34D399 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .g-emerald {
      background: linear-gradient(135deg, #34D399 0%, #38BDF8 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .g-amber {
      background: linear-gradient(135deg, #FDE047 0%, #F59E0B 55%, #FB7185 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .g-rose {
      background: linear-gradient(135deg, #FB7185 0%, #F59E0B 55%, #34D399 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }

    /* Stage & Android Frame */
    .stage {
      position: relative;
      z-index: 15;
      flex: 1;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      margin-top: ${Math.round(22 * s)}px;
      padding-bottom: ${Math.round(26 * s)}px;
    }
    .android-frame {
      position: relative;
      width: ${isTablet ? Math.round(860 * s) : Math.round(700 * s)}px;
      height: ${isTablet ? Math.round(1240 * s) : Math.round(1265 * s)}px;
      border-radius: ${isTablet ? Math.round(36 * s) : Math.round(52 * s)}px;
      background: linear-gradient(155deg, #475569 0%, #1E293B 45%, #0F172A 100%);
      padding: ${Math.round(11 * s)}px;
      box-shadow:
        0 ${Math.round(42 * s)}px ${Math.round(95 * s)}px rgba(0, 0, 0, 0.88),
        0 0 ${Math.round(75 * s)}px rgba(99, 102, 241, 0.25),
        inset 0 1px 2px rgba(255, 255, 255, 0.28);
    }
    .btn-vol {
      position: absolute; right: -${Math.round(5 * s)}px; top: ${Math.round(205 * s)}px;
      width: ${Math.round(5 * s)}px; height: ${Math.round(108 * s)}px;
      background: #64748B; border-radius: 0 4px 4px 0;
    }
    .btn-pwr {
      position: absolute; right: -${Math.round(5 * s)}px; top: ${Math.round(345 * s)}px;
      width: ${Math.round(5 * s)}px; height: ${Math.round(62 * s)}px;
      background: #94A3B8; border-radius: 0 4px 4px 0;
    }
    .android-bezel {
      width: 100%; height: 100%;
      border-radius: ${isTablet ? Math.round(28 * s) : Math.round(42 * s)}px;
      background: #040710;
      padding: ${Math.round(6 * s)}px;
      overflow: hidden;
    }
    .android-screen {
      width: 100%; height: 100%;
      border-radius: ${isTablet ? Math.round(24 * s) : Math.round(37 * s)}px;
      background: #080C18;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      border: 1px solid rgba(51, 65, 85, 0.75);
    }
    .statusbar {
      position: relative;
      height: ${Math.round(46 * s)}px;
      padding: 0 ${Math.round(26 * s)}px;
      display: flex; align-items: center; justify-content: space-between;
      font-size: ${Math.round(16 * s)}px; font-weight: 700; color: #E2E8F0;
      background: rgba(15, 23, 42, 0.88); flex-shrink: 0;
    }
    .punch {
      position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
      width: ${Math.round(18 * s)}px; height: ${Math.round(18 * s)}px; border-radius: 50%;
      background: radial-gradient(circle at 38% 35%, #1E293B 0%, #020617 70%, #000 100%);
      border: 1.5px solid #334155;
      box-shadow: inset 0 0 4px rgba(56, 189, 248, 0.45);
    }
    .sb-r { display: flex; align-items: center; gap: ${Math.round(8 * s)}px; font-size: ${Math.round(14 * s)}px; }
    .bat { width: ${Math.round(22 * s)}px; height: ${Math.round(12 * s)}px; border: 1.5px solid #CBD5E1; border-radius: 3px; padding: 1.5px; }
    .bat > div { width: 85%; height: 100%; background: #34D399; border-radius: 1px; }

    .appbar {
      padding: ${Math.round(14 * s)}px ${Math.round(22 * s)}px;
      display: flex; align-items: center; justify-content: space-between;
      background: #0F172A; border-bottom: 1px solid #1E293B; flex-shrink: 0;
    }
    .appbar-brand { display: flex; align-items: center; gap: ${Math.round(11 * s)}px; }
    .appbar-brand img { width: ${Math.round(34 * s)}px; height: ${Math.round(34 * s)}px; border-radius: ${Math.round(9 * s)}px; }
    .appbar-brand span { font-size: ${Math.round(21 * s)}px; font-weight: 800; color: #F8FAFC; }
    .app-pill {
      padding: ${Math.round(6 * s)}px ${Math.round(13 * s)}px; border-radius: 999px;
      font-size: ${Math.round(13 * s)}px; font-weight: 800;
      background: rgba(99, 102, 241, 0.22); color: #A5B4FC; border: 1px solid rgba(129, 140, 248, 0.45);
    }
    .body {
      flex: 1;
      padding: ${Math.round(18 * s)}px ${Math.round(20 * s)}px;
      display: flex; flex-direction: column; justify-content: flex-start; gap: ${Math.round(16 * s)}px;
      overflow: hidden;
    }
    .m3-nav {
      height: ${Math.round(74 * s)}px; background: #0F172A; border-top: 1px solid #1E293B;
      display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; flex-shrink: 0;
    }
    .m3-item { display: flex; flex-direction: column; align-items: center; gap: 4px; color: #94A3B8; font-size: ${Math.round(13 * s)}px; font-weight: 700; }
    .m3-item.on { color: #F8FAFC; }
    .m3-ic { padding: ${Math.round(4 * s)}px ${Math.round(15 * s)}px; border-radius: 999px; font-size: ${Math.round(18 * s)}px; }
    .m3-item.on .m3-ic { background: rgba(99, 102, 241, 0.30); color: #A5B4FC; }
    .gesture { height: ${Math.round(22 * s)}px; background: #0F172A; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .gesture > div { width: ${Math.round(140 * s)}px; height: ${Math.round(5 * s)}px; border-radius: 999px; background: rgba(203, 213, 225, 0.5); }

    /* Popout Floating Callout Cards Breaking Phone Edge (Thumbnail Readability!) */
    .popout {
      position: absolute;
      z-index: 40;
      border-radius: ${Math.round(20 * s)}px;
      background: rgba(15, 23, 42, 0.96);
      border: 1.8px solid rgba(148, 163, 184, 0.35);
      box-shadow: 0 ${Math.round(24 * s)}px ${Math.round(55 * s)}px rgba(0, 0, 0, 0.85);
      padding: ${Math.round(14 * s)}px ${Math.round(18 * s)}px;
      backdrop-filter: blur(18px);
    }

    /* App Card Primitives (Big readable typography for carousel thumbs) */
    .card { background: #111A2E; border: 1.3px solid #263449; border-radius: ${Math.round(18 * s)}px; padding: ${Math.round(16 * s)}px; }
    .lbl { font-size: ${Math.round(13 * s)}px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; color: #94A3B8; }
    .h2 { font-size: ${Math.round(25 * s)}px; font-weight: 900; color: #FFFFFF; line-height: 1.22; }
    .h3 { font-size: ${Math.round(20 * s)}px; font-weight: 800; color: #F8FAFC; line-height: 1.28; }
    .p { font-size: ${Math.round(16 * s)}px; color: #CBD5E1; line-height: 1.42; }
    .tag { display: inline-flex; align-items: center; gap: 6px; padding: ${Math.round(6 * s)}px ${Math.round(12 * s)}px; border-radius: ${Math.round(10 * s)}px; font-size: ${Math.round(13 * s)}px; font-weight: 800; }
    .cta {
      width: 100%; padding: ${Math.round(16 * s)}px; border-radius: ${Math.round(14 * s)}px;
      background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%);
      color: #FFFFFF; font-weight: 900; font-size: ${Math.round(18 * s)}px; text-align: center;
      box-shadow: 0 12px 26px rgba(99, 102, 241, 0.35);
    }
  </style>`;
}

function phoneFrameHtml({
  w,
  isTablet = false,
  appBadge,
  activeTab = 0,
  showNav = true,
  frameStyle = '',
  bodyHtml,
}) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  const tabs = [
    { icon: '⌂', label: 'Home' },
    { icon: '◈', label: 'DPP' },
    { icon: '✎', label: 'Tests' },
    { icon: '✦', label: 'AI Tutor' },
    { icon: '◉', label: 'Profile' },
  ];
  return `
  <div class="android-frame" style="${frameStyle}">
    ${isTablet ? '' : '<div class="btn-vol"></div><div class="btn-pwr"></div>'}
    <div class="android-bezel">
      <div class="android-screen">
        <div class="statusbar">
          <span>9:41</span>
          <div class="punch"></div>
          <div class="sb-r">
            <span>5G</span>
            <svg width="${Math.round(16 * s)}" height="${Math.round(12 * s)}" viewBox="0 0 16 12" fill="#CBD5E1">
              <rect x="0" y="8" width="2.8" height="4" rx="0.8"/>
              <rect x="4.2" y="5.5" width="2.8" height="6.5" rx="0.8"/>
              <rect x="8.4" y="3" width="2.8" height="9" rx="0.8"/>
              <rect x="12.6" y="0" width="2.8" height="12" rx="0.8"/>
            </svg>
            <div style="display:inline-flex;align-items:center;gap:4px;">
              <span>92%</span><div class="bat"><div></div></div>
            </div>
          </div>
        </div>
        <div class="appbar">
          <div class="appbar-brand">
            <img src="${logoBase64}" alt="Logo"/>
            <span>AI NEET Coach</span>
          </div>
          <span class="app-pill">${appBadge}</span>
        </div>
        <div class="body">${bodyHtml}</div>
        ${
          showNav
            ? `<div class="m3-nav">${tabs
                .map(
                  (t, i) =>
                    `<div class="m3-item ${i === activeTab ? 'on' : ''}"><div class="m3-ic">${t.icon}</div><span>${t.label}</span></div>`
                )
                .join('')}</div>`
            : ''
        }
        <div class="gesture"><div></div></div>
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// SLIDE 1: Hero Hook + Dynamic Angled Android Phone + Floating Achievement Popouts
// ---------------------------------------------------------------------------
function slide01Hero(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'indigo', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">FOR NEET 2026 &amp; 2027 ASPIRANTS</div>
      <div class="h1">Study Smarter. <span class="g-cyan">Score Higher.</span></div>
      <div class="sub">Your complete NCERT mentor: 3-level DPP, PYQs &amp; 24/7 AI doubt scan.</div>
    </div>

    <div class="stage">
      <!-- Popout Top Left -->
      <div class="popout" style="left:${Math.round(28 * s)}px;top:${Math.round(10 * s)}px;border-color:#10B981;transform:rotate(-2.5deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#34D399;">✓ DAILY PRACTICE READY</div>
        <div style="font-size:${Math.round(22 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">80 Chapters · 3 Levels</div>
      </div>

      <!-- Popout Top Right -->
      <div class="popout" style="right:${Math.round(26 * s)}px;top:${Math.round(38 * s)}px;border-color:#38BDF8;transform:rotate(2.5deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#38BDF8;">📷 STUCK AT 11 PM?</div>
        <div style="font-size:${Math.round(21 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">Snap Question → Solved</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'DAY 14 STREAK 🔥',
        activeTab: 0,
        frameStyle: `transform: rotate(-1.2deg) translateY(${Math.round(16 * s)}px);`,
        bodyHtml: `
          <div class="card" style="background:linear-gradient(135deg,rgba(99,102,241,0.28),#0F172A);border-color:rgba(129,140,248,0.55);padding:${Math.round(20 * s)}px;">
            <div class="lbl" style="color:#A5B4FC;">TODAY'S AI TARGET</div>
            <div class="h2" style="margin-top:6px;">Master Mechanics &amp; Genetics</div>
            <div class="p" style="margin-top:6px;">25-min Chapterwise DPP + 15 One-Liners queued</div>
            <div style="margin-top:14px;background:#10B981;color:#061018;padding:${Math.round(12 * s)}px;border-radius:12px;text-align:center;font-weight:900;font-size:${Math.round(18 * s)}px;">Start Today's Plan →</div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:${Math.round(12 * s)}px;">
            <div class="card" style="border-color:rgba(16,185,129,0.5);">
              <span class="tag" style="background:rgba(16,185,129,0.2);color:#34D399;">3-LEVEL DPP</span>
              <div class="h3" style="margin-top:10px;">Easy → Hard</div>
              <div class="p" style="margin-top:4px;">Instant NCERT answers</div>
            </div>
            <div class="card" style="border-color:rgba(56,189,248,0.5);">
              <span class="tag" style="background:rgba(56,189,248,0.2);color:#38BDF8;">2019–2023 PYQs</span>
              <div class="h3" style="margin-top:10px;">Full 180-Q Mocks</div>
              <div class="p" style="margin-top:4px;">1-tap Q1–Q180 jump</div>
            </div>
          </div>

          <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;text-align:center;">
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#FBBF24;">3,244</div>
              <div class="lbl">Verified MCQs</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#38BDF8;">1,119</div>
              <div class="lbl">One-Liners</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#34D399;">648</div>
              <div class="lbl">Micro-Topics</div>
            </div>
          </div>

          <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="h3">Offline OMR + Smart Flashcards</div>
              <div class="p">Scan test sheets &amp; revise daily formulas</div>
            </div>
            <span class="tag" style="background:rgba(99,102,241,0.25);color:#C7D2FE;">Included ✓</span>
          </div>

          <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;text-align:center;">
            <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
              <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#FBBF24;">Physics</div>
              <div style="font-size:${Math.round(20 * s)}px;font-weight:900;">28 Ch.</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
              <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#38BDF8;">Chemistry</div>
              <div style="font-size:${Math.round(20 * s)}px;font-weight:900;">22 Ch.</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(10 * s)}px;border-radius:10px;">
              <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#34D399;">Biology</div>
              <div style="font-size:${Math.round(20 * s)}px;font-weight:900;">30 Ch.</div>
            </div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 2: 11 PM Camera Doubt Scan (Cropped Paper Photo Popout + Big Answer)
// ---------------------------------------------------------------------------
function slide02DoubtScan(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'cyan', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">24/7 CAMERA DOUBT SOLVER</div>
      <div class="h1">Snap Any Question. <span class="g-cyan">Solved Instantly.</span></div>
      <div class="sub">Stuck on Physics or Organic Chem? Point your Android camera &amp; learn.</div>
    </div>

    <div class="stage">
      <!-- Floating Realistic Question Crop bridges cleanly into the reserved top app slot -->
      <div class="popout" style="left:${Math.round(32 * s)}px;top:${Math.round(165 * s)}px;width:${Math.round(490 * s)}px;background:#F8FAFC;color:#0F172A;border:3px solid #38BDF8;transform:rotate(-2deg);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="background:#0284C7;color:#FFF;padding:3px 10px;border-radius:6px;font-size:${Math.round(12 * s)}px;font-weight:900;">📷 CROPPED SCAN</span>
          <span style="font-size:${Math.round(12 * s)}px;font-weight:800;color:#475569;">Organic Chemistry</span>
        </div>
        <div style="font-family:ui-monospace,Menlo,monospace;font-size:${Math.round(20 * s)}px;font-weight:800;line-height:1.35;">
          CH₃–C(CH₃)=CH₂ + HBr → ?
        </div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'AI TUTOR',
        activeTab: 3,
        frameStyle: `transform: rotate(1.2deg) translateY(${Math.round(14 * s)}px);`,
        bodyHtml: `
          <div style="height:${Math.round(115 * s)}px;"></div>

          <div class="card" style="background:linear-gradient(135deg,rgba(16,185,129,0.18),#0F172A);border-color:#10B981;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div style="display:flex;align-items:center;gap:10px;">
                <img src="${logoBase64}" style="width:${Math.round(32 * s)}px;height:${Math.round(32 * s)}px;border-radius:8px;"/>
                <span class="h3" style="color:#34D399;">Step-by-Step Solution</span>
              </div>
              <span class="tag" style="background:rgba(16,185,129,0.22);color:#34D399;">NCERT Ch. 13</span>
            </div>

            <div style="background:#0B1221;padding:${Math.round(14 * s)}px;border-radius:14px;border-left:4px solid #38BDF8;">
              <div style="font-weight:900;font-size:${Math.round(17 * s)}px;color:#38BDF8;">Step 1: Protonation (H⁺ Attack)</div>
              <div class="p" style="margin-top:4px;">Forms a stable <b>3° tertiary carbocation</b> (CH₃)₃C⁺ intermediate.</div>
            </div>

            <div style="background:#0B1221;padding:${Math.round(14 * s)}px;border-radius:14px;border-left:4px solid #A5B4FC;">
              <div style="font-weight:900;font-size:${Math.round(17 * s)}px;color:#A5B4FC;">Step 2: Bromide Attack (Br⁻)</div>
              <div class="p" style="margin-top:4px;">Markovnikov orientation yields the major product cleanly.</div>
            </div>

            <div style="background:rgba(245,158,11,0.14);padding:${Math.round(13 * s)}px;border-radius:14px;border:1px solid rgba(245,158,11,0.45);">
              <div style="font-weight:900;font-size:${Math.round(16 * s)}px;color:#FBBF24;">⚠ NEET Exam Trap:</div>
              <div class="p" style="margin-top:2px;color:#FDE68A;">Peroxides (R₂O₂) only invert HBr addition — not HCl or HI!</div>
            </div>

            <div style="background:#064E3B;border:1.8px solid #10B981;border-radius:12px;padding:${Math.round(13 * s)}px;text-align:center;font-weight:900;font-size:${Math.round(19 * s)}px;color:#FFFFFF;">
              ✓ Major Product: 2-Bromo-2-methylpropane
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:${Math.round(12 * s)}px;">
            <div class="cta">📷 Scan Camera</div>
            <div class="card" style="text-align:center;font-weight:800;font-size:${Math.round(18 * s)}px;padding:${Math.round(16 * s)}px;">🖼 Gallery</div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 3: Chapterwise 3-Level DPP Progression (Easy -> Medium -> Hard)
// ---------------------------------------------------------------------------
function slide03DppLevels(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'emerald', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">CHAPTERWISE DAILY PRACTICE (DPP)</div>
      <div class="h1">Finished a Chapter? <span class="g-emerald">Level Up in 3 Tiers.</span></div>
      <div class="sub">Practice untimed Easy, Medium &amp; Hard DPPs before taking timed mocks.</div>
    </div>

    <div class="stage">
      <!-- Floating 3-Level Progression Popout -->
      <div class="popout" style="right:${Math.round(28 * s)}px;top:${Math.round(12 * s)}px;border-color:#F59E0B;transform:rotate(2deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#FBBF24;">PROVEN WORKFLOW</div>
        <div style="font-size:${Math.round(20 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">L1 Concept → L2 NTA → L3 Ranker</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: '3-LEVEL DPP',
        activeTab: 1,
        bodyHtml: `
          <div style="display:flex;gap:${Math.round(10 * s)}px;">
            <span class="tag" style="background:#F59E0B;color:#080C18;font-size:${Math.round(15 * s)}px;">⚡ Physics</span>
            <span class="tag" style="background:#1E293B;color:#CBD5E1;font-size:${Math.round(15 * s)}px;">🧪 Chemistry</span>
            <span class="tag" style="background:#1E293B;color:#CBD5E1;font-size:${Math.round(15 * s)}px;">🧬 Biology</span>
          </div>

          <div class="card" style="border-color:rgba(245,158,11,0.55);padding:${Math.round(18 * s)}px;">
            <div class="lbl" style="color:#FBBF24;">CLASS 11 · CH 01 (6 SUBTOPICS)</div>
            <div class="h2" style="margin-top:4px;">Units and Measurement</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;margin-top:14px;">
              <div style="background:#06231B;border:2px solid #10B981;padding:${Math.round(13 * s)}px;border-radius:14px;">
                <div style="font-weight:900;color:#34D399;font-size:${Math.round(14 * s)}px;">LEVEL 1</div>
                <div style="font-weight:900;font-size:${Math.round(21 * s)}px;">Easy</div>
                <div class="p" style="font-size:${Math.round(14 * s)}px;">10/10 Done ✓</div>
              </div>
              <div style="background:rgba(245,158,11,0.14);border:2px solid #F59E0B;padding:${Math.round(13 * s)}px;border-radius:14px;">
                <div style="font-weight:900;color:#FBBF24;font-size:${Math.round(14 * s)}px;">LEVEL 2</div>
                <div style="font-weight:900;font-size:${Math.round(21 * s)}px;">Medium</div>
                <div class="p" style="font-size:${Math.round(14 * s)}px;color:#FDE68A;">Solving Now</div>
              </div>
              <div style="background:#1F1016;border:2px solid #EF4444;padding:${Math.round(13 * s)}px;border-radius:14px;">
                <div style="font-weight:900;color:#F87171;font-size:${Math.round(14 * s)}px;">LEVEL 3</div>
                <div style="font-weight:900;font-size:${Math.round(21 * s)}px;">Hard</div>
                <div class="p" style="font-size:${Math.round(14 * s)}px;">8 Ranker Qs</div>
              </div>
            </div>
          </div>

          <div class="card" style="background:linear-gradient(135deg,rgba(16,185,129,0.2),#0F172A);border-color:#10B981;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="tag" style="background:rgba(56,189,248,0.2);color:#38BDF8;">Q4 · Dimensional Analysis</span>
              <span class="tag" style="background:#10B981;color:#061018;">✓ Instant Check</span>
            </div>
            <div class="h3">In terms of <i>h</i>, <i>c</i> and <i>G</i>, the dimensional formula for Mass <i>M</i> is:</div>
            <div style="background:rgba(16,185,129,0.25);border:2px solid #10B981;padding:${Math.round(12 * s)}px;border-radius:12px;font-weight:900;color:#A7F3D0;font-size:${Math.round(18 * s)}px;margin-top:10px;">
              (A) [h¹/² c¹/² G⁻¹/²] ✓ Correct!
            </div>
            <div class="p" style="margin-top:10px;">
              <b style="color:#34D399;">Solution:</b> Equating powers of M, L, T yields Planck mass M ∝ √(hc/G).
            </div>
          </div>

          <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div><div class="h3">Ch. 02 • Motion in a Straight Line</div><div class="p">Kinematics · Easy (10) · Med (10) · Hard (8)</div></div>
            <span class="tag" style="background:rgba(99,102,241,0.28);color:#C7D2FE;">Open →</span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1.5fr;gap:${Math.round(10 * s)}px;">
            <div class="card" style="text-align:center;font-weight:800;padding:${Math.round(14 * s)}px;color:#CBD5E1;">↺ Reset Sheet</div>
            <div style="background:#10B981;color:#061018;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${Math.round(17 * s)}px;">Unlock Level 3 Hard →</div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 4: PYQ Tests + 1-Tap Jump to Any / Last Question (Zoomed Strip Popout!)
// ---------------------------------------------------------------------------
function slide04PyqJumper(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'indigo', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">5-YEAR FULL PYQ MOCK TESTS</div>
      <div class="h1">2019–2023 PYQs. <span class="g-cyan">1-Tap Q180 Jump.</span></div>
      <div class="sub">See every question number 1–N at once &amp; jump straight to any section.</div>
    </div>

    <div class="stage">
      <!-- Giant Zoomed-In Question Jumper Popout Breaking Out Left & Right! -->
      <div class="popout" style="top:${Math.round(14 * s)}px;width:${Math.round(860 * s)}px;border:2px solid #818CF8;background:#0F172A;box-shadow:0 28px 65px rgba(99,102,241,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span style="font-size:${Math.round(14 * s)}px;font-weight:900;color:#A5B4FC;letter-spacing:0.6px;">FULL QUESTION NAVIGATOR (Q1 – Q180)</span>
          <span style="background:linear-gradient(135deg,#6366F1,#8B5CF6);color:#FFF;padding:6px 14px;border-radius:10px;font-weight:900;font-size:${Math.round(15 * s)}px;">Jump to Last (Q180) ⇥</span>
        </div>
        <div style="display:flex;gap:${Math.round(10 * s)}px;justify-content:space-between;align-items:center;">
          ${[1, 2, 3, '...', 176, 177, 178, 179, 180]
            .map((n) => {
              if (n === '...') return `<span style="font-weight:900;font-size:${Math.round(20 * s)}px;color:#64748B;">•••</span>`;
              const active = n === 178;
              const done = [1, 2, 176, 177].includes(n);
              return `<div style="flex:1;height:${Math.round(48 * s)}px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${Math.round(19 * s)}px;${
                active
                  ? 'background:#6366F1;color:#FFF;box-shadow:0 0 0 3px #A5B4FC;'
                  : done
                  ? 'background:rgba(16,185,129,0.22);color:#34D399;border:1.5px solid #10B981;'
                  : 'background:#1E293B;color:#E2E8F0;border:1.5px solid #475569;'
              }">${n}</div>`;
            })
            .join('')}
        </div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'Q 178 / 180 ▾',
        showNav: false,
        frameStyle: `transform: translateY(${Math.round(35 * s)}px);`,
        bodyHtml: `
          <div style="height:${Math.round(78 * s)}px;"></div>

          <div class="card" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:${Math.round(20 * s)}px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <span class="tag" style="background:rgba(245,158,11,0.22);color:#FBBF24;font-size:${Math.round(14 * s)}px;">NEET 2023 PYQ • Biology</span>
                <span class="lbl" style="color:#38BDF8;">01:48:22 LEFT</span>
              </div>
              <div class="h2" style="font-size:${Math.round(23 * s)}px;line-height:1.38;">
                Q178. Which micronutrient is required specifically for photolysis of water during light reactions?
              </div>
              <div style="display:flex;flex-direction:column;gap:${Math.round(12 * s)}px;margin-top:16px;">
                <div class="card" style="padding:${Math.round(14 * s)}px;background:#0F172A;font-size:${Math.round(18 * s)}px;font-weight:700;">(A) Copper (Cu)</div>
                <div class="card" style="padding:${Math.round(14 * s)}px;background:rgba(99,102,241,0.25);border:2px solid #818CF8;font-size:${Math.round(18 * s)}px;font-weight:900;color:#FFF;">(B) Manganese (Mn) ● Selected</div>
                <div class="card" style="padding:${Math.round(14 * s)}px;background:#0F172A;font-size:${Math.round(18 * s)}px;font-weight:700;">(C) Molybdenum (Mo)</div>
                <div class="card" style="padding:${Math.round(14 * s)}px;background:#0F172A;font-size:${Math.round(18 * s)}px;font-weight:700;">(D) Magnesium (Mg)</div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:${Math.round(10 * s)}px;margin-top:14px;">
              <div style="background:#0F172A;padding:${Math.round(11 * s)}px;border-radius:10px;text-align:center;font-weight:800;color:#FBBF24;">Physics (1–45)</div>
              <div style="background:#0F172A;padding:${Math.round(11 * s)}px;border-radius:10px;text-align:center;font-weight:800;color:#38BDF8;">Chem (46–90)</div>
              <div style="background:#0F172A;padding:${Math.round(11 * s)}px;border-radius:10px;text-align:center;font-weight:800;color:#34D399;">Botany (91–135)</div>
              <div style="background:rgba(99,102,241,0.22);border:1px solid #818CF8;padding:${Math.round(11 * s)}px;border-radius:10px;text-align:center;font-weight:900;color:#FFF;">Zoology (136–180)</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1.1fr 1fr 1.4fr;gap:${Math.round(10 * s)}px;">
            <div class="card" style="text-align:center;font-weight:900;padding:${Math.round(14 * s)}px;">⊞ All 180</div>
            <div class="card" style="text-align:center;font-weight:900;color:#FBBF24;border-color:#F59E0B;padding:${Math.round(14 * s)}px;">⚑ Review</div>
            <div style="background:#10B981;color:#061018;border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${Math.round(17 * s)}px;">Save &amp; Next →</div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 5: NCERT Line-by-Line & Exam Traps (Highlighted NCERT Textbook Style)
// ---------------------------------------------------------------------------
function slide05NcertTraps(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'amber', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">EVERY WORD OF NCERT MATTERS</div>
      <div class="h1">1,119 NCERT <span class="g-amber">One-Liners &amp; Traps</span></div>
      <div class="sub">Direct NCERT lines with NTA assertion-reason trap alerts built in.</div>
    </div>

    <div class="stage">
      <div class="popout" style="left:${Math.round(28 * s)}px;top:${Math.round(12 * s)}px;border-color:#F59E0B;transform:rotate(-2deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:900;color:#FBBF24;">⚠ NTA EXAMINER TRAP ALERT</div>
        <div style="font-size:${Math.round(20 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">Don't Swap (K − N) for (N − K)!</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: '80 CHAPTERS',
        activeTab: 0,
        frameStyle: `transform: rotate(1.5deg) translateY(${Math.round(14 * s)}px);`,
        bodyHtml: `
          <div style="display:flex;gap:${Math.round(10 * s)}px;">
            <span class="tag" style="background:#10B981;color:#061018;font-size:${Math.round(14 * s)}px;">All 1,119</span>
            <span class="tag" style="background:#1E293B;color:#FBBF24;font-size:${Math.round(14 * s)}px;">Physics</span>
            <span class="tag" style="background:#1E293B;color:#38BDF8;font-size:${Math.round(14 * s)}px;">Chem</span>
            <span class="tag" style="background:#1E293B;color:#34D399;font-size:${Math.round(14 * s)}px;">Bio</span>
          </div>

          <div class="card" style="background:#111D2D;border-color:#10B981;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="tag" style="background:rgba(16,185,129,0.22);color:#34D399;">Class 12 Bio • Ecology</span>
              <span class="lbl">FORMULA LINE</span>
            </div>
            <div class="h3" style="margin-top:10px;background:rgba(250,204,21,0.12);padding:${Math.round(10 * s)}px;border-radius:10px;border-left:4px solid #FACC15;">
              Verhulst-Pearl Logistic Growth: <b style="color:#FDE047;">dN/dt = rN[(K − N) / K]</b>
            </div>
            <div class="p" style="margin-top:8px;color:#CBD5E1;">📖 NCERT Ch. 13: Organisms and Populations</div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="tag" style="background:rgba(56,189,248,0.2);color:#38BDF8;">Class 11 Bio • Plant Physiology</span>
              <span class="lbl">CONCEPT LINE</span>
            </div>
            <div class="h3" style="margin-top:10px;">
              <b style="color:#34D399;">Chlorophyll a</b> forms the reaction centre of PS I &amp; PS II; Chlorophyll b &amp; carotenoids are accessory pigments.
            </div>
            <div class="p" style="margin-top:8px;color:#FDE68A;">⚠ Trap: NTA labels Chlorophyll b as the reaction centre to trick students.</div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="tag" style="background:rgba(245,158,11,0.2);color:#FBBF24;">Class 11 Physics • Work &amp; Energy</span>
              <span class="lbl">GRAPH RULE</span>
            </div>
            <div class="h3" style="margin-top:8px;">Area under F–x graph = Work Done · Area under F–t graph = Impulse.</div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 6: Stop Negative Marks (-1 -> +4 Mistake Repair)
// ---------------------------------------------------------------------------
function slide06NegativeRepair(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'rose', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">MISTAKE NOTEBOOK &amp; ANALYTICS</div>
      <div class="h1">Stop Losing <span class="g-rose">-1 Negative Marks</span></div>
      <div class="sub">Spot silly mistakes &amp; convert weak chapters into high-score strengths.</div>
    </div>

    <div class="stage">
      <div class="popout" style="right:${Math.round(28 * s)}px;top:${Math.round(12 * s)}px;border-color:#F43F5E;transform:rotate(2deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:900;color:#FB7185;">NEGATIVE MARKING SAVER</div>
        <div style="font-size:${Math.round(22 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">-16 Lost Marks → Targeted Repair</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'MISTAKE REPAIR',
        activeTab: 2,
        bodyHtml: `
          <div class="card" style="background:linear-gradient(135deg,rgba(99,102,241,0.24),#0F172A);border-color:#818CF8;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div class="lbl" style="color:#A5B4FC;">ACCURACY IMPROVEMENT</div>
              <div style="font-size:${Math.round(40 * s)}px;font-weight:900;color:#FFF;">84.2% <span style="font-size:${Math.round(19 * s)}px;color:#34D399;">+6.4% ↑</span></div>
            </div>
            <span class="tag" style="background:rgba(16,185,129,0.22);color:#34D399;font-size:${Math.round(15 * s)}px;">Mock Trend</span>
          </div>

          <div class="card">
            <div class="lbl" style="margin-bottom:12px;">SUBJECT ACCURACY</div>
            ${[
              { n: 'Biology (Botany + Zoology)', p: 88, c: '#10B981' },
              { n: 'Chemistry (Org · Inorg · Phys)', p: 81, c: '#38BDF8' },
              { n: 'Physics (Mechanics · Electro)', p: 74, c: '#F59E0B' },
            ]
              .map(
                (r) => `
              <div style="margin-bottom:${Math.round(12 * s)}px;">
                <div style="display:flex;justify-content:space-between;font-weight:800;font-size:${Math.round(16 * s)}px;margin-bottom:6px;">
                  <span>${r.n}</span><span style="color:${r.c};">${r.p}%</span>
                </div>
                <div style="height:${Math.round(11 * s)}px;background:#0F172A;border-radius:999px;overflow:hidden;">
                  <div style="width:${r.p}%;height:100%;background:${r.c};border-radius:999px;"></div>
                </div>
              </div>`
              )
              .join('')}
          </div>

          <div class="card" style="border-color:rgba(244,63,94,0.5);">
            <div class="lbl" style="color:#FB7185;margin-bottom:10px;">TOP NEGATIVE CHAPTERS TO FIX</div>
            <div style="display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;">
              <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(13 * s)}px;border-radius:12px;">
                <div><div class="h3">Rotational Motion</div><div class="p">7 concept trap errors</div></div>
                <span class="tag" style="background:rgba(244,63,94,0.22);color:#FDA4AF;font-size:${Math.round(15 * s)}px;">-7 Marks</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(13 * s)}px;border-radius:12px;">
                <div><div class="h3">Ionic Equilibrium</div><div class="p">5 formula sign errors</div></div>
                <span class="tag" style="background:rgba(244,63,94,0.22);color:#FDA4AF;font-size:${Math.round(15 * s)}px;">-5 Marks</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;background:#0F172A;padding:${Math.round(13 * s)}px;border-radius:12px;">
                <div><div class="h3">Electrostatics</div><div class="p">4 Gauss symmetry errors</div></div>
                <span class="tag" style="background:rgba(244,63,94,0.22);color:#FDA4AF;font-size:${Math.round(15 * s)}px;">-4 Marks</span>
              </div>
            </div>
          </div>

          <div class="cta">⚡ Start 16-Question Mistake Repair Drill</div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 7: Instant Camera OMR Sheet Grader (Offline Coaching Test Check!)
// ---------------------------------------------------------------------------
function slide07OmrGrader(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  const rows = [
    { q: '01', p: 1, ok: true },
    { q: '02', p: 2, ok: true },
    { q: '03', p: 0, ok: false },
    { q: '04', p: 3, ok: true },
    { q: '05', p: 1, ok: true },
  ];
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'cyan', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">OFFLINE TEST? CHECK IN SECONDS</div>
      <div class="h1">Instant <span class="g-amber">OMR Sheet Scanner</span></div>
      <div class="sub">Grade coaching mock OMR sheets with exact +4 / −1 NEET scoring.</div>
    </div>

    <div class="stage">
      <div class="popout" style="right:${Math.round(28 * s)}px;top:${Math.round(12 * s)}px;border-color:#10B981;background:#064E3B;transform:rotate(2deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#A7F3D0;">AUTO +4 / -1 AUDIT</div>
        <div style="font-size:${Math.round(24 * s)}px;font-weight:900;color:#FFF;">Score: 574 / 720 ✓</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'OMR SCANNER',
        activeTab: 2,
        frameStyle: `transform: rotate(-1.5deg) translateY(${Math.round(14 * s)}px);`,
        bodyHtml: `
          <div class="card" style="background:#0B1324;border:2px dashed #38BDF8;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="tag" style="background:rgba(56,189,248,0.22);color:#38BDF8;">📷 BUBBLE GRID DETECTED</span>
              <span class="lbl">180 QUESTIONS</span>
            </div>
            <div style="background:#F8FAFC;color:#0F172A;border-radius:14px;padding:${Math.round(14 * s)}px;display:flex;flex-direction:column;gap:${Math.round(10 * s)}px;">
              ${rows
                .map(
                  (r) => `
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <b style="width:${Math.round(42 * s)}px;font-size:${Math.round(17 * s)}px;">Q${r.q}</b>
                  <div style="display:flex;gap:${Math.round(14 * s)}px;">
                    ${['A', 'B', 'C', 'D']
                      .map((o, idx) => {
                        const on = idx === r.p;
                        const c = on ? (r.ok ? '#10B981' : '#EF4444') : '#CBD5E1';
                        return `<div style="width:${Math.round(36 * s)}px;height:${Math.round(36 * s)}px;border-radius:50%;border:2px solid ${c};background:${on ? c : '#FFF'};color:${on ? '#FFF' : '#475569'};display:flex;align-items:center;justify-content:center;font-weight:900;font-size:${Math.round(15 * s)}px;">${o}</div>`;
                      })
                      .join('')}
                  </div>
                  <b style="font-size:${Math.round(16 * s)}px;color:${r.ok ? '#059669' : '#DC2626'};">${r.ok ? '+4 ✓' : '−1 (D)'}</b>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;text-align:center;">
            <div class="card" style="border-color:#10B981;"><div style="font-size:${Math.round(32 * s)}px;font-weight:900;color:#34D399;">148</div><div class="lbl">Correct (+4)</div></div>
            <div class="card" style="border-color:#EF4444;"><div style="font-size:${Math.round(32 * s)}px;font-weight:900;color:#F87171;">18</div><div class="lbl">Wrong (−1)</div></div>
            <div class="card"><div style="font-size:${Math.round(32 * s)}px;font-weight:900;color:#94A3B8;">14</div><div class="lbl">Left (0)</div></div>
          </div>

          <div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;text-align:center;">
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-weight:800;color:#FBBF24;font-size:${Math.round(14 * s)}px;">Physics</div>
              <div style="font-weight:900;font-size:${Math.round(20 * s)}px;">142/180</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-weight:800;color:#38BDF8;font-size:${Math.round(14 * s)}px;">Chemistry</div>
              <div style="font-weight:900;font-size:${Math.round(20 * s)}px;">148/180</div>
            </div>
            <div style="background:#0F172A;padding:${Math.round(12 * s)}px;border-radius:12px;">
              <div style="font-weight:800;color:#34D399;font-size:${Math.round(14 * s)}px;">Biology</div>
              <div style="font-weight:900;font-size:${Math.round(20 * s)}px;">284/360</div>
            </div>
          </div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// SLIDE 8: 1v1 Friend Battleground + Spaced Repetition Flashcards
// ---------------------------------------------------------------------------
function slide08Battleground(w, h, isTablet) {
  const s = w >= 1500 ? 1.34 : isTablet ? 1.08 : 1;
  return `<!DOCTYPE html><html><head>${getSharedHead(w, h, { theme: 'violet', isTablet })}</head>
  <body><div class="canvas"><div class="dots"></div>
    <div class="brand-bar"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
    <div class="hero">
      <div class="kicker">ACTIVE RECALL &amp; PEER SPRINT</div>
      <div class="h1">Revise Faster. <span class="g-amber">Duel Friends 1v1.</span></div>
      <div class="sub">Smart spaced-repetition flashcards &amp; timed MCQ battles via WhatsApp.</div>
    </div>

    <div class="stage">
      <div class="popout" style="left:${Math.round(26 * s)}px;top:${Math.round(12 * s)}px;border-color:#A855F7;transform:rotate(-2deg);">
        <div style="font-size:${Math.round(13 * s)}px;font-weight:800;color:#D8B4FE;">INVITE IN 1 TAP</div>
        <div style="font-size:${Math.round(21 * s)}px;font-weight:900;color:#FFF;margin-top:2px;">10-Min Topic Quiz Duel ⚔️</div>
      </div>

      ${phoneFrameHtml({
        w,
        isTablet,
        appBadge: 'REVISION + 1v1',
        activeTab: 4,
        bodyHtml: `
          <div class="card" style="background:linear-gradient(135deg,rgba(16,185,129,0.2),#0F172A);border-color:#10B981;text-align:center;padding:${Math.round(20 * s)}px;">
            <span class="tag" style="background:rgba(16,185,129,0.22);color:#34D399;">SPACED REPETITION • DUE NOW</span>
            <div class="h2" style="margin-top:12px;">Krebs Cycle Substrate-Level ATP</div>
            <div class="p" style="margin-top:8px;">Succinyl-CoA → Succinic Acid yields <b>1 GTP (1 ATP)</b> directly per cycle.</div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:${Math.round(10 * s)}px;margin-top:16px;font-size:${Math.round(15 * s)}px;">
              <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(239,68,68,0.2);color:#FCA5A5;font-weight:800;">Again · 1m</div>
              <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(56,189,248,0.2);color:#7DD3FC;font-weight:800;">Good · 1d</div>
              <div style="padding:${Math.round(11 * s)}px;border-radius:10px;background:rgba(16,185,129,0.22);color:#34D399;font-weight:800;">Easy · 4d</div>
            </div>
          </div>

          <div class="card" style="background:linear-gradient(135deg,rgba(139,92,246,0.24),#0F172A);border-color:#A855F7;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <span class="tag" style="background:rgba(168,85,247,0.25);color:#E9D5FF;">⚔️ LIVE 1v1 DUEL ROOM</span>
              <span class="lbl">BIOLOGY SPRINT</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;background:#0F172A;padding:${Math.round(16 * s)}px;border-radius:14px;">
              <div style="text-align:center;"><div class="h2" style="color:#34D399;">You</div><div class="p">9 / 10 Correct</div></div>
              <div style="font-size:${Math.round(28 * s)}px;font-weight:900;color:#FBBF24;">VS</div>
              <div style="text-align:center;"><div class="h2" style="color:#38BDF8;">Friend</div><div class="p">7 / 10 Correct</div></div>
            </div>
          </div>

          <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div><div class="h3">Daily Recall Goal</div><div class="p">12 / 15 High-Yield Flashcards Mastered</div></div>
            <span class="tag" style="background:rgba(56,189,248,0.2);color:#38BDF8;">80% Done</span>
          </div>

          <div class="cta">⚔️ Share Duel Link on WhatsApp</div>
        `,
      })}
    </div>
  </div></body></html>`;
}

// ---------------------------------------------------------------------------
// Feature Graphic (1024 x 500 exact)
// ---------------------------------------------------------------------------
function renderFeatureGraphic() {
  return `<!DOCTYPE html><html><head>
  <meta charset="utf-8"/>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1024px; height: 500px; overflow: hidden;
      font-family: 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background:
        radial-gradient(circle at 16% 18%, rgba(99, 102, 241, 0.42) 0%, transparent 50%),
        radial-gradient(circle at 86% 80%, rgba(16, 185, 129, 0.28) 0%, transparent 48%),
        #070B16;
      color: #F8FAFC;
      display: flex; align-items: center; justify-content: space-between;
      padding: 34px 52px; position: relative;
    }
    .left { max-width: 585px; z-index: 10; }
    .brand { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
    .brand img { width: 64px; height: 64px; border-radius: 16px; box-shadow: 0 12px 28px rgba(56, 189, 248, 0.35); }
    .brand span { font-size: 25px; font-weight: 900; letter-spacing: 0.5px; }
    .title { font-size: 48px; font-weight: 900; line-height: 1.07; letter-spacing: -1.1px; }
    .grad { background: linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #34D399 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .sub { margin-top: 12px; font-size: 19px; color: #CBD5E1; line-height: 1.38; }
    .pills { margin-top: 18px; display: flex; gap: 10px; flex-wrap: wrap; }
    .pill { padding: 7px 14px; border-radius: 999px; background: rgba(15, 23, 42, 0.92); border: 1.2px solid rgba(129, 140, 248, 0.5); font-size: 14px; font-weight: 800; color: #E2E8F0; }
    .mini {
      width: 315px; height: 455px; margin-top: 45px; border-radius: 36px;
      background: linear-gradient(155deg, #475569, #0F172A); padding: 8px;
      transform: rotate(-4deg);
      box-shadow: 0 28px 60px rgba(0, 0, 0, 0.88), 0 0 45px rgba(56, 189, 248, 0.25);
    }
    .mini-s { width: 100%; height: 100%; background: #080C18; border-radius: 29px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    .mini-punch { width: 10px; height: 10px; border-radius: 50%; background: #020617; border: 1px solid #334155; margin: 0 auto 2px; }
  </style></head>
  <body>
    <div class="left">
      <div class="brand"><img src="${logoBase64}"/><span>AI NEET COACH</span></div>
      <div class="title">Master NEET Faster with <span class="grad">AI Precision</span></div>
      <div class="sub">80 NCERT Chapters · 3-Level Chapterwise DPP · 2019–2023 PYQs · Camera Doubt &amp; OMR Scan</div>
      <div class="pills">
        <span class="pill">⚡ Easy / Med / Hard DPP</span>
        <span class="pill">🎯 Full 1–180 Test Jumper</span>
        <span class="pill">📷 Snap &amp; Solve Doubts</span>
      </div>
    </div>

    <div class="mini"><div class="mini-s">
      <div class="mini-punch"></div>
      <div style="display:flex;align-items:center;gap:8px;padding-bottom:8px;border-bottom:1px solid #1E293B;">
        <img src="${logoBase64}" style="width:24px;height:24px;border-radius:6px;"/>
        <span style="font-weight:800;font-size:14px;">AI NEET Coach</span>
      </div>
      <div style="background:#111A2E;border:1px solid #F59E0B;border-radius:12px;padding:12px;">
        <div style="font-size:11px;font-weight:900;color:#FBBF24;">CHAPTERWISE 3-LEVEL DPP</div>
        <div style="font-size:15px;font-weight:800;margin-top:3px;">Units &amp; Measurement</div>
        <div style="display:flex;gap:6px;margin-top:7px;font-size:11px;font-weight:800;">
          <span style="background:rgba(16,185,129,0.2);color:#34D399;padding:3px 8px;border-radius:6px;">L1 Easy</span>
          <span style="background:rgba(245,158,11,0.2);color:#FBBF24;padding:3px 8px;border-radius:6px;">L2 Med</span>
          <span style="background:rgba(239,68,68,0.2);color:#F87171;padding:3px 8px;border-radius:6px;">L3 Hard</span>
        </div>
      </div>
      <div style="background:linear-gradient(135deg,rgba(99,102,241,0.28),#0F172A);border:1px solid #818CF8;border-radius:12px;padding:12px;">
        <div style="font-size:11px;font-weight:900;color:#A5B4FC;">2019–2023 PYQ TESTS</div>
        <div style="font-size:14px;font-weight:800;margin-top:3px;">1-Tap Jump to Q1–Q180</div>
      </div>
      <div style="background:#111A2E;border:1px solid #10B981;border-radius:12px;padding:12px;">
        <div style="font-size:11px;font-weight:900;color:#34D399;">24/7 CAMERA DOUBT SCAN</div>
        <div style="font-size:13px;color:#CBD5E1;margin-top:3px;">Step-by-step NCERT solutions</div>
      </div>
    </div></div>
  </body></html>`;
}

async function buildAllAssets() {
  console.log('Launching Chrome for Play Store asset generation...');
  const browser = await launchBrowser();
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();

  // 1. Exact 512x512 App Icon
  await page.setViewportSize({ width: 512, height: 512 });
  await page.setContent(
    `<html><body style="margin:0;background:#080C18;width:512px;height:512px;"><img src="${logoBase64}" style="width:512px;height:512px;object-fit:cover;display:block;"/></body></html>`
  );
  await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'logo', 'ic_launcher_512.png'), type: 'png' });

  // 2. Exact 1024x500 Feature Graphic
  await page.setViewportSize({ width: 1024, height: 500 });
  await page.setContent(renderFeatureGraphic());
  await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'feature_graphic', 'feature_graphic.png'), type: 'png' });

  const slides = [
    { id: '01_home_dashboard', render: slide01Hero },
    { id: '02_camera_doubt_solver', render: slide02DoubtScan },
    { id: '03_chapterwise_dpp', render: slide03DppLevels },
    { id: '04_pyq_full_navigation', render: slide04PyqJumper },
    { id: '05_ncert_oneliners', render: slide05NcertTraps },
    { id: '06_analytics_mistakes', render: slide06NegativeRepair },
    { id: '07_omr_scanner', render: slide07OmrGrader },
    { id: '08_battleground_revision', render: slide08Battleground },
  ];

  await page.setViewportSize({ width: 1080, height: 1920 });
  for (const sl of slides) {
    await page.setContent(sl.render(1080, 1920, false));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'phone_screenshots', `${sl.id}.png`), type: 'png' });
  }

  await page.setViewportSize({ width: 1200, height: 1920 });
  for (const sl of slides) {
    await page.setContent(sl.render(1200, 1920, true));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'tablet_7inch_screenshots', `${sl.id}.png`), type: 'png' });
  }

  await page.setViewportSize({ width: 1600, height: 2560 });
  for (const sl of slides) {
    await page.setContent(sl.render(1600, 2560, true));
    await page.screenshot({ path: path.join(DOWNLOADS_DIR, 'tablet_10inch_screenshots', `${sl.id}.png`), type: 'png' });
  }

  await browser.close();
  console.log(`Generated all 26 Play Store assets cleanly in ${DOWNLOADS_DIR}`);
}

buildAllAssets().catch((err) => {
  console.error('Asset generation failed:', err);
  process.exit(1);
});
