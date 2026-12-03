import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Ticket, 
  CreditCard, 
  ShoppingBag, 
  Users, 
  Calendar, 
  ChevronRight, 
  ArrowRight, 
  Clock, 
  Building,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Layers
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDateRange, formatDate } from '../../../utils/formatDate';
import StatCard from '../../../components/ui/StatCard';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';

export default function FestOverviewPage() {
  const { festId } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const fest = mockDb.getFestById(festId);
  const childEvents = mockDb.getChildEvents(festId);
  const orders = mockDb.getOrdersByFestId(festId);
  const attendees = mockDb.getAttendeesByFestId(festId);

  if (!fest) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#E5EAF1]">
        <h3 className="text-base font-bold text-[#111827]">Fest Not Found</h3>
        <p className="text-xs text-[#64748B] mt-1">The requested fest workspace does not exist or has been removed.</p>
        <Button variant="primary" className="mt-4" onClick={() => navigate('/app/fests')}>
          Back to Fests
        </Button>
      </div>
    );
  }

  // Calculate live aggregate metrics across events
  const totalRevenue = fest.metrics?.totalRevenue || 0;
  const totalTicketsSold = fest.metrics?.totalTicketsSold || attendees.length;
  const totalOrdersCount = fest.metrics?.totalOrders || orders.length;
  const totalAttendeesCount = fest.metrics?.totalAttendees || attendees.length;

  const publicUrl = `nitic.in/fests/${fest.slug || fest.id}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(`https://${publicUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-8 text-left">
      {/* Fest Header Banner */}
      <div className="p-6 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-extrabold text-[#111827] tracking-tight">{fest.name}</h2>
            <StatusBadge status={fest.status} size="sm" />
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">{fest.tagline}</p>
          
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] pt-1">
            <span>📅 {formatDateRange(fest.startDate, fest.endDate)}</span>
            <span>📍 {fest.venue}</span>
            <span>🏦 Bank: {fest.bankDetails?.bankName} ({fest.bankDetails?.accountNumber})</span>
          </div>

          {/* Public Booking Link with Copy Button */}
          <div className="flex items-center gap-2 pt-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Public Link:</span>
            <span className="font-mono text-xs text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
              {publicUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-[#111827] hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => navigate(`/app/fests/${fest.id}/events`)}
        >
          Add Event
        </Button>
      </div>

      {/* 5 Core Numeric Performance Metrics */}
      <div>
        <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider mb-3">
          Fest Performance Summary
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
          <StatCard
            label="Total Tickets Sold"
            value={totalTicketsSold.toLocaleString()}
            subtext="Across all sub-events"
            icon={Ticket}
          />
          <StatCard
            label="Gross Revenue"
            value={formatCurrency(totalRevenue)}
            subtext="Reconciled to fest bank"
            icon={CreditCard}
          />
          <StatCard
            label="Total Orders"
            value={totalOrdersCount.toLocaleString()}
            subtext="Confirmed transactions"
            icon={ShoppingBag}
          />
          <StatCard
            label="Total Attendees"
            value={totalAttendeesCount.toLocaleString()}
            subtext="Unique registrations"
            icon={Users}
          />
          <StatCard
            label="Active Events"
            value={childEvents.length}
            subtext="Clubs participating"
            icon={Calendar}
          />
        </div>
      </div>

      {/* Latest Added Events & Quick Navigation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Child Events Section (Span 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#111827]">
              Sub-Events in this Fest ({childEvents.length})
            </h3>
            <Link
              to={`/app/fests/${fest.id}/events`}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage all events →
            </Link>
          </div>

          <div className="space-y-3">
            {childEvents.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                onClick={() => navigate(`/app/fests/${fest.id}/events/${ev.id}/overview`)}
                className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs hover:border-[#2563EB]/40 transition-all cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                      {ev.name}
                    </span>
                    <span className="text-[10px] font-semibold bg-slate-100 text-[#64748B] px-1.5 py-0.5 rounded border border-slate-200">
                      {ev.club || 'Club'}
                    </span>
                    <StatusBadge status={ev.status} size="xs" />
                  </div>
                  <div className="text-xs text-[#64748B] mt-1">
                    {formatDate(ev.date)} • {ev.venue}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-[#111827]">
                    {ev.metrics?.ticketsSold || 0} / {ev.metrics?.capacity || 0}
                  </div>
                  <div className="text-[10px] text-emerald-600 font-medium">
                    {formatCurrency(ev.metrics?.revenue || 0)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Workspace Navigators (Span 5) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-base font-bold text-[#111827]">Fest Navigation</h3>
          
          <div className="grid grid-cols-1 gap-2.5">
            <Link
              to={`/app/fests/${fest.id}/events`}
              className="p-3.5 bg-white rounded-xl border border-[#E5EAF1] hover:bg-slate-50 flex items-center justify-between text-xs font-semibold text-[#111827] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span>Events Management ({childEvents.length})</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/fests/${fest.id}/orders`}
              className="p-3.5 bg-white rounded-xl border border-[#E5EAF1] hover:bg-slate-50 flex items-center justify-between text-xs font-semibold text-[#111827] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#2563EB]" />
                <span>View Fest Orders ({orders.length})</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/fests/${fest.id}/attendees`}
              className="p-3.5 bg-white rounded-xl border border-[#E5EAF1] hover:bg-slate-50 flex items-center justify-between text-xs font-semibold text-[#111827] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[#2563EB]" />
                <span>View Fest Attendees ({attendees.length})</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/fests/${fest.id}/team`}
              className="p-3.5 bg-white rounded-xl border border-[#E5EAF1] hover:bg-slate-50 flex items-center justify-between text-xs font-semibold text-[#111827] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-purple-600" />
                <span>Manage Team & Editor Invites</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              to={`/app/fests/${fest.id}/settings`}
              className="p-3.5 bg-white rounded-xl border border-[#E5EAF1] hover:bg-slate-50 flex items-center justify-between text-xs font-semibold text-[#111827] transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Fest Bank Account & Payouts</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}