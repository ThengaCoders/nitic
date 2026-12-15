import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  ExternalLink,
  Tag,
  Trash2,
  Edit,
  Lock,
  ClipboardList,
  AlertCircle,
  Code2
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import {
  organizerKeys,
  useEditorFestQuery,
  useFestEventsQuery,
  useFestQuery
} from '../../../hooks/useOrganizerQueries';
import { festEventService } from '../../../services/festEventService';
import { formatCurrency } from '../../../utils/formatCurrency';
import {
  getEventCategoryLabel,
  getEventDisplayStatus,
  normalizeEventCategory,
  normalizeEventStatus,
  toDateTimeLocalValue
} from '../../../utils/statusUtils';
import EventFormFields from '../../../components/events/EventFormFields';
import RegistrationFormBuilder from '../../../components/events/RegistrationFormBuilder';
import RegistrationFormViewerModal from '../../../components/events/RegistrationFormViewerModal';
import EmbedCodeModal from '../../../components/events/EmbedCodeModal';
import {
  createDefaultEventFormData,
  prepareEventPayload
} from '../../../utils/eventFormUtils';
import StatusBadge from '../../../components/ui/StatusBadge';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import EmptyState from '../../../components/ui/EmptyState';
import Modal from '../../../components/ui/Modal';
import Dropdown from '../../../components/ui/Dropdown';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

