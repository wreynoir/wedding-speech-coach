import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, className = '', ...props }, ref) => {
        return (
            <label className="flex items-center gap-3 cursor-pointer">
                <input
                    type="checkbox"
                    ref={ref}
                    className={`h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 ${className}`}
                    {...props}
                />
                <span className="text-sm text-gray-700">{label}</span>
            </label>
        );
    }
);

Checkbox.displayName = 'Checkbox';
