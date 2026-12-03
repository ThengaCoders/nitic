import React from 'react';

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  trend,
  className = ''
}) {
  return (
    <div className={`p-4 sm:p-5 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs text-left ${className}`}>
      <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
        <span className="font-medium">{label}</span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
            {React.isValidElement(Icon) ? Icon : <Icon className="w-4 h-4" />}
          </div>
        )}
      </div>
      <div className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">{value}</div>
      {(subtext || trend) && (
        <div className="flex items-center gap-1.5 text-xs mt-1.5">
          {trend && (
            <span className={`font-semibold ${trend.positive ? 'text-emerald-600' : 'text-rose-600'}`}>
              {trend.value}
            </span>
          )}
          {subtext && <span className="text-[#64748B]">{subtext}</span>}
        </div>
      )}
    </div>
  );
}
