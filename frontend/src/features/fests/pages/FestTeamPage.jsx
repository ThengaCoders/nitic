import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Shield, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import {
  organizerKeys,
  useFestMembersQuery,
  useFestQuery
} from '../../../hooks/useOrganizerQueries';
import { festService } from '../../../services/festService';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';

export default function FestTeamPage() {
  const { festId } = useParams();
  const { currentUser } = useAuth();
  const queryClient = useQueryClient();

  const { data: fest } = useFestQuery(festId);
  const { data: editors = [], isLoading } = useFestMembersQuery(festId);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Editor');
  const [inviteError, setInviteError] = useState('');

  const inviteMutation = useMutation({
    mutationFn: (payload) => festService.inviteMember(festId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.festMembers(festId) });
      setInviteEmail('');
      setInviteError('');
      setInviteModalOpen(false);
    },
    onError: (err) => {
      setInviteError(err?.message || 'Failed to add editor.');
    }
  });

  const removeMutation = useMutation({
    mutationFn: (memberId) => festService.removeMember(festId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.festMembers(festId) });
    }
  });

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviteError('');
    inviteMutation.mutate({ email: inviteEmail.trim() });
  };

  const handleRemoveEditor = (editorId) => {
    removeMutation.mutate(editorId);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Team & Permissions for {fest?.name || 'Fest'}
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] border border-slate-200">
              {editors.length + 1} members
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            Invite club leads and student coordinators as Editors to manage events without granting access to finances or fest settings.
          </p>
        </div>

        <Button
          variant="primary"
          icon={<UserPlus className="w-4 h-4" />}
          onClick={() => {
            setInviteError('');
            setInviteModalOpen(true);
          }}
        >
          Invite Team Member
        </Button>
      </div>

      {/* Role explanation info card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-white border border-[#E5EAF1] rounded-2xl">
          <div className="flex items-center gap-2 font-bold text-sm text-[#111827] mb-1">
            <Shield className="w-4 h-4 text-[#2563EB]" />
            <span>Account Admin / Owner</span>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Full control over Fest Overview, Bank Account configuration, Orders, Attendees, and inviting Team Members.
          </p>
        </div>
        <div className="p-4 bg-white border border-[#E5EAF1] rounded-2xl">
          <div className="flex items-center gap-2 font-bold text-sm text-[#111827] mb-1">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>Fest Editor (Student Leads & Club Reps)</span>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Restricted access exclusively to Fest Events management to create, update, and delete sub-events.
          </p>
        </div>
      </div>

      {/* Team Members List */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-[#E5EAF1] flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#111827]">Active Team Members</h3>
          <span className="text-xs text-[#64748B]">{editors.length + 1} Total</span>
        </div>

        <div className="divide-y divide-[#E5EAF1]">
          {/* Fest Creator row */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#163B78] text-white flex items-center justify-center font-bold text-xs">
                {currentUser?.avatar || 'U'}
              </div>
              <div>
                <div className="text-sm font-bold text-[#111827] flex items-center gap-2">
                  <span>{currentUser?.name}</span>
                  <span className="text-[10px] font-bold uppercase bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded border border-blue-100">
                    Fest Creator
                  </span>
                </div>
                <div className="text-xs text-[#64748B]">{currentUser?.email}</div>
              </div>
            </div>
            <div className="text-xs text-slate-400 font-medium">Owner</div>
          </div>

          {isLoading ? (
            <div className="p-4 text-xs text-[#64748B]">Loading team members...</div>
          ) : (
            editors.map((member) => (
              <div
                key={member.id}
                className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                    {(member.name || 'E').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#111827] flex items-center gap-2">
                      <span>{member.name}</span>
                      <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
                        {member.role || 'Editor'}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B]">{member.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleRemoveEditor(member.id)}
                    disabled={removeMutation.isPending}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Remove Member"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title={`Add Editor to ${fest?.name || 'Fest'}`}
        subtitle="Enter the email of a registered NITIC organizer account to grant Editor access."
      >
        <form onSubmit={handleInvite} className="space-y-4 text-left">
          {inviteError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{inviteError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Registered Email Address *
            </label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="coordinator@nitc.ac.in"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Assigned Role</label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="Editor">Fest Editor (Manage Events only)</option>
            </select>
            <p className="text-[11px] text-[#64748B] mt-1.5">
              Editors can only create, edit, and delete events inside this fest.
            </p>
          </div>

          <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-end gap-2.5">
            <Button type="button" variant="secondary" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={inviteMutation.isPending}>
              {inviteMutation.isPending ? 'Adding...' : 'Add Editor'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
