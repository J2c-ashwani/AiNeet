'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, Button, Input, Badge, Alert } from '@/components/ui';
import MathMarkdown from '@/components/MathMarkdown';

const LEVELS = [
  { key: 'easy', label: 'Level 1 • Easy', sub: 'NCERT Direct' },
  { key: 'medium', label: 'Level 2 • Medium', sub: 'NEET Pattern' },
  { key: 'hard', label: 'Level 3 • Hard', sub: 'Rank Booster' },
];

function DppContent() {
  const searchParams = useSearchParams();
  const initialChapterId = searchParams.get('chapterId');
  const initialDifficulty = searchParams.get('difficulty') || 'easy';

  const [chapters, setChapters] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [subject, setSubject] = useState('all');
  const [classLevel, setClassLevel] = useState('all');
  const [search, setSearch] = useState('');

  // Active Practice Sheet State
  const [activeChapterId, setActiveChapterId] = useState(initialChapterId ? Number(initialChapterId) : null);
  const [activeChapterInfo, setActiveChapterInfo] = useState(null);
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [questions, setQuestions] = useState([]);
  const [levelStats, setLevelStats] = useState({});
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pendingSelect, setPendingSelect] = useState({});
  const [evaluated, setEvaluated] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const loadCatalog = async () => {
    setLoadingCatalog(true);
    try {
      const res = await fetch('/api/dpp');
      const data = await res.json();
      if (res.ok) setChapters(data.chapters || []);
      else setErrorMsg(data.error || 'Failed to load Chapterwise DPPs');
    } catch {
      setErrorMsg('Unable to load Chapterwise DPPs. Please check connection.');
    } finally {
      setLoadingCatalog(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const openSheet = async (chId, diff = 'easy') => {
    setActiveChapterId(chId);
    setDifficulty(diff);
    setLoadingSheet(true);
    setErrorMsg('');
    setCurrentIdx(0);
    try {
      const res = await fetch(`/api/dpp?chapterId=${chId}&difficulty=${diff}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load DPP sheet');
      const qs = data.questions || [];
      const preEval = {};
      qs.forEach(q => {
        if (q.user_attempt) {
          preEval[q.id] = {
            selectedOption: q.user_attempt.selected_option,
            isCorrect: q.user_attempt.is_correct,
            correctOption: q.user_attempt.correct_option,
            explanation: q.user_attempt.explanation,
            ncertReference: q.ncert_reference,
          };
        }
      });
      setActiveChapterInfo(data.chapter || null);
      setLevelStats(data.levelStats || {});
      setQuestions(qs);
      setEvaluated(preEval);
      setPendingSelect({});
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingSheet(false);
    }
  };

  useEffect(() => {
    if (initialChapterId) {
      openSheet(Number(initialChapterId), initialDifficulty);
    }
  }, [initialChapterId, initialDifficulty]);

  const handleCheckAnswer = async (questionId) => {
    const selectedOption = pendingSelect[questionId];
    if (!selectedOption || submittingId) return;
    setSubmittingId(questionId);
    setErrorMsg('');
    try {
      const res = await fetch('/api/dpp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId, selectedOption }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not evaluate answer');
      setEvaluated(prev => ({ ...prev, [questionId]: data }));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmittingId(null);
    }
  };

  const handleResetSheet = async () => {
    if (!activeChapterId) return;
    try {
      const res = await fetch(`/api/dpp?chapterId=${activeChapterId}&difficulty=${difficulty}`, { method: 'DELETE' });
      if (res.ok) {
        openSheet(activeChapterId, difficulty);
      } else {
        setErrorMsg('Sign in to reset saved DPP progress.');
      }
    } catch {
      setErrorMsg('Could not reset DPP progress right now.');
    }
  };

  if (activeChapterId) {
    const q = questions[currentIdx] || null;
    const evalRes = q ? evaluated[q.id] : null;
    const selectedOpt = q ? (evalRes ? evalRes.selectedOption : pendingSelect[q.id]) : null;

    return (
      <div className="page" style={{ maxWidth: 960 }}>
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Button variant="ghost" size="sm" onClick={() => { setActiveChapterId(null); loadCatalog(); }}>
                ← All Chapters
              </Button>
              {activeChapterInfo && (
                <Badge variant="accent">
                  {activeChapterInfo.subject_name} • Class {activeChapterInfo.class_level}
                </Badge>
              )}
            </div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              DPP: {activeChapterInfo?.name || 'Chapter Practice'}
            </h1>
            <p className="page-subtitle">Untimed chapterwise practice with instant step-by-step NCERT solutions</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" size="sm" onClick={handleResetSheet}>Reset Level</Button>
            <Link href="/test/configure">
              <Button variant="secondary" size="sm">Timed Mock Test →</Button>
            </Link>
          </div>
        </div>

        {errorMsg && <Alert variant="danger" style={{ marginBottom: 16 }}>{errorMsg}</Alert>}

        {/* 3-Level Switcher */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 16 }}>
          {LEVELS.map(lvl => {
            const st = levelStats[lvl.key] || { total: 0, attempted: 0, correct: 0 };
            const active = difficulty === lvl.key;
            return (
              <Button
                key={lvl.key}
                variant={active ? 'primary' : 'secondary'}
                onClick={() => openSheet(activeChapterId, lvl.key)}
                style={{ justifyContent: 'space-between', padding: '12px 14px' }}
              >
                <span>{lvl.label}</span>
                <span style={{ fontSize: '0.78rem', opacity: 0.9 }}>
                  {st.attempted || 0}/{st.total || 0}
                </span>
              </Button>
            );
          })}
        </div>

        {/* Full 1..N Direct Question Jump Strip */}
        {questions.length > 0 && (
          <Card style={{ padding: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Jump to any Question ({questions.length} Qs)
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button variant="ghost" size="sm" onClick={() => setCurrentIdx(0)}>Q1</Button>
                <Button variant="ghost" size="sm" onClick={() => setCurrentIdx(questions.length - 1)}>
                  Last (Q{questions.length})
                </Button>
              </div>
            </div>
            <div className="question-nav">
              {questions.map((item, idx) => {
                const ev = evaluated[item.id];
                const stateCls = idx === currentIdx ? 'current' : ev ? (ev.isCorrect ? 'answered' : 'marked') : '';
                return (
                  <div
                    key={item.id}
                    role="button"
                    className={`question-nav-btn ${stateCls}`}
                    onClick={() => setCurrentIdx(idx)}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {loadingSheet ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="spinner" style={{ width: 40, height: 40 }} />
          </div>
        ) : !q ? (
          <Card style={{ textAlign: 'center', padding: 40 }}>
            <p style={{ color: 'var(--text-secondary)' }}>No questions available for this difficulty level yet.</p>
          </Card>
        ) : (
          <Card style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <Badge variant="primary">Q {currentIdx + 1} of {questions.length}</Badge>
                {q.topic_name && <Badge variant="accent">{q.topic_name}</Badge>}
                {q.year_asked && <Badge variant="secondary">PYQ {q.year_asked}</Badge>}
              </div>
            </div>

            <div className="question-text" style={{ marginBottom: 20 }}>
              <MathMarkdown text={q.text} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
              {[
                { key: 'A', text: q.option_a },
                { key: 'B', text: q.option_b },
                { key: 'C', text: q.option_c },
                { key: 'D', text: q.option_d },
              ].map(opt => {
                const isSel = selectedOpt === opt.key;
                const isRight = evalRes && evalRes.correctOption === opt.key;
                const isWrong = evalRes && isSel && !isRight;
                return (
                  <div
                    key={opt.key}
                    className={`option-card ${isSel && !evalRes ? 'selected' : ''}`}
                    style={{
                      cursor: evalRes ? 'default' : 'pointer',
                      borderColor: isRight ? 'var(--success)' : isWrong ? 'var(--danger)' : undefined,
                      background: isRight
                        ? 'rgba(16, 185, 129, 0.14)'
                        : isWrong
                          ? 'rgba(239, 68, 68, 0.14)'
                          : undefined,
                    }}
                    onClick={() => {
                      if (!evalRes) setPendingSelect(prev => ({ ...prev, [q.id]: opt.key }));
                    }}
                  >
                    <span className="option-label">{opt.key}</span>
                    <span style={{ flex: 1 }}><MathMarkdown text={opt.text} /></span>
                  </div>
                );
              })}
            </div>

            {!evalRes ? (
              <Button
                variant="primary"
                disabled={!pendingSelect[q.id] || submittingId === q.id}
                onClick={() => handleCheckAnswer(q.id)}
                style={{ width: '100%' }}
              >
                {submittingId === q.id ? 'Checking...' : 'Check Answer & View NCERT Solution'}
              </Button>
            ) : (
              <Alert variant={evalRes.isCorrect ? 'success' : 'danger'}>
                <div style={{ fontWeight: 800, marginBottom: 6 }}>
                  {evalRes.isCorrect
                    ? `Correct! Option ${evalRes.correctOption}`
                    : `Correct Answer: Option ${evalRes.correctOption}`}
                </div>
                {(evalRes.ncertReference || q.ncert_reference) && (
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6, color: 'var(--text-accent)' }}>
                    {evalRes.ncertReference || q.ncert_reference}
                  </div>
                )}
                <div style={{ lineHeight: 1.55 }}>
                  <MathMarkdown text={evalRes.explanation || ''} />
                </div>
              </Alert>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
              <Button variant="secondary" disabled={currentIdx === 0} onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}>
                ← Previous
              </Button>
              <Button
                variant="primary"
                disabled={currentIdx >= questions.length - 1}
                onClick={() => setCurrentIdx(i => Math.min(questions.length - 1, i + 1))}
              >
                Next →
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  const filtered = chapters.filter(ch => {
    if (subject !== 'all' && String(ch.subject_name || '').toLowerCase() !== subject) return false;
    if (classLevel !== 'all' && String(ch.class_level) !== classLevel) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!String(ch.name || '').toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="page" style={{ maxWidth: 1020 }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Chapterwise 3-Level DPP Practice</h1>
          <p className="page-subtitle">
            Finished studying a chapter? Practice Level 1 (Easy), Level 2 (Medium), and Level 3 (Hard) with instant NCERT solutions before taking timed mock tests.
          </p>
        </div>
        <Link href="/test/configure">
          <Button variant="secondary" size="sm">Timed PYQ / Mock Tests →</Button>
        </Link>
      </div>

      {errorMsg && <Alert variant="danger" style={{ marginBottom: 16 }}>{errorMsg}</Alert>}

      <Card style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          {[
            { key: 'all', label: 'All Subjects' },
            { key: 'physics', label: 'Physics' },
            { key: 'chemistry', label: 'Chemistry' },
            { key: 'biology', label: 'Biology' },
          ].map(s => (
            <Button key={s.key} variant={subject === s.key ? 'primary' : 'secondary'} size="sm" onClick={() => setSubject(s.key)}>
              {s.label}
            </Button>
          ))}
          {[
            { key: 'all', label: 'Class 11 & 12' },
            { key: '11', label: 'Class 11' },
            { key: '12', label: 'Class 12' },
          ].map(c => (
            <Button key={c.key} variant={classLevel === c.key ? 'primary' : 'ghost'} size="sm" onClick={() => setClassLevel(c.key)}>
              {c.label}
            </Button>
          ))}
        </div>
        <Input
          type="text"
          placeholder="Search any of 80 NCERT chapters (e.g. Kinematics, Laws of Motion, Cell)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </Card>

      {loadingCatalog ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {filtered.map(ch => {
            const counts = ch.counts || {};
            const prog = ch.progress || {};
            return (
              <Card key={ch.id} style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Badge variant="accent">{ch.subject_name} • Class {ch.class_level}</Badge>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {counts.total || 0} Qs
                  </span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {ch.name}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {LEVELS.map(lvl => {
                    const tot = counts[lvl.key] || 0;
                    const att = prog[lvl.key]?.attempted || 0;
                    return (
                      <Button
                        key={lvl.key}
                        variant="secondary"
                        size="sm"
                        disabled={tot === 0}
                        onClick={() => openSheet(ch.id, lvl.key)}
                        style={{ flexDirection: 'column', height: 'auto', padding: '8px 6px', gap: 2 }}
                      >
                        <span style={{ fontWeight: 800, fontSize: '0.76rem' }}>
                          {lvl.key === 'easy' ? 'L1 Easy' : lvl.key === 'medium' ? 'L2 Medium' : 'L3 Hard'}
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                          {att}/{tot}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DppClient() {
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>}>
      <DppContent />
    </Suspense>
  );
}
