import React, { useState } from 'react';
import {
  ArrowLeft,
  Newspaper,
  MessageCircle,
  Users,
  FolderLock,
  BarChart3,
  Radio,
  Calendar,
  Compass,
  Bell,
  PenTool,
  MapPin,
  Utensils,
  Coins,
  CreditCard,
  ShieldAlert,
  Sparkles,
  LogOut,
  Languages,
  TrendingUp,
  HelpCircle,
  X,
  CheckCircle2,
  GraduationCap,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import type {
  AfterSchoolActivity,
  BearSighting,
  ChildProfile,
  CircleAnnouncement,
  FeeInvoice,
  LabTab,
  LunchTransaction,
  PackPost,
  SessionUser,
} from '../types/nadeen';

export type MobileScreenId =
  | 'HomeFeed'
  | 'ChatList'
  | 'HowlGroups'
  | 'PulsePolls'
  | 'VaultDen'
  | 'NadeenCircle'
  | 'NadeenBear'
  | 'NadeenNow'
  | 'NadeenJoin'
  | 'NadeenSign'
  | 'NadeenPay'
  | 'Nadinars'
  | 'NadeenFees'
  | 'PupTracker'
  | 'ModerationQueue'
  | 'AdminReports'
  | 'AllApps'
  | 'Profile';

interface RoleHubProps {
  user: SessionUser;
  childrenList: ChildProfile[];
  activeChildId: string;
  onSelectChild: (childId: string) => void;
  onNavigate: (screen: MobileScreenId) => void;
  onEnterLab: (tab?: LabTab, module?: 'AlgFeed' | 'SocialClass') => void;
  onOpenLockAlert: () => void;
  onSignOut: () => void;
}

interface ServiceTile {
  id: MobileScreenId | 'LabAlg' | 'LabCoach' | 'LabPoll' | 'LabSocial';
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'forest' | 'gold' | 'rose' | 'teal';
}

export const AllAppsScreen: React.FC<RoleHubProps> = ({
  user,
  onNavigate,
  onEnterLab,
  onOpenLockAlert,
}) => {
  const isParent = user.role === 'Parent';
  const isTeacher = user.role === 'Teacher';
  const isStudentAdmin = user.role === 'StudentAdmin';
  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;

  const sections: { title: string; tiles: ServiceTile[] }[] = [
    {
      title: 'Campus & Community',
      tiles: [
        {
          id: 'HomeFeed',
          title: isYoungStudent ? `Class ${user.classCode}` : 'The Pack',
          subtitle: isYoungStudent ? 'Class feed' : 'Community feed',
          icon: Newspaper,
          tone: 'forest',
        },
        {
          id: 'NadeenCircle',
          title: 'Alerts (Circle)',
          subtitle: 'School notices',
          icon: Bell,
          tone: 'gold',
        },
        {
          id: 'NadeenJoin',
          title: 'Clubs (Join)',
          subtitle: 'After-school',
          icon: Calendar,
          tone: 'forest',
        },
        {
          id: 'NadeenNow',
          title: 'Live (Now)',
          subtitle: 'Broadcasts',
          icon: Radio,
          tone: 'rose',
        },
        {
          id: 'NadeenBear',
          title: 'Nadeen Bear',
          subtitle: 'World travel',
          icon: Compass,
          tone: 'gold',
        },
      ],
    },
    {
      title: 'Chat & Polls',
      tiles: [
        {
          id: 'ChatList',
          title: 'Messages',
          subtitle: 'Direct 1:1 chat',
          icon: MessageCircle,
          tone: 'forest',
        },
        ...(isParent || isTeacher
          ? [
              {
                id: 'HowlGroups' as const,
                title: 'Class Groups',
                subtitle: 'Nadeen Howl',
                icon: Users,
                tone: 'gold' as const,
              },
            ]
          : []),
        {
          id: 'PulsePolls',
          title: 'School Polls',
          subtitle: 'Nadeen Pulse',
          icon: BarChart3,
          tone: 'teal',
        },
      ],
    },
    {
      title: 'Pay, Forms & Documents',
      tiles: [
        {
          id: 'VaultDen',
          title: 'Docs (Den)',
          subtitle: 'Reports & CPR',
          icon: FolderLock,
          tone: 'forest',
        },
        {
          id: 'NadeenSign',
          title: 'eSign Forms',
          subtitle: isParent ? 'Sign trips' : 'Trip slips',
          icon: PenTool,
          tone: 'gold',
        },
        ...(!isTeacher
          ? [
              {
                id: 'NadeenPay' as const,
                title: 'Lunch Pay',
                subtitle: 'Menu & QR pass',
                icon: Utensils,
                tone: 'teal' as const,
              },
              {
                id: 'Nadinars' as const,
                title: 'Nadinars',
                subtitle: 'Buy & sell',
                icon: Coins,
                tone: 'gold' as const,
              },
            ]
          : []),
        ...(isParent
          ? [
              {
                id: 'NadeenFees' as const,
                title: 'School Fees',
                subtitle: 'payGCC tuition',
                icon: CreditCard,
                tone: 'forest' as const,
              },
            ]
          : []),
      ],
    },
    ...(user.canUseLab
      ? [
          {
            title: 'AI & Learning Lab',
            tiles: [
              {
                id: 'LabAlg' as const,
                title: 'Nadeen Lab',
                subtitle: 'Feed & AI tools',
                icon: SlidersHorizontal,
                tone: 'forest' as const,
              },
              {
                id: 'LabCoach' as const,
                title: 'AI Coach',
                subtitle: 'Tone & Arabic',
                icon: Sparkles,
                tone: 'gold' as const,
              },
              {
                id: 'LabPoll' as const,
                title: 'Poll Lab',
                subtitle: 'Charts & bias',
                icon: BarChart3,
                tone: 'teal' as const,
              },
              {
                id: 'LabSocial' as const,
                title: 'Social Class',
                subtitle: isYoungStudent ? 'Media safety' : '8-topic course',
                icon: GraduationCap,
                tone: 'forest' as const,
              },
            ],
          },
        ]
      : []),
    ...(isStudentAdmin || isTeacher
      ? [
          {
            title: 'Safety & Staff Tools',
            tiles: [
              {
                id: 'ModerationQueue' as const,
                title: 'Mod Queue',
                subtitle: 'Review posts',
                icon: ShieldAlert,
                tone: 'rose' as const,
              },
              ...(isTeacher
                ? [
                    {
                      id: 'PupTracker' as const,
                      title: 'Pup Tracker',
                      subtitle: 'Trip GPS map',
                      icon: MapPin,
                      tone: 'forest' as const,
                    },
                    {
                      id: 'AdminReports' as const,
                      title: 'Reports',
                      subtitle: 'Meals & fees',
                      icon: TrendingUp,
                      tone: 'gold' as const,
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),
  ];

  const toneStyle = (tone: ServiceTile['tone']) => {
    switch (tone) {
      case 'gold':
        return 'bg-[#F6F0E3] text-[#8C6D32]';
      case 'rose':
        return 'bg-red-50 text-red-600';
      case 'teal':
        return 'bg-teal-50 text-teal-700';
      default:
        return 'bg-[#1B4332]/10 text-[#1B4332]';
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-stone-900">All School Services</h2>
          <p className="text-xs text-stone-500">Tap any tile to jump straight there</p>
        </div>
        <button
          type="button"
          onClick={onOpenLockAlert}
          className="min-h-[36px] px-3 rounded-xl bg-[#EFECE5] text-[#1B4332] text-[11px] font-semibold whitespace-nowrap shrink-0 flex items-center gap-1"
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Alert Preview</span>
        </button>
      </div>

      {sections.map((section) => (
        <section key={section.title} className="space-y-2">
          <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider px-1">
            {section.title}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {section.tiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (tile.id === 'LabAlg') {
                      onEnterLab('AlgLab', 'AlgFeed');
                    } else if (tile.id === 'LabCoach') {
                      onEnterLab('AICoach');
                    } else if (tile.id === 'LabPoll') {
                      onEnterLab('PollSandbox');
                    } else if (tile.id === 'LabSocial') {
                      onEnterLab('AlgLab', 'SocialClass');
                    } else {
                      onNavigate(tile.id);
                    }
                  }}
                  className="rounded-2xl p-3 text-left border bg-white border-stone-200/90 hover:border-[#1B4332] active:scale-[0.98] transition-all flex flex-col justify-between min-h-[96px]"
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${toneStyle(
                      tile.tone
                    )}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-stone-900 leading-tight truncate">
                      {tile.title}
                    </p>
                    <p className="text-[10px] text-stone-500 truncate mt-0.5">{tile.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

export const ProfileSettingsScreen: React.FC<RoleHubProps> = ({
  user,
  childrenList,
  activeChildId,
  onSelectChild,
  onNavigate,
  onEnterLab,
  onOpenLockAlert,
  onSignOut,
}) => {
  const isParent = user.role === 'Parent';
  const isTeacher = user.role === 'Teacher';
  const myChildren = childrenList.filter((c) => user.childrenIds.includes(c.id));

  const [tier1Push, setTier1Push] = useState(true);
  const [arabicAuto, setArabicAuto] = useState(true);
  const [helpSupportOpen, setHelpSupportOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Authenticated User Card */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-[#1B4332] text-[#D4B77E] text-sm font-bold flex items-center justify-center ring-2 ring-[#C6A464]/30 shrink-0">
          {user.name
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-stone-900 truncate">{user.name}</h2>
          <p className="text-xs text-stone-500 truncate">
            {user.role === 'StudentAdmin'
              ? 'Student Admin · Year 11'
              : user.role === 'Student'
              ? `Student · Year ${user.yearNumber} (${user.classCode})`
              : user.role === 'Teacher'
              ? `Staff · Class ${user.classCode} Teacher`
              : 'Parent Account'}
          </p>
          <p className="text-[11px] text-stone-400 truncate">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('HomeFeed')}
          className="min-h-[36px] px-3 rounded-xl bg-[#EFECE5] text-xs font-semibold text-stone-800 flex items-center gap-1 shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
      </div>

      {/* Parent Multi-Child Switcher */}
      {isParent && myChildren.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
          <h3 className="text-sm font-semibold text-stone-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1B4332]" />
            <span>Switch Enrolled Child</span>
          </h3>
          <div className="space-y-2">
            {myChildren.map((child) => {
              const active = child.id === activeChildId;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => onSelectChild(child.id)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between ${
                    active
                      ? 'border-[#1B4332] bg-[#1B4332]/8'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-stone-900">
                      {child.fullName} · {child.yearLabel}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      Class {child.classCode} · {child.house}
                    </p>
                  </div>
                  {active && (
                    <span className="text-[11px] font-semibold text-[#1B4332] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* App Preferences */}
      <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-900">Urgent School Alerts</p>
              <p className="text-[11px] text-stone-500">Lock-screen urgent school notices</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={tier1Push}
            onClick={() => setTier1Push((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              tier1Push ? 'bg-[#1B4332]' : 'bg-stone-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                tier1Push ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#F6F0E3] text-[#8C6D32] flex items-center justify-center shrink-0">
              <Languages className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-stone-900">English &amp; Arabic</p>
              <p className="text-[11px] text-stone-500">Bilingual translation helper</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={arabicAuto}
            onClick={() => setArabicAuto((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              arabicAuto ? 'bg-[#1B4332]' : 'bg-stone-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                arabicAuto ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
        {user.canUseLab && (
          <button
            type="button"
            onClick={() => onEnterLab('AlgLab', 'AlgFeed')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-[#1B4332] hover:bg-stone-50"
          >
            <span className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C6A464]" />
              <span>Open Nadeen Lab &amp; Social Media Class</span>
            </span>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>
        )}
        {isTeacher && (
          <button
            type="button"
            onClick={() => onNavigate('AdminReports')}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-stone-800 hover:bg-stone-50"
          >
            <span className="flex items-center gap-2.5">
              <TrendingUp className="w-4 h-4 text-[#1B4332]" />
              <span>Platform &amp; Cafeteria Reports</span>
            </span>
            <ChevronRight className="w-4 h-4 text-stone-400" />
          </button>
        )}
        <button
          type="button"
          onClick={onOpenLockAlert}
          className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-stone-800 hover:bg-stone-50"
        >
          <span className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-[#1B4332]" />
            <span>Preview Lock-Screen Alert</span>
          </span>
          <ChevronRight className="w-4 h-4 text-stone-400" />
        </button>
        <button
          type="button"
          onClick={() => setHelpSupportOpen(true)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-stone-800 hover:bg-stone-50"
        >
          <span className="flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-[#1B4332]" />
            <span>Help &amp; Campus Support</span>
          </span>
          <ChevronRight className="w-4 h-4 text-stone-400" />
        </button>
      </div>

      <button
        type="button"
        onClick={onSignOut}
        className="w-full min-h-[46px] rounded-xl bg-[#1B4332] hover:bg-[#143325] text-white text-xs font-semibold flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        <span>Switch Account / Sign Out</span>
      </button>

      {helpSupportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center p-3"
        >
          <div className="w-full bg-white rounded-3xl p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-stone-900">Nadeen School Support</h3>
              <button
                type="button"
                onClick={() => setHelpSupportOpen(false)}
                className="p-2 rounded-xl hover:bg-stone-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3.5 space-y-1.5 text-xs text-stone-700">
              <p>
                <strong>Dilmunia Campus Desk:</strong> +973 1772 8886
              </p>
              <p>
                <strong>IT &amp; Account Help:</strong> support@nadeen.bh
              </p>
              <p>
                <strong>Cafeteria &amp; Fees:</strong> finance@nadeen.bh
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHelpSupportOpen(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface AdminReportsProps {
  posts: PackPost[];
  circles: CircleAnnouncement[];
  bears: BearSighting[];
  activities: AfterSchoolActivity[];
  lunchTxs: LunchTransaction[];
  invoices: FeeInvoice[];
  childrenList: ChildProfile[];
  onBack: () => void;
}

export const AdminReportsScreen: React.FC<AdminReportsProps> = ({
  posts,
  circles,
  bears,
  activities,
  lunchTxs,
  invoices,
  childrenList,
  onBack,
}) => {
  const totalComments = posts.reduce((s, p) => s + p.comments.length, 0);
  const pendingModCount = posts.filter(
    (p) =>
      p.moderationStatus === 'pending_student_admin' ||
      p.moderationStatus === 'pending_social_admin'
  ).length;
  const metaReplicatedCount =
    circles.filter((c) => c.replicatedToMeta).length +
    bears.filter((b) => b.replicatedToMeta).length;

  const mealTxs = lunchTxs.filter((t) => t.type === 'Meal Purchase');
  const dailyMealTotal = mealTxs.reduce((s, t) => s + Math.abs(t.amountBhd), 0);

  const collectedFees = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((s, i) => s + i.amountBhd, 0);
  const outstandingFees = invoices
    .filter((i) => i.status === 'Unpaid')
    .reduce((s, i) => s + i.amountBhd, 0);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-stone-900">Administration &amp; Reports</h2>
            <p className="text-xs text-stone-500">Live platform activity, meals &amp; fees</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[36px] px-3 rounded-xl bg-[#EFECE5] text-xs font-semibold text-stone-800"
        >
          Done
        </button>
      </div>

      {/* Platform Engagement Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5">
          <p className="text-[11px] text-stone-500">Pack Posts &amp; Comments</p>
          <p className="text-lg font-bold text-[#1B4332] tabular-nums mt-0.5">
            {posts.length} / {totalComments}
          </p>
          <p className="text-[11px] text-stone-500 mt-0.5">{pendingModCount} awaiting review</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5">
          <p className="text-[11px] text-stone-500">IG / FB Replicated</p>
          <p className="text-lg font-bold text-[#1B4332] tabular-nums mt-0.5">
            {metaReplicatedCount} Posts
          </p>
          <p className="text-[11px] text-stone-500 mt-0.5">
            {bears.length} Bear · {circles.length} Circle
          </p>
        </div>
      </div>

      {/* Daily Vendor & Lunch Consumption Report */}
      <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-stone-900">Daily Cafeteria Consumption</h3>
            <p className="text-[11px] text-stone-500">Vendor meal log across students</p>
          </div>
          <span className="font-mono text-sm font-bold text-[#1B4332] tabular-nums">
            BHD {dailyMealTotal.toFixed(3)}
          </span>
        </div>
        <div className="divide-y divide-stone-100">
          {mealTxs.slice(0, 6).map((tx) => {
            const student = childrenList.find((c) => c.id === tx.childId);
            return (
              <div key={tx.id} className="py-2 flex items-center justify-between text-xs gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-stone-800 truncate">
                    {student?.name || 'Student'} · {tx.itemName}
                  </p>
                  <p className="text-[11px] text-stone-400">{tx.dateLabel}</p>
                </div>
                <span className="font-mono font-semibold text-stone-900 tabular-nums shrink-0">
                  BHD {Math.abs(tx.amountBhd).toFixed(3)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Finance & Club Summary */}
      <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-stone-900">Tuition &amp; Club Summary</h3>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3">
            <p className="text-stone-500">Collected (payGCC)</p>
            <p className="font-mono font-bold text-[#1B4332] text-sm mt-0.5 tabular-nums">
              BHD {collectedFees.toFixed(3)}
            </p>
          </div>
          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3">
            <p className="text-stone-500">Pending Invoices</p>
            <p className="font-mono font-bold text-amber-700 text-sm mt-0.5 tabular-nums">
              BHD {outstandingFees.toFixed(3)}
            </p>
          </div>
        </div>
        <div className="space-y-1.5 pt-1">
          {activities.map((act) => (
            <div key={act.id} className="flex items-center justify-between text-xs">
              <span className="text-stone-700 truncate">{act.name}</span>
              <span className="font-mono font-semibold text-[#1B4332] shrink-0 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {act.enrolledCount}/{act.capacity}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
