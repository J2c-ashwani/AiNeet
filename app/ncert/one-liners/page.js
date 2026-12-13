'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, Button, Input } from '@/components/ui';
import MathMarkdown from '@/components/MathMarkdown';

const CATEGORIES = [
  'all',
  'NCERT Line',
  'Formula & Law',
  'Exception & Trap',
  'Reaction & Reagent',
  'Scientist & Value',
  'Diagram & Graph',
];

function OneLinersContent() {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get('subject') || 'all';
  const initialClass = searchParams.get('class') || 'all';
  const initialChapterId = searchParams.get('chapterId') || '';
  const initialChapterTitle = searchParams.get('title') || '';

  const [subject, setSubject] = useState(initialSubject.toLowerCase());
  const [classLevel, setClassLevel] = useState(initialClass);
  const [chapterId, setChapterId] = useState(initialChapterId);
  const [chapterTitle, setChapterTitle] = useState(initialChapterTitle);
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [oneLiners, setOneLiners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (subject !== 'all') params.set('subject', subject);
    if (classLevel !== 'all') params.set('classLevel', classLevel);
    if (chapterId) params.set('chapterId', chapterId);

    fetch(`/api/ncert/one-liners?${params.toString()}`)
      .then(r => r.json())
      .then(data => {
        setOneLiners(data.oneLiners || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [subject, classLevel, chapterId]);

  const filtered = oneLiners.filter(item => {
    if (category !== 'all' && item.category !== category) return false;
    if (chapterTitle && !chapterId) {
      if (!String(item.chapter_title || '').toLowerCase().includes(chapterTitle.toLowerCase())) return false;
    }
    const q = search.trim().toLowerCase();
    if (q) {
      const hay = `${item.one_liner || ''} ${item.chapter_title || ''} ${item.exam_trap_note || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const subjectLabel = sid => (sid === 1 ? 'Physics' : sid === 2 ? 'Chemistry' : sid === 3 ? 'Biology' : 'NEET');
  const subjectColor = sid => (sid === 1 ? '#6366f1' : sid === 2 ? '#06b6d4' : '#22c55e');

  return (
    <div className="page" style={{ maxWidth: 980 }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">NCERT One-Liners &amp; Rapid Revision</h1>
          <p className="page-subtitle">
            {chapterTitle
              ? `High-yield NCERT lines, formulas, and NTA traps for ${chapterTitle}`
              : 'High-yield NCERT lines, formulas, exceptions, and named reactions across all 80 NEET chapters.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {(chapterId || chapterTitle) && (
            <Button variant="secondary" size="sm" onClick={() => { setChapterId(''); setChapterTitle(''); }}>
              Show All Chapters
            </Button>
          )}
          <Link href="/ncert">
            <Button variant="ghost" size="sm">Back to NCERT Library</Button>
          </Link>
        </div>
      </div>

      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          {['all', 'physics', 'chemistry', 'biology'].map(s => (
            <Button
              key={s}
              variant={subject === s ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => { setSubject(s); setChapterId(''); setChapterTitle(''); }}
              style={{ textTransform: 'capitalize' }}
            >
              {s === 'all' ? 'All Subjects' : s}
            </Button>
          ))}
          <div style={{ borderLeft: '1px solid var(--border)', margin: '0 4px' }} />
          {['all', '11', '12'].map(c => (
            <Button
              key={c}
              variant={classLevel === c ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setClassLevel(c)}
            >
              {c === 'all' ? 'All Classes' : `Class ${c}`}
            </Button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {CATEGORIES.map(cat => (
            <Button
              key={cat}
              variant={category === cat ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setCategory(cat)}
            >
              {cat === 'all' ? 'All Types' : cat}
            </Button>
          ))}
        </div>

        <Input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search NCERT lines, formulas, named reactions, or chapters..."
        />
      </Card>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : filtered.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--text-secondary)' }}>No NCERT One-Liners match the current filter.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(item => {
            const col = subjectColor(item.subject_id);
            const isOpen = !!revealed[item.id];
            return (
              <Card key={item.id} style={{ borderLeft: `4px solid ${col}`, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: col }}>
                    {subjectLabel(item.subject_id)} Class {item.class_level} • {item.chapter_title}
                  </span>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    padding: '2px 10px',
                    borderRadius: 12,
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-secondary)',
                  }}>
                    {item.category}
                  </span>
                </div>
                <div style={{ fontSize: '0.98rem', lineHeight: 1.55, color: 'var(--text-primary)' }}>
                  <MathMarkdown text={item.one_liner} />
                </div>
                {item.exam_trap_note && (
                  <div style={{ marginTop: 10 }}>
                    <Button
                      variant={isOpen ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={() => setRevealed(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                      style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        border: `1px solid ${isOpen ? 'rgba(245, 158, 11, 0.5)' : 'var(--border)'}`,
                        background: isOpen ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-glass)',
                        color: isOpen ? 'var(--text-primary)' : 'var(--primary)',
                      }}
                    >
                      {isOpen ? `NTA Exam Trap: ${item.exam_trap_note}` : 'Click to reveal NTA Exam Trap & Tip'}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function NcertOneLinersPage() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>}>
      <OneLinersContent />
    </Suspense>
  );
}
