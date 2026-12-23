import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Check,
  ArrowRight,
  ShieldCheck,
  Mail,
  Lock,
  Building2,
  User,
  Phone,
  AlertCircle,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function AuthModal({ isOpen, onClose, initialMode = 'login' }) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phoneNumber: '',
    organization: ''
  });

  if (initialMode !== prevInitialMode || isOpen !== prevIsOpen) {
    setPrevInitialMode(initialMode);
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMode(initialMode);
      setOtpStep(false);
      setOtp('');
      setSubmitted(false);
      setErrorMessage('');
    }
  }

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  React.useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  if (!isOpen) return null;

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setOtpStep(false);
    setOtp('');
    setErrorMessage('');
  };

  const requestOtp = async () => {
    try {
      const { resendInSeconds } = await authService.sendSignupOtp(formData);
      setResendIn(resendInSeconds);
    } catch (err) {
      // A code sent moments ago is still usable, so let the user enter it
      if (err?.code !== 'OTP_COOLDOWN') throw err;
      setResendIn(err.details?.retryAfterSeconds || 60);
    }
    setOtp('');
    setOtpStep(true);
  };

  const handleResend = async () => {
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      await requestOtp();
    } catch (err) {
      setErrorMessage(err?.message || 'Could not send a new code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditDetails = () => {
    setOtpStep(false);
    setOtp('');
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login({
          email: formData.email,
          password: formData.password
        });
      } else if (!otpStep) {
        await requestOtp();
        return;
      } else {
        await register({ ...formData, otp });
      }
      setSubmitted(true);
    } catch (err) {
      setErrorMessage(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinue = () => {
    setSubmitted(false);
    onClose();
    navigate('/app/dashboard');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Modal Dialog Card */}
      <div
        className="relative w-full max-w-md bg-white rounded-2xl border border-[#E5EAF1] shadow-2xl p-6 sm:p-8 text-left"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#64748B] hover:text-[#111827] hover:bg-slate-100 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          /* Submission Feedback State */
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-2xl font-bold text-[#111827]">
              {mode === 'login' ? 'Welcome Back!' : 'Workspace Ready!'}
            </h3>
            <p className="text-sm text-[#64748B] max-w-sm mx-auto">
              {mode === 'login'
                ? 'You are signed in and ready to enter your NITIC organizer control panel.'
                : `Your NITIC organizer workspace for ${formData.organization || 'your organization'} is ready.`}
            </p>
            <div className="p-3 bg-blue-50 rounded-xl text-xs font-mono text-[#2563EB] border border-blue-200">
              Ready to create events & manage attendees.
            </div>
            <button
              type="button"
              onClick={handleContinue}
              className="w-full py-3 bg-[#2563EB] text-white font-semibold rounded-xl hover:bg-[#1d4ed8] transition-all cursor-pointer"
            >
              Continue to Dashboard →
            </button>
          </div>
        ) : (
          /* Form State */
          <div>
            {/* Header Tabs */}
            <div className="flex border-b border-[#E5EAF1] mb-6">
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${
                  mode === 'login' ? 'text-[#2563EB]' : 'text-[#64748B] hover:text-[#111827]'
                }`}
              >
                Sign In
                {mode === 'login' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className={`flex-1 pb-3 text-sm font-semibold transition-colors relative ${
                  mode === 'register' ? 'text-[#2563EB]' : 'text-[#64748B] hover:text-[#111827]'
                }`}
              >
                Get Started
                {mode === 'register' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB]" />
                )}
              </button>
            </div>

            <div className="mb-5">
              <h3 className="text-xl font-bold text-[#111827]">
                {mode === 'login'
                  ? 'Access your NITIC Workspace'
                  : otpStep
                    ? 'Verify your email'
                    : 'Set up your fest on NITIC'}
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                {mode === 'login'
                  ? 'Sign in with your organizer or editor credentials.'
                  : otpStep
                    ? `Enter the 6-digit code sent to ${formData.email}. Check your spam folder if you don't see it.`
                    : 'Create an organizer account and start managing events immediately.'}
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && !otpStep && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Arvind"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Organization / Institution
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. NIT Calicut"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="tel"
                        required
                        placeholder="+91 98450 12345"
                        value={formData.phoneNumber}
                        onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {otpStep ? (
                <div>
                  <label
                    htmlFor="signup-otp"
                    className="block text-xs font-semibold text-[#111827] mb-1"
                  >
                    Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      id="signup-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      required
                      pattern="[0-9]{6}"
                      title="6-digit code"
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm tracking-[0.3em] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                    <button
                      type="button"
                      onClick={handleEditDetails}
                      disabled={isSubmitting}
                      className="text-[#64748B] hover:text-[#111827] cursor-pointer"
                    >
                      Edit details
                    </button>
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={isSubmitting || resendIn > 0}
                      className="text-[#2563EB] disabled:text-[#64748B] cursor-pointer disabled:cursor-default"
                    >
                      {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Organizer Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        placeholder="convenor@collegefest.org"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      {mode === 'login' ? 'Password' : 'Create Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="••••••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-sm focus:outline-none focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1d4ed8] disabled:opacity-60 active:scale-[0.98] transition-all shadow-md shadow-blue-600/25 cursor-pointer"
              >
                <span>
                  {isSubmitting
                    ? mode === 'login'
                      ? 'Signing in...'
                      : otpStep
                        ? 'Verifying...'
                        : 'Sending code...'
                    : mode === 'login'
                      ? 'Sign into NITIC'
                      : otpStep
                        ? 'Verify & Create Workspace'
                        : 'Send Verification Code'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-[#E5EAF1] flex items-center justify-center gap-2 text-xs text-[#64748B]">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <span>Institutional 256-bit SSL encrypted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
