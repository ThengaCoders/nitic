import React, { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  ArrowRight,
  ExternalLink,
  Tag,
  Trash2,
  Edit,
  CheckCircle2,
  Lock,
  Filter
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency } from '../../../utils/formatCurrency';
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
  const { currentUser } = useAuth();
  const fest = mockDb.getFestById(festId);
  const isEditor = location.pathname.startsWith('/app/editor/') || Boolean(fest && fest.ownerId && currentUser && fest.ownerId !== currentUser.id);
  const [events, setEvents] = useState(() => mockDb.getChildEventsByFest(festId));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteEventTarget, setDeleteEventTarget] = useState(null);
  const [editEventTarget, setEditEventTarget] = useState(null);

  // New event form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Technical',
    date: '2027-03-27',
    venue: fest?.venue || 'Main Stage',
    club: 'General Club',
    status: 'Draft',
    ticketPrice: 199,
    capacity: 250,
  });

  // Edit event form state
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: 'Technical',
    date: '',
    venue: '',
    club: '',
    status: 'Draft',
    ticketPrice: 0,
    capacity: 0,
  });

  const handleOpenEditModal = (event) => {
    setEditEventTarget(event);
    setEditFormData({
      name: event.name || '',
      category: event.category || 'Technical',
      date: event.date || '',
      venue: event.venue || '',
      club: event.club || '',
      status: event.status || 'Draft',
      ticketPrice: event.ticketPrice || event.price || 0,
      capacity: event.capacity || event.metrics?.capacity || 200,
    });
  };

  const filteredEvents = events.filter((e) => {
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.club && e.club.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.category && e.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'ALL' || e.status.toUpperCase() === statusFilter.toUpperCase();
    return matchesSearch && matchesStatus;
  });

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    mockDb.createChildEvent(festId, {
      ...formData,
      ticketPrice: Number(formData.ticketPrice),
      capacity: Number(formData.capacity)
    });
    setEvents(mockDb.getChildEventsByFest(festId));
    setCreateModalOpen(false);
    setFormData({
      name: '',
      category: 'Technical',
      date: '2027-03-27',
      venue: fest?.venue || 'Main Stage',
      club: 'General Club',
      status: 'Draft',
      ticketPrice: 199,
      capacity: 250,
    });
  };

  const handleUpdateEvent = (e) => {
    e.preventDefault();
    if (!editEventTarget || !editFormData.name.trim()) return;

    mockDb.updateChildEvent(editEventTarget.id, {
      ...editFormData,
      ticketPrice: Number(editFormData.ticketPrice),
      capacity: Number(editFormData.capacity),
    });
    setEvents(mockDb.getChildEventsByFest(festId));
    setEditEventTarget(null);
  };

  const handleDeleteEvent = () => {
    if (!deleteEventTarget) return;
    mockDb.deleteChildEvent(deleteEventTarget.id);
    setEvents(mockDb.getChildEventsByFest(festId));
    setDeleteEventTarget(null);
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
          onClick={() => setCreateModalOpen(true)}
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
            placeholder="Search events by name, club (e.g. GPC, TECH), or category..."
          />
        </div>
        <div className="flex items-center gap-2">
          {['ALL', 'PUBLISHED', 'DRAFT'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#163B78] text-white border-[#163B78]'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Events Listing Cards - NO POSTER IMAGES per strict rules */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No events found"
          description={searchQuery ? 'Try adjusting your search query or filter.' : 'Create your first sub-event in this fest.'}
          actionLabel="Create Event"
          onAction={() => setCreateModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((item) => {
            const eventHref = `/app/fests/${festId}/events/${item.id}/overview`;

            // Editors are strictly prevented from entering child event workspaces
            const handleCardClick = () => {
              if (isEditor) {
                // For editors, clicking the card opens the edit modal directly
                handleOpenEditModal(item);
              } else {
                navigate(eventHref);
              }
            };

            const dropdownItems = isEditor ? [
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
            ] : [
              {
                label: 'Manage Event Workspace',
                icon: ExternalLink,
                onClick: () => navigate(eventHref)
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
                  {/* Top line: Club/Category + Status Badge + Dropdown Actions */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      {item.club || item.category || 'Event'}
                    </span>
                    
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <StatusBadge status={item.status} size="xs" />
                      <Dropdown items={dropdownItems} />
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
                    {item.name}
                  </h3>

                  {/* Metadata */}
                  <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{item.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{item.venue || 'Campus Venue'}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom metrics & link */}
                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div className="grid grid-cols-2 gap-2 text-left mb-3">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Tickets Sold</div>
                      <div className="text-sm font-extrabold text-[#111827]">
                        {item.metrics?.ticketsSold || item.ticketsSold || 0}
                        {item.capacity || item.metrics?.capacity ? ` / ${item.capacity || item.metrics?.capacity}` : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Revenue</div>
                      <div className="text-sm font-extrabold text-[#2563EB]">
                        {formatCurrency(item.metrics?.revenue || item.revenue || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                    <span className="text-xs text-slate-500 font-medium">
                      {item.category}
                    </span>
                    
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
      >
        <form onSubmit={handleCreateEvent} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
              Event Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. RoboWars 2027, Dance Battle, Hackathon"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Pro-Show">Pro-Show</option>
                <option value="Workshop">Workshop</option>
                <option value="Gaming">Gaming / Esports</option>
                <option value="Management">Management</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Organizing Club
              </label>
              <input
                type="text"
                value={formData.club}
                onChange={(e) => setFormData({ ...formData, club: e.target.value })}
                placeholder="e.g. GPC, TECH, CSI, SAE"
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Venue
              </label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="e.g. Open Air Theatre, IT Quad"
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Ticket Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={formData.ticketPrice}
                onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Capacity Limit
              </label>
              <input
                type="number"
                min="10"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
              Publish Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="Draft">Draft (Hidden from public)</option>
              <option value="Published">Published (Available for booking)</option>
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Event
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Event Modal (Accessible by both Admins and Editors) */}
      <Modal
        isOpen={!!editEventTarget}
        onClose={() => setEditEventTarget(null)}
        title={`Edit Event: ${editEventTarget?.name || ''}`}
      >
        <form onSubmit={handleUpdateEvent} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
              Event Name *
            </label>
            <input
              type="text"
              required
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={editFormData.category}
                onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Technical">Technical</option>
                <option value="Cultural">Cultural</option>
                <option value="Pro-Show">Pro-Show</option>
                <option value="Workshop">Workshop</option>
                <option value="Gaming">Gaming / Esports</option>
                <option value="Management">Management</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Organizing Club
              </label>
              <input
                type="text"
                value={editFormData.club}
                onChange={(e) => setEditFormData({ ...editFormData, club: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                value={editFormData.date}
                onChange={(e) => setEditFormData({ ...editFormData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Venue
              </label>
              <input
                type="text"
                value={editFormData.venue}
                onChange={(e) => setEditFormData({ ...editFormData, venue: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Ticket Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={editFormData.ticketPrice}
                onChange={(e) => setEditFormData({ ...editFormData, ticketPrice: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
                Capacity Limit
              </label>
              <input
                type="number"
                min="10"
                value={editFormData.capacity}
                onChange={(e) => setEditFormData({ ...editFormData, capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1">
              Publish Status
            </label>
            <select
              value={editFormData.status}
              onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#2563EB]"
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" type="button" onClick={() => setEditEventTarget(null)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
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
        message={`Are you sure you want to permanently delete "${deleteEventTarget?.name}"? All registered attendee tickets and configurations for this event will be removed.`}
        confirmText="Delete Event"
        danger
      />
    </div>
  );
}
