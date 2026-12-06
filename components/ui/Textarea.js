import React from 'react';

export const Textarea = React.forwardRef(({ className = '', style, ...props }, ref) => {
    return (
        <textarea
            ref={ref}
            className={`input ${className}`.trim()}
            style={{
                minHeight: '100px',
                resize: 'vertical',
                ...style,
            }}
            {...props}
        />
    );
});
Textarea.displayName = 'Textarea';
