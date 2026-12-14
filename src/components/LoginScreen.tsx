import React, { useState } from 'react';
import {
  ArrowRight,
  Globe,
  Users,
  GraduationCap,
  ShieldCheck,
  Mail,
  Lock,
  Sparkles,
  HelpCircle,
  X,
  Check,
} from 'lucide-react';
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

  const roleTabs: {
    id: LoginCategory;
    label: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'Parent', label: 'Parent', hint: 'Family & fees', icon: Users },
    { id: 'Student', label: 'Student', hint: 'Classes & pay', icon: GraduationCap },
    { id: 'Staff', label: 'Staff', hint: 'Teachers', icon: ShieldCheck },
  ];

  const studentPresets: {
    id: 'student_secondary' | 'student_young' | 'student_admin';
    label: string;
    sub: string;
  }[] = [
    { id: 'student_secondary', label: 'Year 10', sub: 'Full student' },
    { id: 'student_young', label: 'Year 3', sub: 'Safe primary' },
    { id: 'student_admin', label: 'Admin', sub: 'Moderator' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F4F0] px-4 py-5">
      <div className="w-full bg-white rounded-[28px] border border-stone-200/90 shadow-xs overflow-hidden">
        {/* Warm Crest Banner */}
        <div className="bg-gradient-to-b from-[#1B4332]/[0.06] to-white px-5 pt-6 pb-4 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full overflow-hidden bg-white p-1 border border-[#C6A464]/40 shadow-xs mb-3">
            <img
              src={NADEEN_ASSETS.wolfCrest}
              alt="Nadeen Wolf Crest"
              referrerPolicy="no-referrer"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
          <h1
            className="text-2xl font-bold tracking-tight text-[#1B4332]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Nadeen Wolf
          </h1>
          <p className="mt-1 text-xs text-stone-600 leading-snug max-w-[260px]">
            Wonder, Observe, Learn, Flourish and Connect
          </p>
        </div>

        <div className="px-5 pb-6 space-y-4">
          {/* Role Picker with Clear Icons */}
          <div>
            <p className="text-[11px] font-semibold text-stone-500 mb-1.5 px-0.5">
              Choose your portal
            </p>
            <div
              role="tablist"
              aria-label="Account role"
              className="grid grid-cols-3 gap-2"
            >
              {roleTabs.map((tab) => {
                const active = category === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(tab.id)}
                    className={`min-h-[62px] px-2 py-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      active
                        ? 'bg-[#1B4332] border-[#1B4332] text-white shadow-xs'
                        : 'bg-[#FAF9F6] border-stone-200 text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${active ? 'text-[#D4B77E]' : 'text-[#1B4332]'}`}
                    />
                    <span className="text-xs font-semibold leading-none">{tab.label}</span>
                    <span
                      className={`text-[10px] leading-none ${
                        active ? 'text-white/75' : 'text-stone-500'
                      }`}
                    >
                      {tab.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Student Year Group Selector */}
          {category === 'Student' && (
            <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200/80 p-3 space-y-2">
              <p className="text-[11px] font-semibold text-stone-600">
                Select student year group
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {studentPresets.map((preset) => {
                  const chosen = selectedStudentPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleStudentPresetChange(preset.id)}
                      className={`min-h-[46px] px-2 py-1.5 rounded-xl border text-center transition-colors ${
                        chosen
                          ? 'border-[#C6A464] bg-[#C6A464] text-white shadow-xs'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      <span className="block text-xs font-semibold leading-tight">
                        {preset.label}
                      </span>
                      <span
                        className={`block text-[10px] mt-0.5 leading-tight ${
                          chosen ? 'text-white/90' : 'text-stone-500'
                        }`}
                      >
                        {preset.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Signed-in Preview Strip */}
          <div className="rounded-xl bg-[#F6F0E3]/70 border border-[#C6A464]/30 px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-stone-700 truncate">
              Signing in as <strong className="text-[#1B4332]">{activeUserPreview.name}</strong>
            </span>
            <span className="text-[11px] font-semibold text-[#8C6D32] shrink-0">
              {activeUserPreview.role === 'Student'
                ? `Year ${activeUserPreview.yearNumber}`
                : activeUserPreview.role === 'StudentAdmin'
                ? 'Student Admin'
                : activeUserPreview.role}
            </span>
          </div>

          <form onSubmit={handleSignIn} className="space-y-3">
            <div className="relative">
              <label htmlFor="nw-email" className="sr-only">
                Email Address
              </label>
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="nw-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full min-h-[46px] pl-10 pr-3.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332]"
              />
            </div>

            <div className="relative">
              <label htmlFor="nw-password" className="sr-only">
                Password
              </label>
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="nw-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full min-h-[46px] pl-10 pr-3.5 text-sm bg-white border border-stone-200 rounded-xl text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332]"
              />
            </div>

            {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="text-xs font-medium text-[#1B4332] hover:underline flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Forgot password or need help?</span>
              </button>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] px-4 bg-[#1B4332] hover:bg-[#143325] text-white text-sm font-semibold rounded-xl shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Enter {category} Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full min-h-[44px] px-4 flex items-center justify-center gap-2.5 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 hover:bg-stone-50 active:scale-[0.99] transition-all whitespace-nowrap"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
                />
              </svg>
              <span>Continue with School Google Account</span>
            </button>
          </form>

          {/* Nadeen Lab Shortcut */}
          {activeUserPreview.canUseLab && (
            <button
              type="button"
              role="switch"
              aria-checked={labToggle}
              onClick={() => setLabToggle((v) => !v)}
              className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-3 text-left transition-colors ${
                labToggle
                  ? 'border-[#1B4332] bg-[#1B4332]/8'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-stone-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    labToggle ? 'bg-[#1B4332] text-[#D4B77E]' : 'bg-white text-[#1B4332] border border-stone-200'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900">Start in Nadeen Lab</p>
                  <p className="text-[11px] text-stone-500 truncate">
                    AI Coach, Poll Sandbox &amp; Social Class
                  </p>
                </div>
              </div>
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  labToggle
                    ? 'bg-[#1B4332] border-[#1B4332] text-white'
                    : 'bg-white border-stone-300 text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          )}

          {/* Guest Entry */}
          <div className="pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => onLogin(DEMO_USERS.public_guest, false)}
              className="w-full min-h-[46px] px-3.5 flex items-center justify-between rounded-xl bg-[#F5F4F0] hover:bg-[#EBE8DF] text-stone-800 text-xs font-semibold transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-white text-[#1B4332] flex items-center justify-center">
                  <Globe className="w-4 h-4" />
                </span>
                <span>Explore as Guest · Nadeen Life &amp; Admissions</span>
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
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#1B4332]" />
                <h3 className="text-base font-semibold text-stone-900">Need Help Signing In?</h3>
              </div>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4 text-stone-700" />
              </button>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Your Nadeen Wolf email and password are sent to your family or staff inbox upon
              enrollment. You can also sign in instantly using your <strong>@nadeen.bh</strong>{' '}
              Google account.
            </p>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 text-xs text-stone-700 space-y-1">
              <p>
                <strong>IT Support:</strong>{' '}
                <span className="font-medium text-[#1B4332]">support@nadeen.bh</span> or Dilmunia
                Reception
              </p>
              <p>
                <strong>Prospective Families:</strong> Browse campus updates and message Admissions
                directly as a guest.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setHelpOpen(false);
                onLogin(DEMO_USERS.public_guest, false);
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4" />
              <span>Message Admissions as Guest</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
