import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, ExternalLink, User, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';

export default function Header({ onOpenMobileMenu }) {
  const { currentUser, logout } = useAuth();
  const { title } = useWorkspace();
  const navigate = useNavigate();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = () => {
    setUserDropdownOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="h-16 bg-white border-b border-[#E5EAF1] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile Menu Trigger + Workspace Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-2 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-slate-100 md:hidden focus:outline-none"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-bold text-[#111827] tracking-tight truncate max-w-xs sm:max-w-md">
          {title}
        </h1>
      </div>

      {/* Right: Public Site Link & User Profile Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Link back to public landing page */}
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#64748B] hover:text-[#111827] hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-[#E5EAF1]"
          title="Visit Public Landing Page"
        >
          <span>Landing Page</span>
          <ExternalLink className="w-3 h-3" />
        </Link>

        {/* User Profile Avatar with Menu Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#163B78] text-white flex items-center justify-center font-bold text-xs ring-2 ring-white">
              {currentUser?.avatar || 'U'}
            </div>
          </button>

          {userDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-[#E5EAF1] shadow-xl py-2 z-40 text-left animate-in fade-in zoom-in-95 duration-100"
              onMouseLeave={() => setUserDropdownOpen(false)}
            >
              <div className="px-4 py-2 border-b border-[#E5EAF1]">
                <div className="text-xs font-bold text-[#111827]">{currentUser?.name}</div>
                <div className="text-[11px] text-[#64748B] truncate">{currentUser?.email}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">{currentUser?.organization}</div>
              </div>

              <div className="p-1">
                <Link
                  to="/app/account-settings"
                  onClick={() => setUserDropdownOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#111827] hover:bg-slate-50 rounded-lg"
                >
                  <User className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Account Settings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
