import React from 'react';
import Button from './Button';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = ''
}) {
  return (
    <div className={`p-8 sm:p-12 text-center rounded-2xl border border-dashed border-[#E5EAF1] bg-[#F8FAFC] ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5EAF1] text-[#2563EB] flex items-center justify-center mx-auto mb-3 shadow-xs">
          {React.isValidElement(Icon) ? Icon : <Icon className="w-6 h-6 stroke-[1.75]" />}
        </div>
      )}
      <h3 className="text-base font-bold text-[#111827]">{title}</h3>
      {description && <p className="text-xs sm:text-sm text-[#64748B] max-w-sm mx-auto mt-1 leading-relaxed">{description}</p>}
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
