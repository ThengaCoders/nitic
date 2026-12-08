import { useState } from 'react';
import {
  Check,
  Save,
  Laptop,
  Smartphone,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { accountService } from '../../../services/accountService';
import Button from '../../../components/ui/Button';

function AccountProfileForm({ currentUser, updateCurrentUser, onSuccess, onError }) {
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    organization: currentUser?.organization || '',
    phoneNumber: currentUser?.phoneNumber || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: ''
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    onError('');
    onSuccess('');
    setIsSaving(true);

    try {
      const updatedUser = await accountService.updateProfile(formData);
      updateCurrentUser(updatedUser);

      if (passwordData.currentPassword || passwordData.newPassword) {
        await accountService.updatePassword(passwordData);
        setPasswordData({ currentPassword: '', newPassword: '' });
        onSuccess('Profile settings and password updated successfully.');
      } else {
        onSuccess('Profile settings saved successfully.');
      }
    } catch (err) {
      onError(err?.message || 'Failed to save account settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Profile Card */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E5EAF1] pb-3 mb-4">
          <h3 className="font-bold text-base text-[#111827]">Organizer Profile</h3>
          <p className="text-xs text-[#64748B]">Personal details tied to your NITIC account.</p>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-[#163B78] text-white flex items-center justify-center font-bold text-lg shadow-sm">
            {currentUser?.avatar || 'U'}
          </div>
          <div>
            <div className="text-sm font-bold text-[#111827]">{currentUser?.name}</div>
            <div className="text-xs text-[#64748B]">{currentUser?.email}</div>
            <span className="inline-block mt-1 text-[10px] font-bold uppercase bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded border border-blue-100">
              Organizer Account
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Organization / Institution
            </label>
            <input
              type="text"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">Phone Number</label>
            <input
              type="text"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Security & Password */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E5EAF1] pb-3 mb-4">
          <h3 className="font-bold text-base text-[#111827]">Security & Password</h3>
          <p className="text-xs text-[#64748B]">Leave blank unless you want to change your password.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData({ ...passwordData, currentPassword: e.target.value })
              }
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-1">New Password</label>
            <input
              type="password"
              minLength={passwordData.newPassword ? 6 : undefined}
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              placeholder="••••••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" icon={Save} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Account Profile'}
        </Button>
      </div>
    </form>
  );
}

export default function AccountSettingsPage() {
  const { currentUser, updateCurrentUser } = useAuth();
  const [savedSuccess, setSavedSuccess] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Active Devices & Sessions (frontend-only for now)
  const [sessions, setSessions] = useState([
    {
      id: 'sess-1',
      device: 'Windows 11 PC • Chrome 133',
      location: 'Calicut, Kerala, India (Current Device)',
      ip: '117.218.45.12',
      lastActive: 'Active now',
      isCurrent: true,
      icon: Laptop
    },
    {
      id: 'sess-2',
      device: 'iPhone 15 Pro • Safari',
      location: 'Kozhikode, India',
      ip: '103.24.120.9',
      lastActive: '3 hours ago',
      isCurrent: false,
      icon: Smartphone
    }
  ]);

  const handleSuccess = (msg) => {
    setSavedSuccess(msg);
    if (msg) {
      setTimeout(() => setSavedSuccess(''), 3500);
    }
  };

  const handleRevokeSession = (sessionId) => {
    setSessions(sessions.filter((s) => s.id !== sessionId));
  };

  return (
    <div className="space-y-6 text-left max-w-4xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
          Account Settings
        </h2>
        <p className="text-sm text-[#64748B] mt-1">
          Manage your personal organizer profile, security credentials, and active device sessions.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{savedSuccess}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <AccountProfileForm
        key={`${currentUser?.id || 'user'}-${currentUser?.email || ''}`}
        currentUser={currentUser}
        updateCurrentUser={updateCurrentUser}
        onSuccess={handleSuccess}
        onError={setErrorMessage}
      />

      {/* Active Sessions & Devices (Frontend-only for now) */}
      <div className="bg-white border border-[#E5EAF1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#E5EAF1] pb-3">
          <h3 className="font-bold text-base text-[#111827]">Active Devices & Sessions</h3>
          <p className="text-xs text-[#64748B]">You are currently signed into NITIC on these devices.</p>
        </div>

        <div className="divide-y divide-[#E5EAF1]">
          {sessions.map((sess) => {
            const Icon = sess.icon;

            return (
              <div key={sess.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#111827] flex items-center gap-2">
                      <span>{sess.device}</span>
                      {sess.isCurrent && (
                        <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {sess.location} • <span className="font-mono text-[11px]">{sess.ip}</span>
                    </div>
                  </div>
                </div>

                {!sess.isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(sess.id)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
