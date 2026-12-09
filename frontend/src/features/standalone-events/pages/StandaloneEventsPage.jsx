import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Calendar,
  MapPin,
  ArrowRight,
  Trash2,
  ExternalLink,
  Ticket,
  Clock,
  Building2,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  Code2
} from 'lucide-react';
import { organizerKeys, useStandaloneEventsQuery } from '../../../hooks/useOrganizerQueries';
import { standaloneEventService } from '../../../services/standaloneEventService';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import { EVENT_CATEGORY } from '../../../utils/constants';
import {
  getEventCategoryLabel,
  getEventDisplayStatus,
  normalizeEventCategory
} from '../../../utils/statusUtils';
import EventFormFields from '../../../components/events/EventFormFields';
import RegistrationFormBuilder from '../../../components/events/RegistrationFormBuilder';
import RegistrationFormViewerModal from '../../../components/events/RegistrationFormViewerModal';
import EmbedCodeModal from '../../../components/events/EmbedCodeModal';
import { createDefaultEventFormData, prepareEventPayload } from '../../../utils/eventFormUtils';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import Dropdown from '../../../components/ui/Dropdown';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

export default function StandaloneEventsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: events = [], isLoading } = useStandaloneEventsQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formViewerEvent, setFormViewerEvent] = useState(null);
  const [embedCodeEvent, setEmbedCodeEvent] = useState(null);
  const [createError, setCreateError] = useState('');

  const [formData, setFormData] = useState(() =>
    createDefaultEventFormData({
      date: '2026-11-20',
      time: '09:00 AM – 05:00 PM',
      venue: 'Aryabhatta Hall, NIT Calicut',
      ticketPrice: 299
    })
  );

  const createMutation = useMutation({
    mutationFn: standaloneEventService.createStandaloneEvent,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvents });
      setCreateModalOpen(false);
      setFormData(
        createDefaultEventFormData({
          date: '2026-11-20',
          time: '09:00 AM – 05:00 PM',
          venue: 'Aryabhatta Hall, NIT Calicut',
          ticketPrice: 299
        })
      );
      navigate(`/app/standalone-events/${created.id}/overview`);
    },
    onError: (err) => {
      setCreateError(err?.message || 'Failed to create standalone event.');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: standaloneEventService.deleteStandaloneEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvents });
      setDeleteTarget(null);
    }
  });

  const filteredEvents = events.filter((e) => {
    const categoryLabel = getEventCategoryLabel(e.category);
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.venue && e.venue.toLowerCase().includes(searchQuery.toLowerCase()));

    const displayStatus = getEventDisplayStatus(e);
    const matchesCategory =
      categoryFilter === 'ALL' ||
      normalizeEventCategory(e.category) === categoryFilter ||
      displayStatus.toUpperCase() === categoryFilter.toUpperCase();

    return matchesSearch && matchesCategory;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setCreateError('');
    createMutation.mutate(prepareEventPayload(formData));
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
  };

  return (
    <div className="space-y-6 text-left">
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
          onClick={() => {
            setCreateError('');
            setCreateModalOpen(true);
          }}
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
            { label: 'Open', value: 'OPEN' },
            { label: 'Published', value: 'PUBLISHED' },
            { label: 'Draft', value: 'DRAFT' },
            { label: 'Closed', value: 'CLOSED' },
            { label: 'Completed', value: 'COMPLETED' },
            { label: 'Hackathons', value: EVENT_CATEGORY.HACKATHONS },
            { label: 'Workshops', value: EVENT_CATEGORY.WORKSHOPS },
            { label: 'Others', value: EVENT_CATEGORY.OTHERS }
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

      {isLoading ? (
        <div className="p-8 bg-white border border-[#E5EAF1] rounded-2xl text-center text-xs text-[#64748B]">
          Loading standalone events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="No standalone events found"
          description={
            searchQuery
              ? 'No events matched your search filter.'
              : 'Create an independent event with dedicated bank payout routing.'
          }
          actionLabel="Create Standalone Event"
          onAction={() => {
            setCreateError('');
            setCreateModalOpen(true);
          }}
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
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                      {getEventCategoryLabel(item.category)}
                    </span>

                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <StatusBadge status={getEventDisplayStatus(item)} size="xs" />

                      <Dropdown
                        items={[
                          {
                            label: 'View Event Overview',
                            icon: ExternalLink,
                            onClick: () => navigate(eventHref)
                          },
                          {
                            label: 'View Registration Form',
                            icon: ClipboardList,
                            onClick: () => setFormViewerEvent(item)
                          },
                          {
                            label: 'Generate Code',
                            icon: Code2,
                            onClick: () => setEmbedCodeEvent(item)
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

                  <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="mt-3.5 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{item.date ? formatDate(item.date) : 'Date TBA'}</span>
                    </div>
                    {item.time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span>{item.time}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{item.venue || 'Campus Venue'}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2 text-left mb-3">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Tickets Sold</div>
                      <div className="text-sm font-extrabold text-[#111827]">
                        {item.metrics?.totalTicketsSold || 0}
                        {item.capacity ? ` / ${item.capacity}` : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Revenue</div>
                      <div className="text-sm font-extrabold text-[#2563EB]">
                        {formatCurrency(item.metrics?.totalRevenue || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50 text-xs gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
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

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFormViewerEvent(item);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-[#2563EB] bg-slate-50 hover:bg-blue-50 px-2 py-0.5 rounded border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <ClipboardList className="w-3 h-3" />
                        <span>Form ({2 + (item.registrationFields?.length || 0)})</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEmbedCodeEvent(item);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-[#2563EB] bg-slate-50 hover:bg-blue-50 px-2 py-0.5 rounded border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3 h-3" />
                        <span>Generate Code</span>
                      </button>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] group-hover:translate-x-0.5 transition-all shrink-0">
                      <span>Enter</span>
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
        description="Independent events possess their own tickets, orders, and bank payout settings."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-left">
          {createError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{createError}</span>
            </div>
          )}

          <EventFormFields formData={formData} onChange={setFormData} />

          <RegistrationFormBuilder
            fields={formData.registrationFields || []}
            onChange={(registrationFields) => setFormData({ ...formData, registrationFields })}
          />

          <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Standalone Event'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleteTarget?.name || 'Event'}?`}
        description="Are you sure you want to permanently delete this standalone event and all its registrations and orders?"
        confirmText={deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete Event'}
        isLoading={deleteMutation.isPending}
      />

      {/* Read-only Form Structure Viewer */}
      <RegistrationFormViewerModal
        isOpen={!!formViewerEvent}
        onClose={() => setFormViewerEvent(null)}
        event={formViewerEvent}
      />

      {/* Embed Widget Code Snippet Modal */}
      <EmbedCodeModal
        isOpen={!!embedCodeEvent}
        onClose={() => setEmbedCodeEvent(null)}
        event={embedCodeEvent}
      />
    </div>
  );
}
