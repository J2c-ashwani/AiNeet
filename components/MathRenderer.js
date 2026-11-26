'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import 'katex/dist/katex.min.css';
import katex from 'katex';

const LazyMathMarkdown = dynamic(() => import('./MathMarkdown'), {
    ssr: false,
    loading: () => <span className="text-muted">Formatting formula...</span>,
});

let mhchemLoaded = false;

/**
 * MathRenderer - Renders Markdown and LaTeX ($...$ / $$...$$ / mhchem) with split chunks.
 * Supports both <MathRenderer>{text}</MathRenderer> and <MathRenderer content={text} markdown />.
 */
export default function MathRenderer({ children, content, markdown = false }) {
    const raw = content ?? children;
    const text = raw ? (typeof raw === 'string' ? raw : String(raw)) : '';
    const needsMhchem = text.includes('\\ce{');
    const [chemReady, setChemReady] = useState(mhchemLoaded);

    useEffect(() => {
        if (!markdown && needsMhchem && !mhchemLoaded) {
            import('katex/dist/contrib/mhchem.min.js')
                .then(() => {
                    mhchemLoaded = true;
                    setChemReady(true);
                })
                .catch(() => {});
        }
    }, [markdown, needsMhchem]);

    if (!raw) return null;

    if (markdown) {
        return <LazyMathMarkdown text={text} key={chemReady ? 'chem' : 'base'} />;
    }

    // Inline math + display math for compact question stems and options
    const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
    const parts = text.split(regex);

    return (
        <span className="math-wrapper" data-mhchem={chemReady ? '1' : '0'}>
            {parts.map((part, i) => {
                if (part.startsWith('$$') && part.endsWith('$$')) {
                    const latex = part.slice(2, -2);
                    try {
                        const html = katex.renderToString(latex, {
                            displayMode: true,
                            throwOnError: false,
                            strict: false,
                        });
                        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
                    } catch {
                        return <span key={i}>{part}</span>;
                    }
                }

                if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
                    const latex = part.slice(1, -1);
                    try {
                        const html = katex.renderToString(latex, {
                            displayMode: false,
                            throwOnError: false,
                            strict: false,
                        });
                        return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
                    } catch {
                        return <span key={i}>{part}</span>;
                    }
                }

                return <span key={i}>{part}</span>;
            })}
        </span>
    );
}