export default function FestEventsPage() {
  const { festId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { currentUser } = useAuth();

  const isEditorRoute = location.pathname.startsWith('/app/editor/');
  const { data: ownerFest } = useFestQuery(festId, !isEditorRoute);
  const { data: editorFest } = useEditorFestQuery(festId, isEditorRoute);
  const fest = isEditorRoute ? editorFest : ownerFest;

  const isEditor =
    isEditorRoute || Boolean(fest && fest.ownerId && currentUser && fest.ownerId !== currentUser.id);

  const { data: events = [], isLoading } = useFestEventsQuery(festId);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteEventTarget, setDeleteEventTarget] = useState(null);
  const [editEventTarget, setEditEventTarget] = useState(null);
  const [formViewerEvent, setFormViewerEvent] = useState(null);
  const [embedCodeEvent, setEmbedCodeEvent] = useState(null);
  const [modalError, setModalError] = useState('');

  const [formData, setFormData] = useState(() =>
    createDefaultEventFormData({
      date: '2027-03-27',
      time: '09:00 AM – 05:00 PM',
      venue: 'Main Stage',
      capacity: 250
    })
  );

  const [editFormData, setEditFormData] = useState(() => createDefaultEventFormData());

  const createMutation = useMutation({
    mutationFn: (payload) => festEventService.createFestEvent(festId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.festEvents(festId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.fest(festId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.fests });
      setCreateModalOpen(false);
      setFormData(
        createDefaultEventFormData({
          date: '2027-03-27',
          time: '09:00 AM – 05:00 PM',
          venue: 'Main Stage',
          capacity: 250
        })
      );
    },
    onError: (err) => {
      setModalError(err?.message || 'Failed to create event.');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ eventId, payload }) =>
      festEventService.updateFestEvent(festId, eventId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.festEvents(festId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.fest(festId) });
      setEditEventTarget(null);
    },
    onError: (err) => {
      setModalError(err?.message || 'Failed to update event.');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (eventId) => festEventService.deleteFestEvent(festId, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.festEvents(festId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.fest(festId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.fests });
      setDeleteEventTarget(null);
    }
  });

  const handleOpenEditModal = (event) => {
    setModalError('');
    setEditEventTarget(event);
    setEditFormData(
      createDefaultEventFormData({
        name: event.name || '',
        category: normalizeEventCategory(event.category),
        date: event.date || '',
        time: event.time || '',
        venue: event.venue || '',
        ticketPrice: event.registrationFee ?? event.ticketPrice ?? 0,
        capacity: event.capacity || event.metrics?.capacity || 200,
        registrationStartAt: toDateTimeLocalValue(event.registrationStartAt),
        registrationEndAt: toDateTimeLocalValue(event.registrationEndAt),
        status: normalizeEventStatus(event.status),
        description: event.description || '',
        registrationFields: event.registrationFields || []
      })
    );
  };

  const filteredEvents = events.filter((e) => {
    const categoryLabel = getEventCategoryLabel(e.category);
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.category && e.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const displayStatus = getEventDisplayStatus(e);
    const matchesStatus =
      statusFilter === 'ALL' || displayStatus.toUpperCase() === statusFilter.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setModalError('');
    createMutation.mutate(prepareEventPayload(formData));
  };

  const handleUpdateEvent = (e) => {
    e.preventDefault();
    if (!editEventTarget || !editFormData.name.trim()) return;
    setModalError('');
    const payload = prepareEventPayload(editFormData);
    delete payload.registrationFields;
    updateMutation.mutate({ eventId: editEventTarget.id, payload });
  };

  const handleDeleteEvent = () => {
    if (!deleteEventTarget) return;
    deleteMutation.mutate(deleteEventTarget.id);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Events inside {fest?.name || 'Fest'}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {events.length} {events.length === 1 ? 'event' : 'events'}
            </span>
            {isEditor && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Editor Mode
              </span>
            )}
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            {isEditor
              ? 'You have Editor access to create, update, and manage sub-events for this fest.'
              : 'Manage sub-events, departmental competitions, pro-nites, and workshops.'}
          </p>
        </div>

        <Button
          variant="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setModalError('');
            setCreateModalOpen(true);
          }}
        >
          Create Event
        </Button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events by name or category..."
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { label: 'All', value: 'ALL' },
            { label: 'Open', value: 'OPEN' },
            { label: 'Published', value: 'PUBLISHED' },
            { label: 'Draft', value: 'DRAFT' },
            { label: 'Closed', value: 'CLOSED' },
            { label: 'Completed', value: 'COMPLETED' }
          ].map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-[#163B78] text-white border-[#163B78]'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 bg-white border border-[#E5EAF1] rounded-2xl text-center text-xs text-[#64748B]">
          Loading fest events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="No events found"
          description={
            searchQuery
              ? 'Try adjusting your search query or filter.'
              : 'Create your first sub-event in this fest.'
          }
          actionLabel="Create Event"
          onAction={() => {
            setModalError('');
            setCreateModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((item) => {
            const eventHref = `/app/fests/${festId}/events/${item.id}/overview`;

            const handleCardClick = () => {
              if (isEditor) {
                handleOpenEditModal(item);
              } else {
                navigate(eventHref);
              }
            };

            const dropdownItems = isEditor
              ? [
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
                    label: 'Edit Event Details',
                    icon: Edit,
                    onClick: () => handleOpenEditModal(item)
                  },
                  { divider: true },
                  {
                    label: 'Delete Event',
                    icon: Trash2,
                    danger: true,
                    onClick: () => setDeleteEventTarget(item)
                  }
                ]
              : [
                  {
                    label: 'Manage Event Workspace',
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
                    icon: Tag,
                    onClick: () => navigate(`/app/fests/${festId}/events/${item.id}/tickets`)
                  },
                  {
                    label: 'Edit Event Details',
                    icon: Edit,
                    onClick: () => handleOpenEditModal(item)
                  },
                  { divider: true },
                  {
                    label: 'Delete Event',
                    icon: Trash2,
                    danger: true,
                    onClick: () => setDeleteEventTarget(item)
                  }
                ];

            return (
              <div
                key={item.id}
                onClick={handleCardClick}
                className={`bg-white border border-[#E5EAF1] rounded-2xl p-5 transition-all flex flex-col justify-between group ${
                  isEditor
                    ? 'hover:border-slate-300 shadow-xs cursor-pointer'
                    : 'hover:border-blue-300 hover:shadow-md cursor-pointer'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      {getEventCategoryLabel(item.category)}
                    </span>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <StatusBadge status={getEventDisplayStatus(item)} size="xs" />
                      <Dropdown items={dropdownItems} />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
                    {item.name}
                  </h3>

                  <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{item.date || 'Date TBA'}</span>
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
                        {item.metrics?.ticketsSold || 0}
                        {item.capacity || item.metrics?.capacity
                          ? ` / ${item.capacity || item.metrics?.capacity}`
                          : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Revenue</div>
                      <div className="text-sm font-extrabold text-[#2563EB]">
                        {formatCurrency(item.metrics?.revenue || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50 gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFormViewerEvent(item);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-50 hover:bg-blue-50 text-[#64748B] hover:text-[#2563EB] border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <ClipboardList className="w-3 h-3" />
                        <span>View Form ({2 + (item.registrationFields?.length || 0)})</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEmbedCodeEvent(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-50 hover:bg-blue-50 text-[#64748B] hover:text-[#2563EB] border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3 h-3" />
                        <span>Generate Code</span>
                      </button>
                    </div>

                    {isEditor ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditModal(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-[#2563EB] hover:text-white text-[#111827] transition-colors cursor-pointer"
                      >
                        <Edit className="w-3 h-3" />
                        <span>Edit Details</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] group-hover:translate-x-0.5 transition-all">
                        <span>Manage Event</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Event Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title={`Create New Event in ${fest?.name || 'Fest'}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateEvent} className="space-y-4 text-left">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          <EventFormFields formData={formData} onChange={setFormData} />

          <RegistrationFormBuilder
            fields={formData.registrationFields || []}
            onChange={(registrationFields) => setFormData({ ...formData, registrationFields })}
          />

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Event Modal */}
      <Modal
        isOpen={!!editEventTarget}
        onClose={() => setEditEventTarget(null)}
        title={`Edit Event: ${editEventTarget?.name || ''}`}
      >
        <form onSubmit={handleUpdateEvent} className="space-y-4 text-left">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          <EventFormFields formData={editFormData} onChange={setEditFormData} isEdit />

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" type="button" onClick={() => setEditEventTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteEventTarget}
        onClose={() => setDeleteEventTarget(null)}
        onConfirm={handleDeleteEvent}
        title="Delete Sub-Event"
        description={`Are you sure you want to permanently delete "${deleteEventTarget?.name}"? All registered attendee tickets and configurations for this event will be removed.`}
        confirmText={deleteMutation.isPending ? 'Deleting...' : 'Delete Event'}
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
