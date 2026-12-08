import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ShieldCheck,
  Calendar,
  ArrowRight,
  Lock,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { organizerKeys, useEditorFestsQuery } from '../../../hooks/useOrganizerQueries';
import { editorService } from '../../../services/editorService';
import { getFestStatus, sortFestsByStatusAndDate } from '../../../utils/statusUtils';
import StatusBadge from '../../../components/ui/StatusBadge';
import Dropdown from '../../../components/ui/Dropdown';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import EmptyState from '../../../components/ui/EmptyState';

export default function EditorAccessPage() {
  const { refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [leaveTargetFest, setLeaveTargetFest] = useState(null);

  const { data: rawEditorFests = [], isLoading } = useEditorFestsQuery();

  const editorFests = useMemo(
    () => sortFestsByStatusAndDate(rawEditorFests),
    [rawEditorFests]
  );

  const leaveMutation = useMutation({
    mutationFn: (festId) => editorService.leaveFest(festId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: organizerKeys.editorFests });
      await refreshUser();
      setLeaveTargetFest(null);
    }
  });

  const handleConfirmLeave = () => {
    if (!leaveTargetFest) return;
    leaveMutation.mutate(leaveTargetFest.id);
  };

  return (
    <div className="space-y-6 text-left max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Editor Portal</span>
          </span>
          <span className="text-xs text-[#64748B]">Delegated Event Access</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
          External Editor Access
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Fests owned by other accounts where you have been invited to manage sub-events and competitions. Fests you created are managed in your main Fests section.
        </p>
      </div>

      {/* Permissions Scope Banner */}
      <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl text-xs text-emerald-900 flex items-start gap-3">
        <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Scoped Permissions:</span> As an editor on these external fests, you can view, create, edit, and delete sub-events. Financial payouts, revenue totals, orders, attendee personal data, and host account settings remain private to the fest owner.
        </div>
      </div>

      {/* Assigned External Fests Listing */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            External Assigned Fests ({editorFests.length})
          </div>
        </div>

        {isLoading ? (
          <div className="p-6 bg-white border border-[#E5EAF1] rounded-2xl text-xs text-[#64748B]">
            Loading assigned fests...
          </div>
        ) : editorFests.length === 0 ? (
          <EmptyState
            title="No Delegated Editor Access"
            description="You do not have editor access to any fests created by other accounts. When an organizing committee invites your account to collaborate on their fest events, it will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {editorFests.map((fest) => {
              const editorEventsUrl = `/app/editor/fests/${fest.id}/events`;

              return (
                <div
                  key={fest.id}
                  className="bg-white border border-[#E5EAF1] rounded-2xl p-5 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Editor Access Granted
                        </span>
                        <StatusBadge status={getFestStatus(fest)} size="xs" />
                      </div>

                      <Dropdown
                        items={[
                          {
                            label: 'Leave Fest',
                            icon: LogOut,
                            danger: true,
                            onClick: () => setLeaveTargetFest(fest)
                          }
                        ]}
                      />
                    </div>

                    <h3 className="text-lg font-bold text-[#111827] group-hover:text-emerald-700 transition-colors">
                      {fest.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1 line-clamp-1">{fest.tagline}</p>

                    <div className="mt-3 space-y-1 text-xs text-[#64748B]">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {fest.startDate || 'TBA'}
                          {fest.endDate ? ` to ${fest.endDate}` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-medium">Sub-Events List</span>
                    <Link
                      to={editorEventsUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
                    >
                      <span>Manage Events</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Leave Fest Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!leaveTargetFest}
        onClose={() => setLeaveTargetFest(null)}
        onConfirm={handleConfirmLeave}
        title={`Leave Fest: ${leaveTargetFest?.name || ''}`}
        description={`Are you sure you want to leave "${leaveTargetFest?.name}"? This will revoke your editor access to manage its sub-events. The fest and all its events will remain unaffected.`}
        confirmText={leaveMutation.isPending ? 'Leaving...' : 'Leave Fest'}
        isLoading={leaveMutation.isPending}
      />
    </div>
  );
}
