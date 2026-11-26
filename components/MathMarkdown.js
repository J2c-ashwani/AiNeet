'use client';

import 'katex/dist/katex.min.css';
import 'katex/dist/contrib/mhchem.min.js';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';

export default function MathMarkdown({ text }) {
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
