import React from 'react';

export default function Badge({ children, variant = 'slate', size = 'sm', className = '' }) {
  const variants = {
    blue: 'bg-blue-50 text-[#2563EB] border-blue-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
    slate: 'bg-slate-100 text-[#64748B] border-slate-200'
  };

  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5',
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1'
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${variants[variant] || variants.slate} ${sizes[size] || sizes.sm} ${className}`}
    >
      {children}
    </span>
  );
}
