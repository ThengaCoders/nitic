import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

export default function Breadcrumbs() {
  const { breadcrumbs } = useWorkspace();

  if (!breadcrumbs || breadcrumbs.length <= 1) return null;

  return (
    <nav className="flex items-center space-x-2 text-xs text-[#64748B] mb-4 overflow-x-auto whitespace-nowrap pb-1">
      {breadcrumbs.map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;

        return (
          <React.Fragment key={idx}>
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
            {crumb.path && !isLast ? (
              <Link
                to={crumb.path}
                className="hover:text-[#2563EB] transition-colors font-medium truncate max-w-[160px]"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className={`truncate max-w-[200px] ${isLast ? 'font-semibold text-[#111827]' : ''}`}>
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
