import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Check, AlertTriangle, Save, AlertCircle } from 'lucide-react';
import { organizerKeys, useStandaloneEventQuery } from '../../../hooks/useOrganizerQueries';
import { standaloneEventService } from '../../../services/standaloneEventService';
import { EVENT_CATEGORY_OPTIONS, EVENT_STATUS } from '../../../utils/constants';
import {
  normalizeEventCategory,
  normalizeEventStatus,
  toDateTimeLocalValue
} from '../../../utils/statusUtils';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

function StandaloneSettingsForm({ event, onSubmit, isSaving }) {
  const [formData, setFormData] = useState({
    name: event?.name || '',
    category: normalizeEventCategory(event?.category),
    venue: event?.venue || '',
    date: event?.date || '',
    time: event?.time || '',
    registrationStartAt: toDateTimeLocalValue(event?.registrationStartAt),
    registrationEndAt: toDateTimeLocalValue(event?.registrationEndAt),
    description: event?.description || '',
    status: normalizeEventStatus(event?.status || EVENT_STATUS.OPEN)
  });

  const [bankData, setBankData] = useState({
    accountHolder: event?.bankDetails?.accountHolder || '',
    bankName: event?.bankDetails?.bankName || '',
    accountNumber: event?.bankDetails?.accountNumber || '',
    ifsc: event?.bankDetails?.ifsc || '',
    upiId: event?.bankDetails?.upiId || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      registrationStartAt: formData.registrationStartAt
        ? new Date(formData.registrationStartAt).toISOString()
        : null,
      registrationEndAt: formData.registrationEndAt
        ? new Date(formData.registrationEndAt).toISOString()
        : null,
      bankDetails: bankData
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* General Details */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E5EAF1] pb-3 mb-4">
          <h3 className="font-bold text-base text-[#111827]">Event Information</h3>
          <p className="text-xs text-[#64748B]">General metadata and venue.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Event Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            >
              {EVENT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Event Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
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
            <label className="block text-xs font-semibold text-[#111827] mb-1">Venue</label>
            <input
              type="text"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Registration Start Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.registrationStartAt}
              onChange={(e) =>
                setFormData({ ...formData, registrationStartAt: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Registration End Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.registrationEndAt}
              onChange={(e) => setFormData({ ...formData, registrationEndAt: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Event Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            >
              <option value={EVENT_STATUS.DRAFT}>Draft</option>
              <option value={EVENT_STATUS.OPEN}>Open</option>
              <option value={EVENT_STATUS.CLOSED}>Closed</option>
              <option value={EVENT_STATUS.COMPLETED}>Completed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">Description</label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
          />
        </div>
      </div>

      {/* Dedicated Bank Configuration */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E5EAF1] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#2563EB]" />
            <h3 className="font-bold text-base text-[#111827]">Independent Bank Account</h3>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Standalone events possess their own dedicated bank account for direct attendee ticket payouts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Account Holder Name *
            </label>
            <input
              type="text"
              required
              value={bankData.accountHolder}
              onChange={(e) => setBankData({ ...bankData, accountHolder: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Bank Name *</label>
            <input
              type="text"
              required
              value={bankData.bankName}
              onChange={(e) => setBankData({ ...bankData, bankName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Account Number *
            </label>
            <input
              type="text"
              required
              value={bankData.accountNumber}
              onChange={(e) => setBankData({ ...bankData, accountNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">IFSC Code *</label>
            <input
              type="text"
              required
              value={bankData.ifsc}
              onChange={(e) => setBankData({ ...bankData, ifsc: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono uppercase"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#111827] mb-1">
            UPI ID / VPA (Optional)
          </label>
          <input
            type="text"
            value={bankData.upiId}
            onChange={(e) => setBankData({ ...bankData, upiId: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" icon={<Save className="w-4 h-4" />} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  );
}

export default function StandaloneSettingsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: event, isLoading } = useStandaloneEventQuery(eventId);

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (payload) => standaloneEventService.updateStandaloneEvent(eventId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvent(eventId) });
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvents });
      setErrorMessage('');
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    },
    onError: (err) => {
      setErrorMessage(err?.message || 'Failed to save standalone event settings.');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => standaloneEventService.deleteStandaloneEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: organizerKeys.standaloneEvents });
      navigate('/app/standalone-events');
    },
    onError: (err) => {
      setErrorMessage(err?.message || 'Failed to delete standalone event.');
    }
  });

  if (isLoading) {
    return (
      <div className="p-8 bg-white border border-[#E5EAF1] rounded-2xl text-center text-xs text-[#64748B]">
        Loading standalone event settings...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl text-left">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
          Settings & Bank Details
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Configure event details and independent payout banking for{' '}
          {event?.name || 'Standalone Event'}.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          Settings and Bank Account details saved successfully.
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          {errorMessage}
        </div>
      )}

      <StandaloneSettingsForm
        key={event?.id || 'standalone-settings'}
        event={event}
        onSubmit={(payload) => {
          setErrorMessage('');
          updateMutation.mutate(payload);
        }}
        isSaving={updateMutation.isPending}
      />

      {/* Danger Zone */}
      <div className="bg-rose-50/40 border border-rose-200 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Danger Zone</span>
        </div>
        <p className="text-xs text-[#64748B]">
          Permanently delete this standalone event and all its registrations and orders.
        </p>
        <div>
          <Button variant="danger" onClick={() => setDeleteDialogOpen(true)}>
            Delete Standalone Event
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title={`Delete ${event?.name || 'Event'}?`}
        description="Are you sure you want to delete this standalone event? All registrations and transaction logs will be permanently deleted."
        confirmText={deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete Event'}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
