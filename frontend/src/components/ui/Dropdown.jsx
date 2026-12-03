import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';

export default function Dropdown({
  trigger,
  items = [],
  children,
  align = 'right'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger || (
          <button
            type="button"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-slate-100 transition-colors focus:outline-none"
            aria-label="Options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          className={`absolute z-30 mt-1 w-48 rounded-xl bg-white border border-[#E5EAF1] shadow-lg py-1 text-xs focus:outline-none animate-in fade-in zoom-in-95 duration-100 ${
            align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
          }`}
          onClick={() => setIsOpen(false)}
        >
          {items && items.length > 0 ? (
            items.map((item, index) => {
              if (item.divider) {
                return <div key={index} className="my-1 border-t border-[#E5EAF1]" />;
              }

              const Icon = item.icon;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(false);
                    if (item.onClick) item.onClick();
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-left font-medium transition-colors ${
                    item.danger
                      ? 'text-rose-600 hover:bg-rose-50'
                      : 'text-[#111827] hover:bg-slate-50'
                  }`}
                >
                  {Icon && (
                    React.isValidElement(Icon) ? Icon : <Icon className="w-4 h-4 text-current opacity-70" />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })
          ) : (
            children
          )}
        </div>
      )}
    </div>
  );
}
