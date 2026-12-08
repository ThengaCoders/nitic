import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles,
  Plus,
  Clock,
  Layers,
  ChevronRight,
  UserCheck,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import {
  organizerKeys,
  useEditorFestsQuery,
  useOwnedFestsQuery,
  useStandaloneEventsQuery
} from '../../../hooks/useOrganizerQueries';
import { festService } from '../../../services/festService';
import { standaloneEventService } from '../../../services/standaloneEventService';
import { formatDateRange, formatDate } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import { getEventDisplayStatus, getFestStatus, sortFestsByStatusAndDate } from '../../../utils/statusUtils';
import EventFormFields from '../../../components/events/EventFormFields';
import RegistrationFormBuilder from '../../../components/events/RegistrationFormBuilder';
import { createDefaultEventFormData, prepareEventPayload } from '../../../utils/eventFormUtils';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import Modal from '../../../components/ui/Modal';

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: fests = [], isLoading: festsLoading } = useOwnedFestsQuery();
  const { data: standaloneEvents = [], isLoading: standaloneLoading } = useStandaloneEventsQuery();
  const { data: editorFests = [] } = useEditorFestsQuery();

  const [createFestModalOpen, setCreateFestModalOpen] = useState(false);
  const [createStandaloneModalOpen, setCreateStandaloneModalOpen] = useState(false);
  const [festError, setFestError] = useState('');
  const [standaloneError, setStandaloneError] = useState('');

  const [newFestData, setNewFestData] = useState({
    name: '',
    tagline: '',
    startDate: '',
    endDate: ''
  });

  const [newStandaloneData, setNewStandaloneData] = useState(() =>
    createDefaultEventFormData({
      time: '09:00 AM – 05:00 PM',
      ticketPrice: 299
    })
  );

  const createFestMutation = useMutation({
    mutationFn: festService.createFest,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.fests });
      setCreateFestModalOpen(false);
      setNewFestData({ name: '', tagline: '', startDate: '', endDate: '' });
      navigate(`/app/fests/${created.id}/overview`);
    },
    onError: (err) => {
      setFestError(err?.message || 'Failed to create fest.');
    }
  });

  const createStandaloneMutation = useMutation({
    mutationFn: standaloneEventService.createStandaloneEvent,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvents });
      setCreateStandaloneModalOpen(false);
      setNewStandaloneData(
        createDefaultEventFormData({
          time: '09:00 AM – 05:00 PM',
          ticketPrice: 299
        })
      );
      navigate(`/app/standalone-events/${created.id}/overview`);
    },
    onError: (err) => {
      setStandaloneError(err?.message || 'Failed to create standalone event.');
    }
  });

  const handleCreateFest = (e) => {
    e.preventDefault();
    if (!newFestData.name.trim()) return;
    setFestError('');
    createFestMutation.mutate(newFestData);
  };

  const handleCreateStandalone = (e) => {
    e.preventDefault();
    if (!newStandaloneData.name.trim()) return;
    setStandaloneError('');
    createStandaloneMutation.mutate(prepareEventPayload(newStandaloneData));
  };

  return (
    <div className="space-y-8 text-left">
      {/* 1. Welcome & Launchpad Header */}
      <div className="p-6 sm:p-8 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-semibold">
            <span>NITIC Workspace</span>
            {currentUser?.organization && (
              <>
                <span className="text-slate-300">•</span>
                <span>{currentUser.organization}</span>
              </>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            Welcome back, {(currentUser?.name || 'Organizer').split(' ')[0]}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] max-w-xl">
            Launchpad for your college fests, multi-track festivals, and independent standalone events.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            icon={Sparkles}
            onClick={() => {
              setStandaloneError('');
              setCreateStandaloneModalOpen(true);
            }}
          >
            New Standalone Event
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => {
              setFestError('');
              setCreateFestModalOpen(true);
            }}
          >
            Create Fest
          </Button>
        </div>
      </div>

      {/* 2. Projects Grid: Fests & Standalone Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Recent Fests (Span 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111827]">College Fests ({fests.length})</h3>
              <p className="text-xs text-[#64748B]">Multi-event cultural and technical festivals</p>
            </div>
            <Link
              to="/app/fests"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1d4ed8]"
            >
              <span>View all fests</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {festsLoading ? (
            <div className="p-6 bg-white rounded-2xl border border-[#E5EAF1] text-xs text-[#64748B]">
              Loading your fests...
            </div>
          ) : fests.length === 0 ? (
            <div className="p-6 bg-white rounded-2xl border border-dashed border-[#E5EAF1] text-xs text-[#64748B]">
              You have not created any fests yet. Click <strong>Create Fest</strong> to get started.
            </div>
          ) : (
            <div className="space-y-3">
              {sortFestsByStatusAndDate(fests)
                .slice(0, 3)
                .map((fest) => (
                  <div
                    key={fest.id}
                    onClick={() => navigate(`/app/fests/${fest.id}/overview`)}
                    className="p-5 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs hover:border-[#2563EB]/50 hover:shadow-sm transition-all duration-150 cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                            {fest.name}
                          </h4>
                          <StatusBadge status={getFestStatus(fest)} size="xs" />
                        </div>
                        <p className="text-xs text-[#64748B] mt-1 line-clamp-1">{fest.tagline}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        Open Workspace →
                      </span>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDateRange(fest.startDate, fest.endDate)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span className="font-semibold text-[#111827]">
                            {fest.metrics?.eventsCount || 0}
                          </span>
                          <span>Sub-Events</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-medium text-[#111827]">
                        <span>{fest.metrics?.totalTicketsSold || 0} Tickets</span>
                        <span className="text-[#2563EB] font-bold">
                          {formatCurrency(fest.metrics?.totalRevenue || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Right Column: Standalone Events & Active Editor Invites (Span 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111827]">
                Standalone Events ({standaloneEvents.length})
              </h3>
              <p className="text-xs text-[#64748B]">Independent workshops & competitions</p>
            </div>
            <Link
              to="/app/standalone-events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1d4ed8]"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {standaloneLoading ? (
            <div className="p-5 bg-white rounded-2xl border border-[#E5EAF1] text-xs text-[#64748B]">
              Loading standalone events...
            </div>
          ) : standaloneEvents.length === 0 ? (
            <div className="p-5 bg-white rounded-2xl border border-dashed border-[#E5EAF1] text-xs text-[#64748B]">
              No standalone events yet. Launch an independent workshop or hackathon anytime.
            </div>
          ) : (
            <div className="space-y-3">
              {standaloneEvents.slice(0, 2).map((event) => (
                <div
                  key={event.id}
                  onClick={() => navigate(`/app/standalone-events/${event.id}/overview`)}
                  className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs hover:border-[#2563EB]/50 hover:shadow-sm transition-all duration-150 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors line-clamp-1">
                        {event.name}
                      </h4>
                      <p className="text-xs text-[#64748B] mt-1">
                        {formatDate(event.date)} • {event.venue || 'Venue TBA'}
                      </p>
                    </div>
                    <StatusBadge status={getEventDisplayStatus(event)} size="xs" />
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
                    <span className="flex items-center gap-1 text-slate-500">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{event.bankDetails?.bankName || 'Bank Setup Needed'}</span>
                    </span>
                    <span className="text-[#2563EB] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Enter →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Active Editor Invites / Access Section */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-left space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2563EB]" />
                <span className="text-xs font-bold text-[#111827]">Editor Access & Invites</span>
              </div>
              <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
                {editorFests.length} Assigned
              </span>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Have you been invited to coordinate events in another college fest? Access your assigned events from the Editor Access portal.
            </p>
            <div className="pt-2">
              <Button variant="outline" size="sm" onClick={() => navigate('/app/editor-access')}>
                Open Editor Portal →
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Fest Modal */}
      <Modal
        isOpen={createFestModalOpen}
        onClose={() => setCreateFestModalOpen(false)}
        title="Create New Fest Workspace"
        description="Set up an umbrella workspace for your college festival. You can add multiple child events inside it."
      >
        <form onSubmit={handleCreateFest} className="space-y-4">
          {festError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{festError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Fest Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Ragam '27, Tathva '26"
              value={newFestData.name}
              onChange={(e) => setNewFestData({ ...newFestData, name: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Tagline</label>
            <input
              type="text"
              placeholder="e.g. Annual Cultural Festival"
              value={newFestData.tagline}
              onChange={(e) => setNewFestData({ ...newFestData, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Start Date</label>
              <input
                type="date"
                value={newFestData.startDate}
                onChange={(e) => setNewFestData({ ...newFestData, startDate: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">End Date</label>
              <input
                type="date"
                value={newFestData.endDate}
                onChange={(e) => setNewFestData({ ...newFestData, endDate: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" onClick={() => setCreateFestModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={createFestMutation.isPending}>
              {createFestMutation.isPending ? 'Creating...' : 'Create Fest'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Standalone Event Modal */}
      <Modal
        isOpen={createStandaloneModalOpen}
        onClose={() => setCreateStandaloneModalOpen(false)}
        title="Create Standalone Event"
        description="Independent events possess their own tickets, orders, and dedicated bank account configuration."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateStandalone} className="space-y-4">
          {standaloneError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{standaloneError}</span>
            </div>
          )}

          <EventFormFields formData={newStandaloneData} onChange={setNewStandaloneData} />

          <RegistrationFormBuilder
            fields={newStandaloneData.registrationFields || []}
            onChange={(registrationFields) =>
              setNewStandaloneData({ ...newStandaloneData, registrationFields })
            }
          />

          <div className="pt-3 flex justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" onClick={() => setCreateStandaloneModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={createStandaloneMutation.isPending}>
              {createStandaloneMutation.isPending ? 'Creating...' : 'Create Standalone Event'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
