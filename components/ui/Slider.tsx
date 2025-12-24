import React from 'react';

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    valueLabels?: Record<number, string>;
}

export function Slider({ label, valueLabels, className = '', min = 0, max = 100, ...props }: SliderProps) {
    const minVal = typeof min === 'string' ? parseFloat(min) : min;
    const maxVal = typeof max === 'string' ? parseFloat(max) : max;
    const range = maxVal - minVal;

    return (
        <div className="flex flex-col gap-2">
            {label && <label htmlFor={props.id} className="text-sm font-medium text-gray-700">{label}</label>}
            <input
                type="range"
                min={min}
                max={max}
                className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 ${className}`}
                {...props}
            />
            {valueLabels && (
                <div className="relative w-full text-xs text-gray-500">
                    {Object.entries(valueLabels).map(([val, text]) => {
                        const numVal = parseFloat(val);
                        const percentage = ((numVal - minVal) / range) * 100;
                        return (
                            <span
                                key={val}
                                className="absolute -translate-x-1/2"
                                style={{ left: `${percentage}%` }}
                            >
                                {text}
                            </span>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
