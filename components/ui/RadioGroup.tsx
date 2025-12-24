import React from 'react';

interface Option {
    id: string;
    label: string;
    description?: string;
    value: string;
}

interface RadioGroupProps {
    label?: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    error?: string;
    name: string;
}

export function RadioGroup({ label, options, value, onChange, error, name }: RadioGroupProps) {
    return (
        <div className="flex flex-col gap-3">
            {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
            <div className="grid gap-3 sm:grid-cols-2">
                {options.map((option) => (
                    <label
                        key={option.id}
                        className={`
              relative flex cursor-pointer flex-col p-4 border rounded-lg hover:bg-gray-50 focus-within:ring-2 focus-within:ring-indigo-500
              ${value === option.value ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300'}
            `}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={(e) => onChange(e.target.value)}
                            className="sr-only"
                        />
                        <span className="font-medium text-gray-900">{option.label}</span>
                        {option.description && (
                            <span className="text-sm text-gray-500 mt-1">{option.description}</span>
                        )}
                    </label>
                ))}
            </div>
            {error && <span className="text-sm text-red-500">{error}</span>}
        </div>
    );
}
