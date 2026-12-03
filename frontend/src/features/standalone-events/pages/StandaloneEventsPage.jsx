import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Sparkles, 
  Calendar, 
  MapPin, 
  IndianRupee, 
  ArrowRight,
  MoreVertical,
  Trash2,
  ExternalLink,
  Ticket,
  Clock,
  Building2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import Dropdown from '../../../components/ui/Dropdown';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

export default function StandaloneEventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState(() => mockDb.getStandaloneEvents());
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Hackathon',
    date: '2026-11-20',
    time: '09:00 AM – 05:00 PM',
    venue: 'Aryabhatta Hall, NIT Calicut',
    status: 'Published',
    ticketPrice: 299,
    capacity: 200,
    description: ''
  });

  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.category && e.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.venue && e.venue.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      categoryFilter === 'ALL' ||
      e.category?.toUpperCase() === categoryFilter.toUpperCase() ||
      e.status?.toUpperCase() === categoryFilter.toUpperCase();

    return matchesSearch && matchesCategory;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const created = mockDb.createStandaloneEvent({
      ...formData,
      ticketPrice: Number(formData.ticketPrice),
      capacity: Number(formData.capacity),
    });
    setEvents(mockDb.getStandaloneEvents());
    setCreateModalOpen(false);
    setFormData({
      name: '',
      category: 'Hackathon',
      date: '2026-11-20',
      time: '09:00 AM – 05:00 PM',
      venue: 'Aryabhatta Hall, NIT Calicut',
      status: 'Published',
      ticketPrice: 299,
      capacity: 200,
      description: ''
    });
    navigate(`/app/standalone-events/${created.id}/overview`);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    mockDb.deleteStandaloneEvent(deleteTarget.id);
    setEvents(mockDb.getStandaloneEvents());
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Standalone Events
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Independent workshops, hackathons, and guest lectures with dedicated bank payout accounts.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setCreateModalOpen(true)}
        >
          Create Standalone Event
        </Button>
      </div>

      {/* Search Toolbar & Category Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search standalone events by name, category, or venue..."
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { label: 'All', value: 'ALL' },
            { label: 'Published', value: 'PUBLISHED' },
            { label: 'Hackathons', value: 'HACKATHON' },
            { label: 'Workshops', value: 'WORKSHOP' },
          ].map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                categoryFilter === cat.value
                  ? 'bg-[#163B78] text-white border-[#163B78] shadow-xs'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Listing Cards - STRICT: NO POSTER IMAGES */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No standalone events found"
          description={searchQuery ? 'No events matched your search filter.' : 'Create an independent event with dedicated bank payout routing.'}
          actionLabel="Create Standalone Event"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((item) => {
            const eventHref = `/app/standalone-events/${item.id}/overview`;
            const hasBankConfigured = Boolean(item.bankDetails?.bankName);

            return (
              <div
                key={item.id}
                onClick={() => navigate(eventHref)}
                className="bg-white border border-[#E5EAF1] rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Top Bar: Category Tag, Status & Action Menu */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                      {item.category || 'Standalone'}
                    </span>

                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <StatusBadge status={item.status} size="xs" />
                      
                      <Dropdown
                        items={[
                          {
                            label: 'View Event Overview',
                            icon: ExternalLink,
                            onClick: () => navigate(eventHref)
                          },
                          {
                            label: 'Manage Tickets',
                            icon: Ticket,
                            onClick: () => navigate(`/app/standalone-events/${item.id}/tickets`)
                          },
                          {
                            label: 'Event Settings & Bank',
                            icon: Building2,
                            onClick: () => navigate(`/app/standalone-events/${item.id}/settings`)
                          },
                          { divider: true },
                          {
                            label: 'Delete Event',
                            icon: Trash2,
                            danger: true,
                            onClick: () => setDeleteTarget(item)
                          }
                        ]}
                      />
                    </div>
                  </div>

                  {/* Event Title */}
                  <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Metadata: Date, Time & Venue */}
                  <div className="mt-3.5 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{formatDate(item.date)}</span>
                    </div>
                    {item.time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span>{item.time}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{item.venue}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Numerical Info & Dedicated Bank Status */}
                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2 text-left mb-3">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Tickets Sold</div>
                      <div className="text-sm font-extrabold text-[#111827]">
                        {item.metrics?.totalTicketsSold || item.ticketsSold || 0}
                        {item.capacity ? ` / ${item.capacity}` : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Revenue</div>
                      <div className="text-sm font-extrabold text-[#2563EB]">
                        {formatCurrency(item.metrics?.totalRevenue || item.revenue || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Bank Account Status Indicator */}
                  <div className="flex items-center justify-between pt-1 border-t border-slate-50 text-xs">
                    <div className="flex items-center gap-1.5">
                      {hasBankConfigured ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{item.bankDetails?.bankName}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          <span>Bank Setup Needed</span>
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] group-hover:translate-x-0.5 transition-all">
                      <span>Enter Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Standalone Event Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create Standalone Event"
        subtitle="Independent events possess their own tickets, orders, and bank payout settings."
      >
        <form onSubmit={handleCreate} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. National AI Bootcamp, 36hr Hackathon"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g. Hackathon, Workshop"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Timing / Schedule
              </label>
              <input
                type="text"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                placeholder="e.g. 09:00 AM – 05:00 PM"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Venue / Location
              </label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="e.g. Aryabhatta Hall, NIT Calicut"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Ticket Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={formData.ticketPrice}
                onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Total Capacity
              </label>
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Short description of the event, eligibility, or rules..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Standalone Event
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleteTarget?.name}?`}
        message="Are you sure you want to permanently delete this standalone event and all its tickets and orders?"
        confirmLabel="Yes, Delete Event"
        danger
      />
    </div>
  );
}