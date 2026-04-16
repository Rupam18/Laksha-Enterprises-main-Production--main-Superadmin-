import React from 'react';

const RANGES = [
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: '6 Months', value: '6m' },
  { label: '1 Year', value: '1y' },
];

const DateFilter = ({ value, onChange }) => (
  <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
    {RANGES.map(r => (
      <button
        key={r.value}
        onClick={() => onChange(r.value)}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
          value === r.value
            ? 'bg-[#fdbd0a] text-[#601e00] shadow-sm'
            : 'text-gray-500 hover:text-gray-700 hover:bg-white'
        }`}
      >
        {r.label}
      </button>
    ))}
  </div>
);

export default DateFilter;
