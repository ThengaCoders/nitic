import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, KeyRound, ScanLine, ShieldOff, UserCheck } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import ConfirmDialog from '../ui/ConfirmDialog';
import EmptyState from '../ui/EmptyState';
import { buildScannerLink, verifierPassService } from '../../services/verifierPassService';
import { formatDateTime } from '../../utils/formatDate';

const STATUS_STYLES = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  EXPIRED: 'bg-slate-100 text-slate-500 border-slate-200',
  REVOKED: 'bg-rose-50 text-rose-600 border-rose-100'
};

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function CopyRow({ label, value, mono = false }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await copyText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <div
          className={`flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E5EAF1] text-[#111827] ${
            mono ? 'font-mono text-lg tracking-widest text-center' : 'text-xs truncate'
          }`}
        >
          {value}
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          onClick={handleCopy}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}

/**
 * Lists, creates and revokes gate verifier passes for a fest or standalone event.
 * scope: { type: 'fest' | 'standalone', id, name }
 */
export default function VerifierPassesPanel({ scope }) {
  const queryClient = useQueryClient();
  const queryKey = ['organizer', 'verifier-passes', scope.type, scope.id];

  const { data: passes = [], isLoading, error } = useQuery({
    queryKey,
    queryFn: () => verifierPassService.listPasses(scope),
    enabled: Boolean(scope.id)
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [createError, setCreateError] = useState('');
  const [createdPass, setCreatedPass] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);

  const createMutation = useMutation({
    mutationFn: (payload) => verifierPassService.createPass(scope, payload),
    onSuccess: (pass) => {
      queryClient.invalidateQueries({ queryKey });
      setCreatedPass(pass);
    },
    onError: (err) => setCreateError(err?.message || 'Failed to create verifier pass.')
  });

  const revokeMutation = useMutation({
    mutationFn: (passId) => verifierPassService.revokePass(scope, passId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setRevokeTarget(null);
    }
  });

  const openCreate = () => {
    setLabel('');
    setExpiresAt('');
    setCreateError('');
    setCreatedPass(null);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setCreatedPass(null);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!label.trim()) return;
    setCreateError('');
    createMutation.mutate({
      label: label.trim(),
      ...(expiresAt ? { expiresAt: new Date(expiresAt).toISOString() } : {})
    });
  };

  const activeCount = passes.filter((p) => p.status === 'ACTIVE').length;
  const totalCheckIns = passes.reduce((sum, p) => sum + (p.checkInsCount || 0), 0);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
            Gate Check-in for {scope.name || (scope.type === 'fest' ? 'Fest' : 'Event')}
          </h2>
          <p className="text-sm text-[#64748B] mt-1 max-w-2xl">
            Create a verifier pass for each gate or shift. Volunteers open the scanner link on their phone, with no
            NITIC account needed, and can only check in tickets for{' '}
            {scope.type === 'fest' ? "this fest's events" : 'this event'}.
          </p>
        </div>
        <Button variant="primary" icon={<KeyRound className="w-4 h-4" />} onClick={openCreate}>
          New Verifier Pass
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md">
        <div className="p-4 bg-white border border-[#E5EAF1] rounded-2xl">
          <div className="text-xs text-[#64748B]">Active passes</div>
          <div className="text-2xl font-bold text-[#111827] mt-1">{activeCount}</div>
        </div>
        <div className="p-4 bg-white border border-[#E5EAF1] rounded-2xl">
          <div className="text-xs text-[#64748B]">Tickets checked in</div>
          <div className="text-2xl font-bold text-[#111827] mt-1">{totalCheckIns}</div>
        </div>
      </div>

      {isLoading ? (
        <div className="p-4 text-xs text-[#64748B]">Loading verifier passes...</div>
      ) : error ? (
        <div className="p-4 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-xl">
          {error.message || 'Failed to load verifier passes.'}
        </div>
      ) : passes.length === 0 ? (
        <EmptyState
          icon={ScanLine}
          title="No verifier passes yet"
          description="Create one per gate, e.g. “Main Gate - Morning”. Share its scanner link with the volunteers at that gate."
          actionLabel="New Verifier Pass"
          onAction={openCreate}
        />
      ) : (
        <div className="bg-white border border-[#E5EAF1] rounded-2xl overflow-hidden shadow-xs">
          <div className="hidden sm:grid grid-cols-12 gap-3 px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E5EAF1] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            <div className="col-span-4">Pass</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-1">Scans</div>
            <div className="col-span-3">Expires / last used</div>
            <div className="col-span-2" />
          </div>
          <div className="divide-y divide-[#E5EAF1]">
            {passes.map((pass) => (
              <div key={pass.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-3 px-4 py-3 items-center">
                <div className="sm:col-span-4 flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#111827] truncate">{pass.label}</div>
                    <div className="text-[11px] text-[#64748B]">Created {formatDateTime(pass.createdAt)}</div>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${STATUS_STYLES[pass.status]}`}>
                    {pass.status}
                  </span>
                </div>
                <div className="sm:col-span-1 text-sm font-semibold text-[#111827]">{pass.checkInsCount}</div>
                <div className="sm:col-span-3 text-xs text-[#64748B]">
                  <div>{pass.revokedAt ? `Revoked ${formatDateTime(pass.revokedAt)}` : `Expires ${formatDateTime(pass.expiresAt)}`}</div>
                  <div>{pass.lastUsedAt ? `Last scan ${formatDateTime(pass.lastUsedAt)}` : 'Not used yet'}</div>
                </div>
                <div className="sm:col-span-2 sm:text-right">
                  {pass.status === 'ACTIVE' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<ShieldOff className="w-3.5 h-3.5" />}
                      onClick={() => setRevokeTarget(pass)}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        isOpen={createOpen}
        onClose={closeCreate}
        title={createdPass ? 'Verifier pass created' : 'New verifier pass'}
        description={
          createdPass
            ? 'Share the link (or the code) with the volunteers at this gate. The code is shown only now. If it is lost, revoke this pass and create a new one.'
            : 'Name the pass after the gate or shift it is for, so check-ins show where each ticket was scanned.'
        }
      >
        {createdPass ? (
          <div className="space-y-4">
            <CopyRow label="Scanner link" value={buildScannerLink(createdPass.code)} />
            <CopyRow label="Pass code" value={createdPass.code} mono />
            <p className="text-xs text-[#64748B]">
              Works until {formatDateTime(createdPass.expiresAt)}. Anyone with this code can check in tickets for{' '}
              {scope.type === 'fest' ? 'this fest' : 'this event'}, so share it only with your volunteers.
            </p>
            <div className="flex justify-end pt-2">
              <Button variant="primary" onClick={closeCreate}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label htmlFor="verifier-label" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Label
              </label>
              <input
                id="verifier-label"
                type="text"
                maxLength={60}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Main Gate - Morning"
                className="w-full px-3 py-2 text-sm border border-[#E5EAF1] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="verifier-expiry" className="block text-xs font-semibold text-[#111827] mb-1.5">
                Expires (optional)
              </label>
              <input
                id="verifier-expiry"
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5EAF1] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-[11px] text-[#64748B] mt-1">
                Leave empty to expire the day after the {scope.type === 'fest' ? 'fest ends' : 'event'}.
              </p>
            </div>
            {createError && (
              <div className="p-2.5 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg">{createError}</div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={closeCreate}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={createMutation.isPending} disabled={!label.trim()}>
                Create pass
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={() => revokeMutation.mutate(revokeTarget.id)}
        isLoading={revokeMutation.isPending}
        title={`Revoke “${revokeTarget?.label || ''}”?`}
        description="Scanners using this pass stop working on their next scan. Check-ins already made are kept."
        confirmText="Revoke pass"
      />
    </div>
  );
}
