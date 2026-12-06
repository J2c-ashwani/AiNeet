'use client';
import { Icon } from '@/components/ui/Icon';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { fetcher } from '@/lib/swr';

export default function StudyPlanPage() {
    const router = useRouter();
    const { data, error, isLoading: loading } = useSWR('/api/study-plan', fetcher, {
        revalidateOnFocus: true
    });
    const plan = data?.plan;

    if (loading) return (
        <div className="loading-overlay" style={{ minHeight: '100vh' }}>
            <div className="spinner" style={{ width: 40, height: 40 }}></div>
        </div>
    );

    return (
        <div>
            

            <div className="page" style={{ maxWidth: 800 }}>
                <div className="page-header">
                    <h1 className="page-title"><Icon name="CalendarDays" /> AI Study Plan</h1>
                    <p className="page-subtitle">Your personalized study schedule for {plan?.date || 'today'}</p>
                </div>

                {/* Error State */}
                {error && (
                    <div className="card space_mb_6" style={{ border: '1px solid rgba(239,68,68,0.3)', color: 'var(--danger)' }}>
                        Unable to load your study plan right now. Please sign in or try refreshing.
                    </div>
                )}

                {/* Study Hours */}
                <div className="card space_mb_6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3>Total Study Hours</h3>
                            <p className="text-muted text-sm">Recommended for optimal preparation</p>
                        </div>
                        <div className="stat-value">{plan?.totalStudyHours || 0}h</div>
                    </div>
                </div>

                {/* Timeline */}
                <div className="plan-timeline stagger">
                    {(plan?.plan || []).map((item, idx) => (
                        <div key={idx} className="plan-item">
                            <div className="plan-time">{item.time}</div>
                            <div style={{ flex: 1 }}>
                                <div className="plan-activity">{item.activity}</div>
                                <div className="flex items-center gap-2 space_mt_2">
                                    <span className={`plan-type ${item.type}`}>{item.type}</span>
                                    <span className="text-xs text-muted">{item.duration} min</span>
                                    <span className={`subject-badge ${item.subject?.toLowerCase()}`}>{item.subject}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Recommendations */}
                {plan?.recommendations && (
                    <div className="card space_mt_6">
                        <h3 className="space_mb_4"><Icon name="Star" size={16} /> AI Recommendations</h3>
                        <div className="flex flex-col gap-2">
                            {plan.recommendations.map((rec, i) => (
                                <div key={i} style={{ padding: '10px 14px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                                    {rec}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex flex-wrap gap-3 space_mt_6">
                    <a href="/test/configure" className="btn btn-primary"><Icon name="FileText" /> Start Practice Test</a>
                    <a href="/doubts" className="btn btn-secondary"><Icon name="Cpu" /> Ask a Doubt</a>
                </div>
            </div>
        </div>
    );
}
