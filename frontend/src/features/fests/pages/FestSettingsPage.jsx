import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  CreditCard, 
  ShieldCheck, 
  Check, 
  AlertTriangle,
  ExternalLink,
  Globe,
  Save
} from 'lucide-react';
import { mockDb } from '../../../data/mockData';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';

export default function FestSettingsPage() {
  const { festId } = useParams();
  const navigate = useNavigate();
  const fest = mockDb.getFestById(festId);

  const [formData, setFormData] = useState({
    name: fest?.name || '',
    tagline: fest?.tagline || '',
    college: fest?.college || 'National Institute of Technology Calicut',
    venue: fest?.venue || '',
    startDate: fest?.startDate || '',
    endDate: fest?.endDate || '',
    slug: fest?.slug || '',
    description: fest?.description || '',
    status: fest?.status || 'Published',
  });

  const [bankData, setBankData] = useState({
    accountHolder: fest?.bankDetails?.accountHolder || '',
    bankName: fest?.bankDetails?.bankName || '',
    accountNumber: fest?.bankDetails?.accountNumber || '',
    ifsc: fest?.bankDetails?.ifsc || '',
    upiId: fest?.bankDetails?.upiId || '',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    mockDb.updateFest(festId, {
      ...formData,
      bankDetails: bankData,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDeleteFest = () => {
    mockDb.deleteFest(festId);
    navigate('/app/fests');
  };

  return (
    <div className="space-y-8 max-w-4xl text-left">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
          Fest Settings & Bank Configuration
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Manage general metadata, public booking URLs, and payout bank accounts for {fest?.name || 'Fest'}.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          Settings and Bank Account details saved successfully.
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-8">
        {/* Section 1: General Details */}
        <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#E5EAF1] pb-3 mb-4">
            <h3 className="font-bold text-base text-[#111827]">Fest Information</h3>
            <p className="text-xs text-[#64748B]">Core details displayed on your fest's public page.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Fest Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Tagline</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">College / Institute</label>
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Venue / Campus</label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Start Date</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">End Date</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Public URL Slug</label>
            <div className="flex items-center">
              <span className="px-3.5 py-2.5 bg-slate-50 border border-r-0 border-[#E5EAF1] rounded-l-xl text-xs text-[#64748B] font-mono">
                nitic.in/fests/
              </span>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-r-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Payout Bank Account (Crucial requirement: Child events inherit this) */}
        <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#E5EAF1] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#2563EB]" />
              <h3 className="font-bold text-base text-[#111827]">Bank Account & Payouts</h3>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              All child events created under this fest will route attendee payments directly to this bank account. Child events do NOT require independent bank accounts.
            </p>
          </div>

          <div className="p-3 bg-blue-50/60 border border-blue-200/80 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Automated Daily Settlements:</span> Payouts for ticket registrations across all sub-events are reconciled and transferred directly via Razorpay Route / IMPS.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Account Holder Name *</label>
              <input
                type="text"
                required
                value={bankData.accountHolder}
                onChange={(e) => setBankData({ ...bankData, accountHolder: e.target.value })}
                placeholder="e.g. Ragam Festival Committee NITC"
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
                placeholder="e.g. State Bank of India, CREC Calicut Branch"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">Account Number *</label>
              <input
                type="text"
                required
                value={bankData.accountNumber}
                onChange={(e) => setBankData({ ...bankData, accountNumber: e.target.value })}
                placeholder="11 to 16 digit account number"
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
                placeholder="SBIN0002207"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">UPI ID / VPA (Optional)</label>
            <input
              type="text"
              value={bankData.upiId}
              onChange={(e) => setBankData({ ...bankData, upiId: e.target.value })}
              placeholder="ragam@sbi"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" icon={<Save className="w-4 h-4" />}>
            Save Changes
          </Button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="bg-rose-50/40 border border-rose-200 rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Danger Zone</span>
        </div>
        <p className="text-xs text-[#64748B]">
          Permanently delete this fest and all associated child events, ticket tiers, orders, and editor invites. This action cannot be undone.
        </p>
        <div>
          <Button variant="danger" onClick={() => setDeleteDialogOpen(true)}>
            Delete {fest?.name || 'Fest'}
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteFest}
        title={`Delete ${fest?.name || 'Fest'}?`}
        message="Are you sure you want to delete this fest? All child events and ticket records will be deleted immediately."
        confirmLabel="Yes, Delete Fest"
        danger
      />
    </div>
  );
}