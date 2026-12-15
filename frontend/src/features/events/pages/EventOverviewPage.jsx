import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Ticket,
  ShoppingBag,
  UserCheck,
  IndianRupee,
  Building2,
  ChevronRight,
  ClipboardList,
  Code2
} from 'lucide-react';
import {
  useFestEventAttendeesQuery,
  useFestEventOrdersQuery,
  useFestEventQuery,
  useFestQuery
} from '../../../hooks/useOrganizerQueries';
import { formatCurrency } from '../../../utils/formatCurrency';
import { getEventCategoryLabel, getEventDisplayStatus } from '../../../utils/statusUtils';
import RegistrationFormViewerModal from '../../../components/events/RegistrationFormViewerModal';
import EmbedCodeModal from '../../../components/events/EmbedCodeModal';
import StatCard from '../../../components/ui/StatCard';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';

export default function EventOverviewPage() {
  const { festId, eventId } = useParams();
  const [formViewerOpen, setFormViewerOpen] = useState(false);
  const [embedCodeOpen, setEmbedCodeOpen] = useState(false);

  const { data: fest } = useFestQuery(festId);
  const { data: event, isLoading } = useFestEventQuery(festId, eventId);
  const { data: orders = [] } = useFestEventOrdersQuery(festId, eventId);
  const { data: attendees = [] } = useFestEventAttendeesQuery(festId, eventId);

  if (isLoading) {
    return (
      <div className="p-8 bg-white border border-[#E5EAF1] rounded-2xl text-center text-xs text-[#64748B]">
        Loading event overview...
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                {getEventCategoryLabel(event?.category)}
              </span>
              <StatusBadge status={getEventDisplayStatus(event)} />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              {event?.name || 'Event Overview'}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] mt-2">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {event?.date || 'Date TBA'}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {event?.venue || 'Campus Venue'}
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                Part of{' '}
                <Link
                  to={`/app/fests/${festId}/overview`}
                  className="text-[#2563EB] font-bold hover:underline"
                >
                  {fest?.name}
                </Link>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              icon={Code2}
              onClick={() => setEmbedCodeOpen(true)}
            >
              Generate Code
            </Button>
            <Button
              type="button"
              variant="secondary"
              icon={ClipboardList}
              onClick={() => setFormViewerOpen(true)}
            >
              View Form ({2 + (event?.registrationFields?.length || 0)})
            </Button>
            <Link to={`/app/fests/${festId}/events`}>
              <Button variant="secondary">Back to Fest Events</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Financial & Banking Inheritance Banner */}
      <div className="p-4 bg-blue-50/70 border border-blue-200/80 rounded-2xl text-xs text-blue-900 flex items-start gap-3">
        <Building2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Inherited Banking & Payouts:</span> This child event has no independent bank account and routes all ticket sales into the bank account configured for{' '}
          <strong className="font-semibold">{fest?.name || 'parent fest'}</strong>{' '}
          {fest?.bankDetails?.bankName
            ? `(${fest.bankDetails.bankName} - ${fest.bankDetails.accountNumber})`
            : '(not configured yet)'}
          .
        </div>
      </div>

      {/* 4 Core Metrics for Event */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tickets Sold"
          value={event?.metrics?.ticketsSold ?? attendees.length}
          subtext={`Capacity: ${event?.capacity || 'Unlimited'}`}
          icon={Ticket}
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(event?.metrics?.revenue || 0)}
          subtext="Reconciled to parent fest"
          icon={IndianRupee}
        />
        <StatCard
          label="Total Orders"
          value={event?.metrics?.ordersCount ?? orders.length}
          subtext="Completed bookings"
          icon={ShoppingBag}
        />
        <StatCard
          label="Attendees"
          value={attendees.length}
          subtext="Confirmed passes"
          icon={UserCheck}
        />
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to={`/app/fests/${festId}/events/${eventId}/tickets`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-3">
              <Ticket className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Ticket Tiers & Pricing
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Registration fee is currently {formatCurrency(event?.registrationFee || 0)}. Tier management UI preview.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>Open Tickets</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to={`/app/fests/${festId}/events/${eventId}/orders`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Event Orders ({orders.length})
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Inspect transaction records, customer receipts, and individual payments.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>View Orders</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to={`/app/fests/${festId}/events/${eventId}/attendees`}
          className="p-5 bg-white border border-[#E5EAF1] rounded-2xl hover:border-blue-300 hover:shadow-md transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-[#111827] group-hover:text-[#2563EB] transition-colors">
              Registered Attendees ({attendees.length})
            </h4>
            <p className="text-xs text-[#64748B] mt-1">
              Verify participant ticket codes and export attendee records.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-xs font-semibold text-[#2563EB]">
            <span>Attendee List</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      <RegistrationFormViewerModal
        isOpen={formViewerOpen}
        onClose={() => setFormViewerOpen(false)}
        event={event}
      />

      <EmbedCodeModal
        isOpen={embedCodeOpen}
        onClose={() => setEmbedCodeOpen(false)}
        event={event}
      />
    </div>
  );
}
