import React, { useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { DEMO_USERS, NADEEN_ASSETS } from '../data/mockData';
import type { LoginCategory, SessionUser } from '../types/nadeen';

interface LoginScreenProps {
  onLogin: (user: SessionUser, startInLab: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [category, setCategory] = useState<LoginCategory>('Parent');
  const [email, setEmail] = useState('noora.alkhalifa@parent.nadeen.bh');
  const [password, setPassword] = useState('••••••••••••');
  const [labToggle, setLabToggle] = useState(false);
  const [selectedStudentPreset, setSelectedStudentPreset] = useState<
    'student_secondary' | 'student_young' | 'student_admin'
  >('student_secondary');
  const [errorMsg, setErrorMsg] = useState('');
  const [helpOpen, setHelpOpen] = useState(false);

  const handleCategoryChange = (next: LoginCategory) => {
    setCategory(next);
    setErrorMsg('');
    if (next === 'Parent') {
      setEmail(DEMO_USERS.parent.email);
      setLabToggle(false);
    } else if (next === 'Student') {
      setEmail(DEMO_USERS[selectedStudentPreset].email);
    } else {
      setEmail(DEMO_USERS.teacher.email);
    }
  };

  const handleStudentPresetChange = (
    preset: 'student_secondary' | 'student_young' | 'student_admin'
  ) => {
    setSelectedStudentPreset(preset);
    setEmail(DEMO_USERS[preset].email);
    if (preset === 'student_young') {
      setLabToggle(false);
    }
  };

  const resolveSelectedUser = (): SessionUser => {
    if (category === 'Parent') return DEMO_USERS.parent;
    if (category === 'Staff') return DEMO_USERS.teacher;
    return DEMO_USERS[selectedStudentPreset];
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Enter your Nadeen School email and password to continue.');
      return;
    }
    const user = resolveSelectedUser();
    const canStartLab = labToggle && user.canUseLab;
    onLogin(user, canStartLab);
  };

  const handleGoogleSignIn = () => {
    const user = resolveSelectedUser();
    onLogin(user, labToggle && user.canUseLab);
  };

  const activeUserPreview = resolveSelectedUser();

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F4F0] px-4 py-6">
      <div className="w-full bg-white rounded-[28px] border border-stone-200/90 shadow-xs overflow-hidden">
        <div className="px-5 pt-7 pb-6">
          {/* Crest & Tagline matching Page 1 */}
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-[#1B4332]/5 flex items-center justify-center mb-3">
              <img
                src={NADEEN_ASSETS.wolfCrest}
                alt="Nadeen Wolf Crest"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <h1
              className="text-3xl font-bold tracking-tight text-[#1B4332]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Nadeen Wolf
            </h1>
            <p className="mt-1.5 text-sm text-stone-600 leading-snug max-w-[260px]">
              Wonder, Observe, Learn, Flourish and Connect
            </p>
          </div>

          {/* Segmented Role Control: Parent | Student | Staff */}
          <div
            role="tablist"
            aria-label="Account role"
            className="mt-6 grid grid-cols-3 p-1 bg-[#EFECE5] rounded-xl"
          >
            {(['Parent', 'Student', 'Staff'] as LoginCategory[]).map((tab) => {
              const active = category === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(tab)}
                  className={`min-h-[44px] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C6A464] text-white shadow-xs'
                      : 'text-stone-700 hover:text-[#1B4332]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Student Account Selector */}
          {category === 'Student' && (
            <div className="mt-3 pt-3 border-t border-stone-100">
              <p className="text-xs font-medium text-stone-500 mb-2">
                Select student year group:
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStudentPresetChange('student_secondary')}
                  className={`min-h-[40px] px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap truncate ${
                    selectedStudentPreset === 'student_secondary'
                      ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332]'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  Year 10
                </button>
                <button
                  type="button"
                  onClick={() => handleStudentPresetChange('student_young')}
                  className={`min-h-[40px] px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap truncate ${
                    selectedStudentPreset === 'student_young'
                      ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332]'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  Year 3
                </button>
                <button
                  type="button"
                  onClick={() => handleStudentPresetChange('student_admin')}
                  className={`min-h-[40px] px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap truncate ${
                    selectedStudentPreset === 'student_admin'
                      ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332]'
                      : 'border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  Student Admin
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSignIn} className="mt-4 space-y-3">
            <div>
              <label htmlFor="nw-email" className="sr-only">
                Email Address
              </label>
              <input
                id="nw-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full min-h-[46px] px-3.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label htmlFor="nw-password" className="sr-only">
                Password
              </label>
              <input
                id="nw-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full min-h-[46px] px-3.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-700 font-medium">{errorMsg}</p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="text-xs font-medium text-[#1B4332] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full min-h-[46px] px-4 flex items-center justify-center gap-2.5 bg-white border border-stone-200 rounded-xl text-sm font-semibold text-stone-800 hover:bg-stone-50 active:scale-[0.99] transition-all whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>

            <button
              type="submit"
              className="w-full min-h-[48px] px-4 bg-[#1B4332] hover:bg-[#143325] text-white text-sm font-semibold rounded-xl shadow-sm active:scale-[0.99] transition-all whitespace-nowrap"
            >
              Sign In
            </button>
          </form>

          {/* Nadeen Lab (Student Sandbox) Switch */}
          {activeUserPreview.canUseLab && (
            <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-stone-800 truncate">
                  Nadeen Lab
                </p>
                <p className="text-xs text-stone-500">
                  Launch directly into AI &amp; Algorithm Lab
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={labToggle}
                aria-label="Toggle Nadeen Lab"
                onClick={() => setLabToggle((v) => !v)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  labToggle ? 'bg-[#1B4332]' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                    labToggle ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Guest Entry (Nadeen Life + Admissions) */}
          <div className="mt-5 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={() => onLogin(DEMO_USERS.public_guest, false)}
              className="w-full min-h-[44px] px-4 flex items-center justify-between rounded-xl bg-[#F5F4F0] hover:bg-[#EBE8DF] text-stone-800 text-sm font-medium transition-colors"
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Globe className="w-4 h-4 text-[#1B4332]" />
                <span>Explore Nadeen Life (Guest)</span>
              </span>
              <ArrowRight className="w-4 h-4 text-stone-500 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account & Password Help"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">Need Help Signing In?</h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-[#EFECE5] text-xs font-semibold text-stone-700"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Your Nadeen Wolf email and password are sent to your family or staff inbox upon
              enrollment. You can also sign in instantly using your <strong>@nadeen.bh</strong>{' '}
              Google account above.
            </p>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 text-xs text-stone-700 space-y-1">
              <p>
                <strong>Password Reset:</strong> Contact Nadeen IT Support at{' '}
                <span className="font-medium text-[#1B4332]">support@nadeen.bh</span> or Dilmunia
                Reception.
              </p>
              <p>
                <strong>Prospective Families:</strong> Browse public updates and message Admissions
                directly as a guest.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHelpOpen(false);
                onLogin(DEMO_USERS.public_guest, false);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
            >
              Message Admissions as Guest
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
