import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Plus,
  Clock,
  Layers,
  ExternalLink,
  Trash2,
  CreditCard,
  AlertCircle
} from 'lucide-react';
import { organizerKeys, useOwnedFestsQuery } from '../../../hooks/useOrganizerQueries';
import { festService } from '../../../services/festService';
import { formatDateRange } from '../../../utils/formatDate';
import { formatCurrency } from '../../../utils/formatCurrency';
import { getFestStatus, sortFestsByStatusAndDate } from '../../../utils/statusUtils';
import Button from '../../../components/ui/Button';
import SearchInput from '../../../components/ui/SearchInput';
import StatusBadge from '../../../components/ui/StatusBadge';
import Dropdown from '../../../components/ui/Dropdown';
import Modal from '../../../components/ui/Modal';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';

export default function FestsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: fests = [], isLoading } = useOwnedFestsQuery();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newFestData, setNewFestData] = useState({
    name: '',
    tagline: '',
    startDate: '',
    endDate: ''
  });

  const [deleteFestId, setDeleteFestId] = useState(null);

  const createFestMutation = useMutation({
    mutationFn: festService.createFest,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.fests });
      setCreateModalOpen(false);
      setNewFestData({ name: '', tagline: '', startDate: '', endDate: '' });
      navigate(`/app/fests/${created.id}/overview`);
    },
    onError: (err) => {
      setCreateError(err?.message || 'Failed to create fest.');
    }
  });

  const deleteFestMutation = useMutation({
    mutationFn: festService.deleteFest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.fests });
      setDeleteFestId(null);
    }
  });

  const filteredFests = sortFestsByStatusAndDate(fests).filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.tagline && f.tagline.toLowerCase().includes(searchQuery.toLowerCase()));

    const festStatus = getFestStatus(f);
    const matchesStatus =
      statusFilter === 'ALL' || festStatus.toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const handleCreateFest = (e) => {
    e.preventDefault();
    if (!newFestData.name.trim()) return;
    setCreateError('');
    createFestMutation.mutate(newFestData);
  };

  const handleDeleteFest = () => {
    if (!deleteFestId) return;
    deleteFestMutation.mutate(deleteFestId);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              College Fests
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {fests.length} {fests.length === 1 ? 'fest' : 'fests'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Manage your annual cultural festivals, technical conclaves, and multi-track events.
          </p>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => {
            setCreateError('');
            setCreateModalOpen(true);
          }}
        >
          Create Fest
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search fests by name or tagline..."
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { label: 'All', value: 'ALL' },
            { label: 'Ongoing', value: 'ONGOING' },
            { label: 'Upcoming', value: 'UPCOMING' },
            { label: 'Expired', value: 'EXPIRED' }
          ].map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === s.value
                  ? 'bg-[#163B78] text-white border-[#163B78] shadow-xs'
                  : 'bg-white text-[#64748B] border-[#E5EAF1] hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 bg-white rounded-2xl border border-[#E5EAF1] text-center text-xs text-[#64748B]">
          Loading fests...
        </div>
      ) : filteredFests.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No Fests Found"
          description={
            searchQuery
              ? `No fests match "${searchQuery}". Try a different keyword.`
              : 'You have not created any Fests yet.'
          }
          actionLabel={searchQuery ? 'Clear Filters' : 'Create Your First Fest'}
          onAction={
            searchQuery
              ? () => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                }
              : () => setCreateModalOpen(true)
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFests.map((fest) => {
            const festOverviewUrl = `/app/fests/${fest.id}/overview`;
            const festStatus = getFestStatus(fest);

            return (
              <div
                key={fest.id}
                onClick={() => navigate(festOverviewUrl)}
                className="p-5 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs hover:border-[#2563EB]/50 hover:shadow-md transition-all duration-150 flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <StatusBadge status={festStatus} size="xs" />

                    <div onClick={(e) => e.stopPropagation()}>
                      <Dropdown
                        items={[
                          {
                            label: 'View Fest Overview',
                            icon: ExternalLink,
                            onClick: () => navigate(festOverviewUrl)
                          },
                          {
                            label: 'Manage Sub-Events',
                            icon: Layers,
                            onClick: () => navigate(`/app/fests/${fest.id}/events`)
                          },
                          {
                            label: 'Fest Settings & Bank',
                            icon: CreditCard,
                            onClick: () => navigate(`/app/fests/${fest.id}/settings`)
                          },
                          { divider: true },
                          {
                            label: 'Delete Fest',
                            icon: Trash2,
                            danger: true,
                            onClick: () => setDeleteFestId(fest.id)
                          }
                        ]}
                      />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors leading-snug">
                    {fest.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
                    {fest.tagline}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{formatDateRange(fest.startDate, fest.endDate)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100">
                  <div className="grid grid-cols-3 gap-2 text-left mb-3">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Events</div>
                      <div className="text-sm font-extrabold text-[#111827]">
                        {fest.metrics?.eventsCount || 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Tickets Sold</div>
                      <div className="text-sm font-extrabold text-[#111827]">
                        {fest.metrics?.totalTicketsSold || 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Revenue</div>
                      <div className="text-sm font-extrabold text-[#2563EB]">
                        {formatCurrency(fest.metrics?.totalRevenue || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-50">
                    <span className="text-[11px] text-slate-400 font-mono">
                      {fest.bankDetails?.bankName || 'Bank Setup Pending'}
                    </span>
                    <span className="text-[#2563EB] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Open Fest Workspace →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Fest Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Fest Workspace"
        description="Set up an umbrella workspace for your college festival. You can add multiple child events inside it."
      >
        <form onSubmit={handleCreateFest} className="space-y-4 text-left">
          {createError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{createError}</span>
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
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Tagline</label>
            <input
              type="text"
              placeholder="e.g. Annual Cultural Festival of NITC"
              value={newFestData.tagline}
              onChange={(e) => setNewFestData({ ...newFestData, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Start Date</label>
              <input
                type="date"
                value={newFestData.startDate}
                onChange={(e) => setNewFestData({ ...newFestData, startDate: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">End Date</label>
              <input
                type="date"
                value={newFestData.endDate}
                onChange={(e) => setNewFestData({ ...newFestData, endDate: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#E5EAF1]">
            <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={createFestMutation.isPending}>
              {createFestMutation.isPending ? 'Creating...' : 'Create Fest Workspace'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Fest Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteFestId)}
        onClose={() => setDeleteFestId(null)}
        onConfirm={handleDeleteFest}
        title="Delete Fest Workspace"
        message="Are you sure you want to delete this Fest? All child events and configurations inside it will also be permanently deleted. This action cannot be undone."
        confirmText={deleteFestMutation.isPending ? 'Deleting...' : 'Yes, Delete Fest'}
        danger
      />
    </div>
  );
}
