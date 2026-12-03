import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, 
  MapPin, 
  Ticket, 
  ShoppingBag, 
  UserCheck, 
  IndianRupee, 
  Settings,
  Building2,
  ExternalLink,
  ChevronRight,
  Clock,
  Copy,
  Check
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import StatCard from '../../../components/ui/StatCard';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';

export default function StandaloneOverviewPage() {
  const { eventId } = useParams();
  const event = mockDb.getStandaloneEventById(eventId);
  const tickets = mockDb.getTicketsByEventId(eventId);
  const orders = mockDb.getOrdersByEventId(eventId);
  const attendees = mockDb.getAttendeesByEventId(eventId);
  const [copied, setCopied] = useState(false);

  const publicUrl = `nitic.in/events/${eventId}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(`https://${publicUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-100">
                {event?.category || 'Standalone Event'}
              </span>
              <StatusBadge status={event?.status || 'Published'} size="sm" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              {event?.name || 'Standalone Event Overview'}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] pt-1">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {event?.date ? formatDate(event.date) : 'Date TBA'}
              </span>
              {event?.time && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {event.time}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {event?.venue || 'Campus Venue'}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                <Building2 className="w-3.5 h-3.5" />
                {event?.bankDetails?.bankName ? `Direct Bank: ${event.bankDetails.bankName}` : 'Bank Setup Required'}
              </span>
            </div>

            {/* Public Link */}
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

          <div className="flex items-center gap-2.5">
            <Link to={`/app/standalone-events/${eventId}/settings`}>
              <Button variant="secondary" icon={Settings}>
                Event Settings & Bank
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Core Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tickets Sold"
          value={event?.metrics?.totalTicketsSold || attendees.length}
          subtext={`Capacity: ${event?.capacity || 200}`}
          icon={Ticket}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(event?.metrics?.totalRevenue || event?.revenue || 0)}
          subtext="Direct bank reconciliation"
          icon={IndianRupee}
        />
        <StatCard
          label="Total Orders"
          value={event?.metrics?.totalOrders || orders.length}
          subtext="Confirmed registrations"
          icon={ShoppingBag}
        />
        <StatCard
          label="Total Attendees"
          value={attendees.length}
          subtext="Digital passes issued"
          icon={UserCheck}
        />
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to={`/app/standalone-events/${eventId}/tickets`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-3">
              <Ticket className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Tickets & Pricing ({tickets.length})
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Manage ticket categories, pricing, registration limits, and early-bird passes.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>Manage Tickets</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to={`/app/standalone-events/${eventId}/orders`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Orders ({orders.length})
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Track transactions, buyer receipts, and payment statuses.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>View Orders</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to={`/app/standalone-events/${eventId}/attendees`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Attendees ({attendees.length})
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Inspect participant directory and export registered attendee lists.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>View Attendees</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  );
}