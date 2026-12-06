import React from 'react';

export const Select = React.forwardRef(({ className = '', style, ...props }, ref) => {
    return (
        <select
            ref={ref}
            className={`input ${className}`.trim()}
            style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-color)',
                ...style,
            }}
            {...props}
        />
    );
});
Select.displayName = 'Select';
