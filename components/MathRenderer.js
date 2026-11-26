'use client';

import 'katex/dist/katex.min.css';
import 'katex/dist/contrib/mhchem.min.js';
import katex from 'katex';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

/**
 * MathRenderer - Renders Markdown and LaTeX ($...$ / $$...$$ / mhchem) cleanly.
 * Supports both <MathRenderer>{text}</MathRenderer> and <MathRenderer content={text} markdown />.
 */
export default function MathRenderer({ children, content, markdown = false }) {
    const raw = content ?? children;
    if (!raw) return null;
    const text = typeof raw === 'string' ? raw : String(raw);

    if (markdown) {
        return (
            <div className="math-markdown">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
                >
                    {text}
                </ReactMarkdown>
            </div>
        );
    }

    // Inline math + display math for compact question stems and options
    const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
    const parts = text.split(regex);

    return (
        <span className="math-wrapper">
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
