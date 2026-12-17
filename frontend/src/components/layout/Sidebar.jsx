import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Sparkles, 
  Users, 
  Settings, 
  ArrowLeft, 
  Ticket, 
  ShoppingBag, 
  UserCheck, 
  ScanLine
} from 'lucide-react';
import niticLogo from '../../assets/nitic.svg';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { WORKSPACE_TYPES } from '../../utils/constants';

export default function Sidebar({ onCloseMobile }) {
  const { type, fest, event } = useWorkspace();
  const { currentUser } = useAuth();

  const handleNavClick = () => {
    if (onCloseMobile) onCloseMobile();
  };

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#2563EB] text-white shadow-xs'
        : 'text-[#64748B] hover:text-[#111827] hover:bg-slate-100/80'
    }`;

  // Mode 1: Editor Access Fest View (When managing a fest where the user is an invited editor, not owner)
  if (type === WORKSPACE_TYPES.EDITOR_FEST || (fest && fest.ownerId && fest.ownerId !== currentUser?.id)) {
    return (
      <aside className="w-64 h-full bg-white border-r border-[#E5EAF1] flex flex-col justify-between p-4">
        <div className="space-y-6">
          {/* Logo */}
          <Link to="/app/dashboard" className="flex items-center gap-2.5 px-2">
            <img src={niticLogo} alt="NITIC" className="w-7 h-7 object-contain" />
            <span className="font-extrabold text-xl tracking-tight text-[#111827]">NITIC</span>
          </Link>

          {/* Current Fest Context Pill */}
          <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB] mb-1">
              Editor Workspace
            </div>
            <div className="text-sm font-bold text-[#111827] truncate">{fest?.name || 'Fest'}</div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Events Management Only</div>

            <Link
              to="/app/editor-access"
              onClick={handleNavClick}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#2563EB] hover:text-[#1d4ed8] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Editor Access</span>
            </Link>
          </div>

          {/* Navigation for Editor: Events only */}
          <nav className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
              Management
            </div>
            <NavLink
              to={`/app/editor/fests/${fest?.id}/events`}
              className={navItemClass}
              onClick={handleNavClick}
            >
              <Calendar className="w-4 h-4" />
              <span>Events</span>
            </NavLink>
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border border-slate-200/60 rounded-xl text-left">
          <div className="text-[11px] font-bold text-[#111827] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Editor Access</span>
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5 truncate">Logged in as {currentUser?.name || 'Editor'}</div>
        </div>
      </aside>
    );
  }

  // Mode 2: Child Event Workspace
  if (type === WORKSPACE_TYPES.CHILD_EVENT && fest && event) {
    return (
      <aside className="w-64 h-full bg-white border-r border-[#E5EAF1] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <Link to="/app/dashboard" className="flex items-center gap-2.5 px-2">
            <img src={niticLogo} alt="NITIC" className="w-7 h-7 object-contain" />
            <span className="font-extrabold text-xl tracking-tight text-[#111827]">NITIC</span>
          </Link>

          {/* Context box */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-0.5">
              Child Event
            </div>
            <div className="text-sm font-bold text-[#111827] truncate">{event.name}</div>
            <div className="text-[11px] text-[#64748B] truncate mt-0.5">Part of {fest.name}</div>

            <Link
              to={`/app/fests/${fest.id}/events`}
              onClick={handleNavClick}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#2563EB] hover:text-[#1d4ed8] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Fest Events</span>
            </Link>
          </div>

          <nav className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
              Event Workspace
            </div>
            <NavLink
              to={`/app/fests/${fest.id}/events/${event.id}/overview`}
              className={navItemClass}
              onClick={handleNavClick}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </NavLink>
            <NavLink
              to={`/app/fests/${fest.id}/events/${event.id}/tickets`}
              className={navItemClass}
              onClick={handleNavClick}
            >
              <Ticket className="w-4 h-4" />
              <span>Tickets</span>
            </NavLink>
            <NavLink
              to={`/app/fests/${fest.id}/events/${event.id}/orders`}
              className={navItemClass}
              onClick={handleNavClick}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Orders</span>
            </NavLink>
            <NavLink
              to={`/app/fests/${fest.id}/events/${event.id}/attendees`}
              className={navItemClass}
              onClick={handleNavClick}
            >
              <UserCheck className="w-4 h-4" />
              <span>Attendees</span>
            </NavLink>
          </nav>
        </div>

        <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl text-[11px] text-[#64748B] text-left">
          Inherits bank & payment configuration from <span className="font-semibold text-[#111827]">{fest.name}</span>.
        </div>
      </aside>
    );
  }

  // Mode 3: Fest Workspace (Overview, Events, Orders, Attendees, Team, Settings)
  if (type === WORKSPACE_TYPES.FEST && fest) {
    return (
      <aside className="w-64 h-full bg-white border-r border-[#E5EAF1] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <Link to="/app/dashboard" className="flex items-center gap-2.5 px-2">
            <img src={niticLogo} alt="NITIC" className="w-7 h-7 object-contain" />
            <span className="font-extrabold text-xl tracking-tight text-[#111827]">NITIC</span>
          </Link>

          {/* Fest Context box */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB] mb-0.5">
              Fest Workspace
            </div>
            <div className="text-sm font-bold text-[#111827] truncate">{fest.name}</div>
            <div className="text-[11px] text-[#64748B] truncate mt-0.5">{fest.tagline}</div>

            <Link
              to="/app/fests"
              onClick={handleNavClick}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#2563EB] hover:text-[#1d4ed8] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Fests</span>
            </Link>
          </div>

          {/* Fest Navigation */}
          <nav className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
              Fest Management
            </div>
            <NavLink to={`/app/fests/${fest.id}/overview`} className={navItemClass} onClick={handleNavClick}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/events`} className={navItemClass} onClick={handleNavClick}>
              <Calendar className="w-4 h-4" />
              <span>Events</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/orders`} className={navItemClass} onClick={handleNavClick}>
              <ShoppingBag className="w-4 h-4" />
              <span>Orders</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/attendees`} className={navItemClass} onClick={handleNavClick}>
              <UserCheck className="w-4 h-4" />
              <span>Attendees</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/team`} className={navItemClass} onClick={handleNavClick}>
              <Users className="w-4 h-4" />
              <span>Team Settings</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/check-in`} className={navItemClass} onClick={handleNavClick}>
              <ScanLine className="w-4 h-4" />
              <span>Gate Check-in</span>
            </NavLink>
            <NavLink to={`/app/fests/${fest.id}/settings`} className={navItemClass} onClick={handleNavClick}>
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>
          </nav>
        </div>

        <div className="text-[11px] text-[#64748B] px-2 text-left">
          NITIC Fest OS • {fest.bankDetails?.bankName ? `${fest.bankDetails.bankName} Linked` : 'Bank Setup Pending'}
        </div>
      </aside>
    );
  }

  // Mode 4: Standalone Event Workspace
  if (type === WORKSPACE_TYPES.STANDALONE_EVENT && event) {
    return (
      <aside className="w-64 h-full bg-white border-r border-[#E5EAF1] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <Link to="/app/dashboard" className="flex items-center gap-2.5 px-2">
            <img src={niticLogo} alt="NITIC" className="w-7 h-7 object-contain" />
            <span className="font-extrabold text-xl tracking-tight text-[#111827]">NITIC</span>
          </Link>

          <div className="p-3 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-left">
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600 mb-0.5">
              Standalone Event
            </div>
            <div className="text-sm font-bold text-[#111827] truncate">{event.name}</div>
            <div className="text-[11px] text-[#64748B] mt-0.5">{event.date}</div>

            <Link
              to="/app/standalone-events"
              onClick={handleNavClick}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#2563EB] hover:text-[#1d4ed8] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Standalone Events</span>
            </Link>
          </div>

          <nav className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
              Event Management
            </div>
            <NavLink to={`/app/standalone-events/${event.id}/overview`} className={navItemClass} onClick={handleNavClick}>
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview</span>
            </NavLink>
            <NavLink to={`/app/standalone-events/${event.id}/tickets`} className={navItemClass} onClick={handleNavClick}>
              <Ticket className="w-4 h-4" />
              <span>Tickets</span>
            </NavLink>
            <NavLink to={`/app/standalone-events/${event.id}/orders`} className={navItemClass} onClick={handleNavClick}>
              <ShoppingBag className="w-4 h-4" />
              <span>Orders</span>
            </NavLink>
            <NavLink to={`/app/standalone-events/${event.id}/attendees`} className={navItemClass} onClick={handleNavClick}>
              <UserCheck className="w-4 h-4" />
              <span>Attendees</span>
            </NavLink>
            <NavLink to={`/app/standalone-events/${event.id}/check-in`} className={navItemClass} onClick={handleNavClick}>
              <ScanLine className="w-4 h-4" />
              <span>Gate Check-in</span>
            </NavLink>
            <NavLink to={`/app/standalone-events/${event.id}/settings`} className={navItemClass} onClick={handleNavClick}>
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>
          </nav>
        </div>

        <div className="text-[11px] text-[#64748B] px-2 text-left">
          Independent Event Workspace
        </div>
      </aside>
    );
  }

  // Mode 5: Account Workspace (Default for all users)
  return (
    <aside className="w-64 h-full bg-white border-r border-[#E5EAF1] flex flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 px-2 group">
          <img src={niticLogo} alt="NITIC" className="w-7 h-7 object-contain group-hover:scale-105 transition-transform" />
          <span className="font-extrabold text-xl tracking-tight text-[#111827]">NITIC</span>
        </Link>

        {/* Account Sidebar Navigation */}
        <nav className="space-y-1">
          <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
            Workspace
          </div>

          <NavLink to="/app/dashboard" className={navItemClass} onClick={handleNavClick}>
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/app/fests" className={navItemClass} onClick={handleNavClick}>
            <Calendar className="w-4 h-4" />
            <span>Fests</span>
          </NavLink>
          <NavLink to="/app/standalone-events" className={navItemClass} onClick={handleNavClick}>
            <Sparkles className="w-4 h-4" />
            <span>Standalone Events</span>
          </NavLink>
          <NavLink to="/app/editor-access" className={navItemClass} onClick={handleNavClick}>
            <Users className="w-4 h-4" />
            <span>Editor Access</span>
          </NavLink>
          <NavLink to="/app/account-settings" className={navItemClass} onClick={handleNavClick}>
            <Settings className="w-4 h-4" />
            <span>Account Settings</span>
          </NavLink>
        </nav>
      </div>

      {/* Account Info Card */}
      <div className="p-3 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-left">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-bold text-xs shrink-0">
            {currentUser?.avatar || 'U'}
          </div>
          <div className="overflow-hidden min-w-0">
            <div className="text-xs font-bold text-[#111827] truncate">{currentUser?.name}</div>
            <div className="text-[10px] text-[#64748B] truncate">{currentUser?.email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
