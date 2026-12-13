import React from 'react';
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
  RotateCcw,
  ShieldCheck,
  Languages,
} from 'lucide-react';
import { NADEEN_ASSETS } from '../data/mockData';
import type { ChildProfile, SessionUser } from '../types/nadeen';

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
  | 'AllApps'
  | 'Profile';

interface RoleHubProps {
  user: SessionUser;
  childrenList: ChildProfile[];
  activeChildId: string;
  onSelectChild: (childId: string) => void;
  onNavigate: (screen: MobileScreenId) => void;
  onEnterLab: () => void;
  onOpenLockAlert: () => void;
  onResetDemo: () => void;
  onSignOut: () => void;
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

  // Strictly curated per-role features (no irrelevant or fake-locked tiles from other roles)
  const roleTiles: {
    id: MobileScreenId | 'NadeenLabAction';
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'HomeFeed',
      title: isYoungStudent ? `Class ${user.classCode} Pack` : 'Nadeen Pack',
      subtitle: isYoungStudent ? 'Class-only feed' : 'Community feed',
      icon: Newspaper,
    },
    { id: 'ChatList', title: 'Nadeen One', subtitle: 'Direct messaging', icon: MessageCircle },
    ...(isParent || isTeacher
      ? [
          {
            id: 'HowlGroups' as const,
            title: 'Nadeen Howl',
            subtitle: isTeacher ? 'Class moderation' : 'Class parent chat',
            icon: Users,
          },
        ]
      : []),
    { id: 'VaultDen', title: 'Nadeen Den', subtitle: 'Student vault', icon: FolderLock },
    { id: 'PulsePolls', title: 'Nadeen Pulse', subtitle: 'Official polls', icon: BarChart3 },
    { id: 'NadeenNow', title: 'Nadeen Now', subtitle: 'Live streams', icon: Radio },
    { id: 'NadeenJoin', title: 'Nadeen Join', subtitle: 'After-school clubs', icon: Calendar },
    { id: 'NadeenBear', title: 'Nadeen Bear', subtitle: 'World photos', icon: Compass },
    { id: 'NadeenCircle', title: 'Nadeen Circle', subtitle: 'Announcements', icon: Bell },
    {
      id: 'NadeenSign',
      title: 'Nadeen Sign',
      subtitle: isParent ? 'eSign permissions' : 'Trip clearance',
      icon: PenTool,
    },
    ...(isTeacher
      ? [
          {
            id: 'PupTracker' as const,
            title: 'Pup Tracker',
            subtitle: 'Excursion GPS map',
            icon: MapPin,
          },
        ]
      : []),
    ...(!isTeacher
      ? [
          { id: 'NadeenPay' as const, title: 'Nadeen Pay', subtitle: 'Lunch wallet', icon: Utensils },
          { id: 'Nadinars' as const, title: 'Nadinars', subtitle: 'Buy & sell', icon: Coins },
        ]
      : []),
    ...(isParent
      ? [
          {
            id: 'NadeenFees' as const,
            title: 'Nadeen Fees',
            subtitle: 'payGCC invoices',
            icon: CreditCard,
          },
        ]
      : []),
    ...(isStudentAdmin || isTeacher
      ? [
          {
            id: 'ModerationQueue' as const,
            title: 'Mod Queue',
            subtitle: isStudentAdmin ? 'Supervised review' : 'Validate & review',
            icon: ShieldAlert,
          },
        ]
      : []),
    ...(user.canUseLab
      ? [
          {
            id: 'NadeenLabAction' as const,
            title: 'Nadeen Lab',
            subtitle: 'AI & coding lab',
            icon: Sparkles,
          },
        ]
      : []),
  ];

  const roleFlowDescription = isParent
    ? 'Parent Flow: Manage family updates, class Howl chats, documents, eSignatures, lunch top-ups, and payGCC tuition invoices.'
    : isTeacher
    ? 'Staff / Teacher Flow: Moderate class Pack & Howl chats, launch Pulse polls & Circle alerts, validate Student Admin reviews, and monitor Pup Tracker GPS.'
    : isStudentAdmin
    ? 'Student Admin Flow: Secondary Pack access, lunch & Nadinars wallet, Nadeen Lab tools, plus supervised AI moderation review.'
    : isYoungStudent
    ? `Year ${user.yearNumber} Student Flow: Safe Class ${user.classCode}-only Pack, teacher messaging, lunch wallet, and Nadinars.`
    : `Year ${user.yearNumber} Student Flow: Community Pack, clubs, lunch wallet, Nadinars marketplace, and Nadeen Lab AI sandbox.`;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-stone-900">Your Nadeen Wolf Features</h2>
          <button
            type="button"
            onClick={onOpenLockAlert}
            className="min-h-[36px] px-3 rounded-xl bg-[#EFECE5] text-[#1B4332] text-[11px] font-semibold whitespace-nowrap shrink-0"
          >
            Tier-1 Alert
          </button>
        </div>
        <p className="text-xs text-stone-600 leading-relaxed">{roleFlowDescription}</p>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {roleTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => {
                if (tile.id === 'NadeenLabAction') {
                  onEnterLab();
                } else {
                  onNavigate(tile.id);
                }
              }}
              className="rounded-2xl p-3 text-left border bg-white border-stone-200/90 hover:border-[#1B4332] active:scale-[0.98] transition-all flex flex-col justify-between min-h-[100px]"
            >
              <div className="w-8 h-8 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center">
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
  onResetDemo,
  onSignOut,
}) => {
  const isParent = user.role === 'Parent';
  const myChildren = childrenList.filter((c) => user.childrenIds.includes(c.id));

  const roleCapabilities: string[] =
    user.role === 'Parent'
      ? [
          'Nadeen Pack community feed, Circle, Bear, Now & Join',
          'Nadeen Howl auto-enrolled parent class groups',
          'Nadeen Den documents & DocuSign / Adobe Sign eSigning',
          'Nadeen Pay lunch top-up & Parent-Only payGCC Fees',
        ]
      : user.role === 'Teacher'
      ? [
          'Edit, hide, or remove posts from your classes & students',
          'Moderate Nadeen Howl class chats & validate Student Admins',
          'Create Nadeen Pulse polls & Circle announcements',
          'Nadeen Pup Tracker live GPS excursion map',
        ]
      : user.role === 'StudentAdmin'
      ? [
          'Supervised moderation queue (validated by Social Admin)',
          'Full Secondary Pack, clubs, lunch wallet & Nadinars',
          'Nadeen Lab AI Coach, Alg Lab, Poll & Coding Sandboxes',
          'Financial Portal & tuition invoices strictly restricted',
        ]
      : (user.yearNumber ?? 10) <= 5
      ? [
          `Closed Class ${user.classCode} social feed only`,
          'Direct teacher messaging & class Pulse polls',
          'Nadeen Pay lunch menu & Nadinars virtual currency',
          'Tuition billing & parent chats strictly restricted',
        ]
      : [
          'Secondary Pack feed with AI tone & privacy protection',
          'Nadeen Pay lunch wallet & Nadinars marketplace',
          'Nadeen Lab (AI Coach, Alg Lab, Poll & Coding Sandboxes)',
          'Financial Portal & tuition invoices strictly restricted',
        ];

  return (
    <div className="space-y-4">
      {/* Authenticated User Card */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-3">
        <img
          src={NADEEN_ASSETS.wolfCrest}
          alt={user.name}
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-full object-cover shrink-0"
        />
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
          <span>Back</span>
        </button>
      </div>

      {/* Parent Multi-Child Switcher */}
      {isParent && myChildren.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
          <h3 className="text-sm font-semibold text-stone-900">Enrolled Children</h3>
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
                    <span className="text-[11px] font-semibold text-[#1B4332]">Active</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Role Access Summary */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1B4332]" />
          <h3 className="text-sm font-semibold text-stone-900">Account Permissions</h3>
        </div>
        <ul className="space-y-1.5 text-xs text-stone-600">
          {roleCapabilities.map((cap) => (
            <li key={cap} className="flex items-start gap-2">
              <span className="text-[#1B4332] font-bold">·</span>
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
        {user.canUseLab && (
          <button
            type="button"
            onClick={onEnterLab}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-[#1B4332] hover:bg-stone-50"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C6A464]" />
              <span>Open Nadeen Lab (Student Sandbox)</span>
            </span>
            <span>→</span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenLockAlert}
          className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-stone-800 hover:bg-stone-50"
        >
          <span className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#1B4332]" />
            <span>Preview Tier-1 Bilingual Lock-Screen Alert</span>
          </span>
          <span>→</span>
        </button>
        <div className="px-4 py-3.5 flex items-center justify-between text-xs text-stone-600">
          <span className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-[#1B4332]" />
            <span>English &amp; Arabic Translation</span>
          </span>
          <span className="font-semibold text-[#1B4332]">Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onResetDemo}
          className="min-h-[44px] rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset App Data</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[44px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
