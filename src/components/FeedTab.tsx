import React, { useState } from 'react';
import {
  Heart,
  MessageSquare,
  Share2,
  CheckCircle2,
  ShieldAlert,
  Lock,
  Plus,
  Bell,
  Newspaper,
  Play,
  Users,
  Calendar,
  MapPin,
  Edit3,
  Trash2,
  X,
  Radio,
  Compass,
  Navigation,
  Battery,
  Check,
  AlertTriangle,
  Sparkles,
  Video,
  Search,
  Globe,
  Clock,
  ShieldCheck,
  UserCheck,
  Volume2,
  VolumeX,
  Pause,
  Send,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';
import { censorBadWords, NADEEN_ASSETS } from '../data/mockData';
import type {
  AfterSchoolActivity,
  BearSighting,
  ChatThread,
  ChildProfile,
  CircleAnnouncement,
  FeedSubSection,
  LiveEventStream,
  PackPost,
  PulsePoll,
  PupStudentLocation,
  SessionUser,
  StoryItem,
} from '../types/nadeen';

interface FeedTabProps {
  user: SessionUser;
  childrenList?: ChildProfile[];
  subSection: FeedSubSection;
  onSubSectionChange: (next: FeedSubSection) => void;
  stories: StoryItem[];
  posts: PackPost[];
  polls: PulsePoll[];
  circles: CircleAnnouncement[];
  bears: BearSighting[];
  streams: LiveEventStream[];
  activities: AfterSchoolActivity[];
  pupStudents: PupStudentLocation[];
  chats?: ChatThread[];
  onToggleLikePost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onVotePoll: (pollId: string, optionId: string) => void;
  onCreatePost: (
    content: string,
    image: string | undefined,
    status: PackPost['moderationStatus'],
    flaggedReason?: string,
    options?: { mediaType?: 'image' | 'video'; classOnly?: boolean }
  ) => void;
  onEditPost: (postId: string, newContent: string) => void;
  onDeletePost: (postId: string) => void;
  onStudentAdminDecision: (postId: string, decision: 'approved' | 'rejected') => void;
  onTeacherValidateModeration: (postId: string, approve: boolean) => void;
  onCreateCircle: (title: string, body: string, targetGroup: string, tierOne: boolean) => void;
  onAcknowledgeCircle?: (circleId: string) => void;
  onAddBearSighting: (location: string, country: string, caption: string, image?: string) => void;
  onToggleLikeBear: (bearId: string) => void;
  onToggleEnrollActivity: (
    activityId: string,
    details?: { childName: string; pickupMethod: string; medicalNote?: string }
  ) => void;
  onCreateActivity?: (draft: {
    name: string;
    dayTime: string;
    coach: string;
    location: string;
    yearRange: string;
    capacity: number;
  }) => void;
  onOpenLockScreenPreview: (circle: CircleAnnouncement) => void;
  onUpdatePupStudentStatus: (studentId: string) => void;
  onSimulatePupMovement?: () => void;
  onToggleMetaCircle?: (circleId: string) => void;
  onToggleMetaBear?: (bearId: string) => void;
  onToggleMetaStream?: (streamId: string) => void;
}

export const FeedTab: React.FC<FeedTabProps> = ({
  user,
  childrenList = [],
  subSection,
  onSubSectionChange,
  stories,
  posts,
  polls,
  circles,
  bears,
  streams,
  activities,
  pupStudents,
  chats = [],
  onToggleLikePost,
  onAddComment,
  onVotePoll,
  onCreatePost,
  onEditPost,
  onDeletePost,
  onStudentAdminDecision,
  onTeacherValidateModeration,
  onCreateCircle,
  onAcknowledgeCircle,
  onAddBearSighting,
  onToggleLikeBear,
  onToggleEnrollActivity,
  onCreateActivity,
  onOpenLockScreenPreview,
  onUpdatePupStudentStatus,
  onSimulatePupMovement,
  onToggleMetaCircle,
  onToggleMetaBear,
  onToggleMetaStream,
}) => {
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);
  const [securityToast, setSecurityToast] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | undefined>(undefined);
  const [newPostMediaType, setNewPostMediaType] = useState<'image' | 'video'>('image');
  const [teacherClassOnly, setTeacherClassOnly] = useState(false);
  const [composerCoachLoading, setComposerCoachLoading] = useState(false);
  const [composerCoachTip, setComposerCoachTip] = useState<{
    tip: string;
    translation: string;
    tonePct: number;
  } | null>(null);
  const [playingPostVideoId, setPlayingPostVideoId] = useState<string | null>(null);
  const [checkingPost, setCheckingPost] = useState(false);
  const [postFeedback, setPostFeedback] = useState('');
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Circle state
  const [showArabicMap, setShowArabicMap] = useState<Record<string, boolean>>({});
  const [circleFormOpen, setCircleFormOpen] = useState(false);
  const [circleGroupFormOpen, setCircleGroupFormOpen] = useState(false);
  const [circleGroups, setCircleGroups] = useState<
    { id: string; name: string; subset: string; membersCount: number }[]
  >([
    { id: 'cg-all', name: 'Whole Community', subset: 'All Parents, Students & Staff', membersCount: 640 },
    { id: 'cg-y5', name: 'Year 5 Parents', subset: 'Year 5A & 5B Guardians', membersCount: 48 },
    { id: 'cg-sec', name: 'Secondary Teachers', subset: 'Years 7–11 Faculty', membersCount: 34 },
    { id: 'cg-guard', name: 'Crossing Guards', subset: 'Campus Gate & Bus Safety', membersCount: 12 },
    { id: 'cg-fin', name: 'Finance Team', subset: 'Bursar & Billing Office', membersCount: 8 },
  ]);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupSubset, setNewGroupSubset] = useState('Teachers & Support Staff');
  const [circleTitle, setCircleTitle] = useState('');
  const [circleBody, setCircleBody] = useState('');
  const [circleTarget, setCircleTarget] = useState('Whole Community');
  const [circleTierOne, setCircleTierOne] = useState(false);

  // Bear state
  const [bearFormOpen, setBearFormOpen] = useState(false);
  const [bearLoc, setBearLoc] = useState('');
  const [bearCountry, setBearCountry] = useState('Bahrain');
  const [bearCaption, setBearCaption] = useState('');
  const [bearImageChoice, setBearImageChoice] = useState<string>(NADEEN_ASSETS.nadeenBear);
  const [activeBearModalId, setActiveBearModalId] = useState<string | null>(null);

  // Now live stream player state
  const [activeStreamModalId, setActiveStreamModalId] = useState<string | null>(null);
  const [streamPlaying, setStreamPlaying] = useState(true);
  const [streamMuted, setStreamMuted] = useState(false);
  const [streamCommentDraft, setStreamCommentDraft] = useState('');
  const [streamComments, setStreamComments] = useState<
    Record<string, { id: string; author: string; text: string; time: string }[]>
  >({
    'stream-1': [
      {
        id: 'sc-1',
        author: 'Noora Al-Khalifa',
        text: 'Go Muharraq Emerald! Great sportsmanship on the relay track.',
        time: '2m ago',
      },
      {
        id: 'sc-2',
        author: 'Mr. Davies',
        text: 'Year 5 boys final starting in Lane 3 shortly.',
        time: '1m ago',
      },
    ],
  });
  const [streamReactions, setStreamReactions] = useState<Record<string, number>>({
    'stream-1': 64,
    'stream-2': 12,
  });
  const [remindedStreamIds, setRemindedStreamIds] = useState<Record<string, boolean>>({});

  // Join multi-step registration & management state
  const [activeActivityId, setActiveActivityId] = useState<string | null>(null);
  const [joinStep, setJoinStep] = useState<
    'details' | 'form' | 'confirmed' | 'manage' | 'withdraw' | 'roster'
  >('details');
  const [joinChildName, setJoinChildName] = useState('');
  const [joinPickupMethod, setJoinPickupMethod] = useState('Parent Pickup · Main Gate');
  const [joinMedicalNote, setJoinMedicalNote] = useState('');
  const [joinConsent, setJoinConsent] = useState(true);
  const [withdrawReason, setWithdrawReason] = useState('Schedule clash with another activity');
  const [clubFormOpen, setClubFormOpen] = useState(false);
  const [clubName, setClubName] = useState('');
  const [clubDayTime, setClubDayTime] = useState('Wed · 2:45–3:45 PM');
  const [clubLocation, setClubLocation] = useState('Innovation Studio');
  const [clubYearRange, setClubYearRange] = useState('Years 4–9');
  const [clubCapacity, setClubCapacity] = useState('18');

  // Admin Global Search modal state
  const [adminSearchOpen, setAdminSearchOpen] = useState(false);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');

  // Pup Tracker state
  const [selectedPupId, setSelectedPupId] = useState<string>(pupStudents[5]?.id || pupStudents[0]?.id);
  const [pupViewMode, setPupViewMode] = useState<'Map' | 'List'>('Map');
  const [wristbandCheckOpen, setWristbandCheckOpen] = useState(false);
  const [bandPingedIds, setBandPingedIds] = useState<Record<string, boolean>>({});

  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
  const isTeacher = user.role === 'Teacher';
  const isStudentAdmin = user.role === 'StudentAdmin';

  const triggerSecurityWarning = () => {
    setSecurityToast(
      'Privacy Protection: Copying, downloading, or sharing student photos outside Nadeen Wolf is restricted.'
    );
    window.setTimeout(() => setSecurityToast(''), 3600);
  };

  const showActionFeedback = (msg: string) => {
    setPostFeedback(msg);
    window.setTimeout(() => {
      setPostFeedback((curr) => (curr === msg ? '' : curr));
    }, 3800);
  };

  const activeActivity = activities.find((a) => a.id === activeActivityId) || null;
  const activeStreamModal = streams.find((s) => s.id === activeStreamModalId) || null;
  const activeBearModal = bears.find((b) => b.id === activeBearModalId) || null;

  const getConflictingActivity = (act: AfterSchoolActivity) => {
    const dayTokens = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'].filter((d) =>
      act.dayTime.includes(d)
    );
    return activities.find(
      (other) =>
        other.enrolled &&
        other.id !== act.id &&
        dayTokens.some((d) => other.dayTime.includes(d))
    );
  };

  const openActivityFlow = (
    act: AfterSchoolActivity,
    preferredStep?: 'details' | 'form' | 'manage' | 'roster'
  ) => {
    const defaultChild =
      childrenList.length > 0
        ? `${childrenList[0].fullName} (${childrenList[0].yearLabel})`
        : user.role === 'Student' || user.role === 'StudentAdmin'
        ? `${user.name} (Year ${user.yearNumber})`
        : 'Layla Al-Khalifa (Year 5)';
    setActiveActivityId(act.id);
    setJoinChildName(act.enrolledChildName || defaultChild);
    setJoinPickupMethod(act.pickupMethod || 'Parent Pickup · Main Gate');
    setJoinMedicalNote(act.medicalNote || '');
    setJoinConsent(true);
    setWithdrawReason('Schedule clash with another activity');
    setJoinStep(preferredStep || (act.enrolled ? 'manage' : 'details'));
  };

  const visibleSubTabs: {
    id: FeedSubSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'Pack', label: 'Feed', icon: Newspaper },
    { id: 'Circle', label: 'Alerts', icon: Bell },
    { id: 'Bear', label: 'Bear', icon: Compass },
    { id: 'Now', label: 'Live', icon: Radio },
    { id: 'Join', label: 'Clubs', icon: Calendar },
    ...(isStudentAdmin || isTeacher
      ? [{ id: 'Moderation' as FeedSubSection, label: 'Review', icon: ShieldAlert }]
      : []),
    ...(isTeacher
      ? [{ id: 'PupTracker' as FeedSubSection, label: 'GPS', icon: MapPin }]
      : []),
  ];

  // Filter Pack posts by year-tier rules
  const publishedPosts = posts.filter((p) => {
    if (p.moderationStatus !== 'published') return false;
    if (isYoungStudent) {
      return p.yearScope === `Year ${user.yearNumber}` || p.classCode === user.classCode;
    }
    return true;
  });

  const moderationQueuePosts = posts.filter(
    (p) =>
      p.moderationStatus === 'pending_student_admin' ||
      p.moderationStatus === 'pending_social_admin'
  );

  const handleAiCoachComposer = async () => {
    if (!newPostText.trim()) return;
    setComposerCoachLoading(true);
    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: newPostText.trim(), targetLanguage: 'Arabic' }),
      });
      if (res.ok) {
        const data = await res.json();
        setComposerCoachTip({
          tip: data.constructiveTip || 'Clear, supportive post for the school community.',
          translation: data.translation || '',
          tonePct: data.respectfulTonePercent ?? 95,
        });
      }
    } catch {
      setComposerCoachTip({
        tip: 'Keep personal phone numbers and private student details out of community posts.',
        translation: '',
        tonePct: 92,
      });
    } finally {
      setComposerCoachLoading(false);
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    setCheckingPost(true);
    setPostFeedback('');

    const { censored, replacedCount } = censorBadWords(newPostText.trim());
    const postOpts = {
      mediaType: newPostImage ? newPostMediaType : undefined,
      classOnly: isTeacher && teacherClassOnly,
    };

    try {
      const res = await fetch('/api/ai/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: censored, context: 'nadeen_pack_post' }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.decision === 'approved') {
          onCreatePost(data.censoredText || censored, newPostImage, 'published', undefined, postOpts);
          setNewPostText('');
          setNewPostImage(undefined);
          setComposerCoachTip(null);
          setComposerOpen(false);
          setPostFeedback(
            replacedCount > 0
              ? 'Published with auto-censor applied and AI Tone verification.'
              : 'Published with AI Tone Verified.'
          );
        } else {
          onCreatePost(
            data.censoredText || censored,
            newPostImage,
            'pending_student_admin',
            data.explanation || 'Flagged by AI Safety Filter for human moderation review.',
            postOpts
          );
          setNewPostText('');
          setNewPostImage(undefined);
          setComposerCoachTip(null);
          setComposerOpen(false);
          setPostFeedback('Held by AI Safety Filter — routed to Moderation Queue for human review.');
        }
      } else {
        const needsReview =
          /\b\d{4}[-\s]?\d{4}\b/.test(censored) ||
          replacedCount > 0 ||
          /unfair|hate|terrible/i.test(censored);
        if (needsReview) {
          onCreatePost(
            censored,
            newPostImage,
            'pending_student_admin',
            'Flagged for tone or personal contact details review.',
            postOpts
          );
          setPostFeedback('Routed to Moderation Queue for human review before release.');
        } else {
          onCreatePost(censored, newPostImage, 'published', undefined, postOpts);
          setPostFeedback('Published to The Pack.');
        }
        setNewPostText('');
        setNewPostImage(undefined);
        setComposerCoachTip(null);
        setComposerOpen(false);
      }
    } catch {
      onCreatePost(censored, newPostImage, 'published', undefined, postOpts);
      setNewPostText('');
      setNewPostImage(undefined);
      setComposerCoachTip(null);
      setComposerOpen(false);
    } finally {
      setCheckingPost(false);
    }
  };

  const handleCommentSubmit = (postId: string) => {
    const raw = (commentInputs[postId] || '').trim();
    if (!raw) return;
    const { censored } = censorBadWords(raw);
    onAddComment(postId, censored);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const selectedPup = pupStudents.find((s) => s.id === selectedPupId) || pupStudents[0];

  return (
    <div className="space-y-4">
      {/* Sub-navigation bar for Feed Modules */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {isTeacher && (
          <button
            type="button"
            onClick={() => setAdminSearchOpen(true)}
            aria-label="Search all posts and comments"
            className="min-h-[40px] px-3 rounded-xl bg-white border border-stone-200 hover:border-[#1B4332] text-[#1B4332] text-xs font-semibold flex items-center gap-1.5 shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        )}
        {visibleSubTabs.map((item) => {
          const active = subSection === item.id;
          const SubIcon = item.icon;
          const badgeCount =
            item.id === 'Moderation'
              ? moderationQueuePosts.length
              : item.id === 'Circle'
              ? circles.filter((c) => !c.acknowledged).length
              : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSubSectionChange(item.id)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-[#1B4332] text-white shadow-2xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
              }`}
            >
              <SubIcon className={`w-3.5 h-3.5 ${active ? 'text-[#D4B77E]' : 'text-[#1B4332]'}`} />
              <span>{item.label}</span>
              {badgeCount > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                    active ? 'bg-[#C6A464] text-white' : 'bg-[#F6F0E3] text-[#8C6D32]'
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Security / Copy-Paste Toast */}
      {securityToast && (
        <div
          role="alert"
          className="rounded-xl bg-[#1B4332] text-white px-4 py-3 text-xs flex items-center gap-2.5 shadow-md"
        >
          <ShieldAlert className="w-4 h-4 text-[#D4B77E] shrink-0" />
          <span>{securityToast}</span>
        </div>
      )}

      {postFeedback && (
        <div className="rounded-xl bg-white border border-stone-200 px-4 py-2.5 text-xs text-[#1B4332] font-medium flex items-center justify-between gap-2">
          <span>{postFeedback}</span>
          <button
            type="button"
            onClick={() => setPostFeedback('')}
            className="text-stone-400 hover:text-stone-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ================= THE PACK ================= */}
      {subSection === 'Pack' && (
        <>
          {/* Class Space Header for Young Students */}
          {isYoungStudent && (
            <div className="rounded-2xl bg-[#F6F0E3] border border-[#C6A464]/40 px-4 py-3 text-xs text-stone-800 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1B4332]">
                  Class {user.classCode} Feed
                </p>
                <p className="text-stone-600 mt-0.5">
                  Shared with your Year {user.yearNumber} classmates and Mrs. Lin.
                </p>
              </div>
            </div>
          )}

          {/* Stories Row matching Page 2 */}
          <section aria-label="Campus Highlights" className="bg-white rounded-2xl border border-stone-200/80 p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold text-stone-500">Campus Highlights</h2>
              <button
                type="button"
                onClick={() => setComposerOpen((v) => !v)}
                className="min-h-[36px] px-3 rounded-lg bg-[#1B4332] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#143325] whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post to Pack</span>
              </button>
            </div>
            <div className="flex items-start gap-3.5 overflow-x-auto no-scrollbar pb-1">
              {stories.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveStory(story)}
                  className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] group"
                >
                  <div className="w-14 h-14 rounded-full p-0.5 border-2 border-[#C6A464] overflow-hidden">
                    <img
                      src={story.image}
                      alt={story.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-[11px] font-medium text-stone-700 truncate w-full text-center">
                    {story.title}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Post Composer */}
          {composerOpen && (
            <form
              onSubmit={handlePublishPost}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">
                  {isYoungStudent
                    ? `Share with Class ${user.classCode}`
                    : 'Share with Nadeen Pack'}
                </h3>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="text-stone-400 hover:text-stone-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                placeholder="Share a campus update with the community..."
                className="w-full p-3 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#1B4332]"
              />
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-xs text-stone-500 shrink-0">Media:</span>
                {[
                  { label: 'None', val: undefined, type: 'image' as const },
                  { label: 'Classroom Photo', val: NADEEN_ASSETS.classroomTablets, type: 'image' as const },
                  { label: 'Sports Photo', val: NADEEN_ASSETS.sportsDay, type: 'image' as const },
                  { label: 'Campus Video', val: NADEEN_ASSETS.codingClub, type: 'video' as const },
                ].map((opt) => {
                  const selected =
                    newPostImage === opt.val && (!opt.val || newPostMediaType === opt.type);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setNewPostImage(opt.val);
                        setNewPostMediaType(opt.type);
                      }}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        selected
                          ? 'bg-[#1B4332]/10 border-[#1B4332] text-[#1B4332]'
                          : 'border-stone-200 text-stone-600'
                      }`}
                    >
                      {opt.type === 'video' && <Video className="w-3 h-3" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {isTeacher && (
                <div className="flex items-center justify-between gap-2 text-xs bg-[#FAF9F6] px-3 py-2 rounded-xl border border-stone-200/80">
                  <span className="text-stone-700 font-medium">
                    Restrict audience to Class {user.classCode} only
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={teacherClassOnly}
                    onClick={() => setTeacherClassOnly((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      teacherClassOnly ? 'bg-[#1B4332]' : 'bg-stone-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        teacherClassOnly ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              )}

              {composerCoachTip && (
                <div className="rounded-xl bg-[#F6F0E3] border border-[#C6A464]/40 p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#1B4332]">
                    <span>AI Suggestion ({composerCoachTip.tonePct}% Respectful)</span>
                    <button
                      type="button"
                      onClick={() => setComposerCoachTip(null)}
                      className="text-stone-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-stone-700">{composerCoachTip.tip}</p>
                  {composerCoachTip.translation && (
                    <div className="pt-1.5 border-t border-[#C6A464]/25 flex items-center justify-between gap-2">
                      <p dir="rtl" className="text-[#1B4332] text-right flex-1">
                        {composerCoachTip.translation}
                      </p>
                      <button
                        type="button"
                        onClick={() => setNewPostText(composerCoachTip.translation)}
                        className="px-2 py-1 rounded-md bg-white text-[#1B4332] font-semibold shrink-0"
                      >
                        Use AR
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={composerCoachLoading || !newPostText.trim()}
                  onClick={handleAiCoachComposer}
                  className="min-h-[40px] px-3 rounded-xl bg-[#EFECE5] hover:bg-[#e5e0d4] disabled:opacity-50 text-[#1B4332] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A464]" />
                  <span>{composerCoachLoading ? 'Checking...' : 'AI Feedback & Translate'}</span>
                </button>
                <button
                  type="submit"
                  disabled={checkingPost || !newPostText.trim()}
                  className="min-h-[40px] px-4 rounded-xl bg-[#1B4332] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {checkingPost ? 'AI Checking...' : 'Check & Post'}
                </button>
              </div>
            </form>
          )}

          {/* Feed Posts */}
          <div className="space-y-4">
            {publishedPosts.map((post) => {
              const embeddedPoll = post.embeddedPollId
                ? polls.find((pl) => pl.id === post.embeddedPollId)
                : undefined;
              const isEditing = editingPostId === post.id;

              return (
                <article
                  key={post.id}
                  onCopy={(e) => {
                    e.preventDefault();
                    triggerSecurityWarning();
                  }}
                  className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden select-none"
                >
                  {/* Post Header */}
                  <div className="p-4 pb-3 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-xs font-bold flex items-center justify-center shrink-0">
                        {post.authorName
                          .split(' ')
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-stone-900 truncate">
                          {post.authorName}
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          {post.campus} · {post.timeAgo}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {post.aiToneVerified && (
                        <span className="flex items-center gap-1 text-xs font-medium text-[#8C6D32] whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A464]" />
                          AI Tone Verified
                        </span>
                      )}
                      {isTeacher && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label="Edit post"
                            onClick={() => {
                              setEditingPostId(post.id);
                              setEditingText(post.content);
                            }}
                            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Remove post"
                            onClick={() => onDeletePost(post.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Protected Media (Images & Videos) */}
                  {post.image && (
                    <div
                      onContextMenu={(e) => {
                        e.preventDefault();
                        triggerSecurityWarning();
                      }}
                      className="relative bg-stone-900"
                    >
                      <img
                        src={post.image}
                        alt={post.authorName}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className={`w-full h-56 object-cover pointer-events-none ${
                          post.mediaType === 'video' ? 'opacity-80' : ''
                        }`}
                      />
                      {post.mediaType === 'video' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/25">
                          <button
                            type="button"
                            onClick={() =>
                              setPlayingPostVideoId((curr) => (curr === post.id ? null : post.id))
                            }
                            className="min-h-[44px] px-4 rounded-full bg-white/95 text-[#1B4332] text-xs font-bold flex items-center gap-2 shadow-md"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>
                              {playingPostVideoId === post.id
                                ? 'Playing Campus Clip · 0:18'
                                : 'Play Campus Video'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Body */}
                  <div className="p-4 pt-3 space-y-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full p-2.5 text-sm border border-stone-300 rounded-xl"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingPostId(null)}
                            className="px-3 py-1.5 text-xs text-stone-600"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onEditPost(post.id, editingText);
                              setEditingPostId(null);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold bg-[#1B4332] text-white rounded-lg"
                          >
                            Save Edit
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-stone-800 leading-relaxed">{post.content}</p>
                    )}

                    {/* Action Row */}
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => onToggleLikePost(post.id)}
                          className={`min-h-[36px] flex items-center gap-1.5 font-medium tabular-nums ${
                            post.likedByMe ? 'text-[#1B4332]' : 'hover:text-stone-900'
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              post.likedByMe ? 'fill-[#1B4332] text-[#1B4332]' : ''
                            }`}
                          />
                          <span>Likes ({post.likes})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenCommentsId((curr) => (curr === post.id ? null : post.id))
                          }
                          className="min-h-[36px] flex items-center gap-1.5 font-medium tabular-nums hover:text-stone-900"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Comments ({post.comments.length})</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={triggerSecurityWarning}
                        aria-label="Community share policy"
                        className="min-h-[36px] px-2 flex items-center gap-1 text-stone-500 hover:text-[#1B4332]"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Comments Thread */}
                    {openCommentsId === post.id && (
                      <div className="pt-3 border-t border-stone-100 space-y-2.5">
                        {post.comments.length === 0 ? (
                          <p className="text-xs text-stone-500">No comments yet. Be kind and start the conversation.</p>
                        ) : (
                          post.comments.map((c) => (
                            <div key={c.id} className="text-xs space-y-0.5">
                              <p className="font-semibold text-stone-900">
                                {c.author}{' '}
                                <span className="font-normal text-stone-500">
                                  · {c.roleLabel} · {c.timeAgo}
                                </span>
                              </p>
                              <p className="text-stone-700">{c.text}</p>
                            </div>
                          ))
                        )}
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((p) => ({ ...p, [post.id]: e.target.value }))
                            }
                            placeholder="Write a comment..."
                            className="flex-1 min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl focus:outline-none focus:border-[#1B4332]"
                          />
                          <button
                            type="button"
                            onClick={() => handleCommentSubmit(post.id)}
                            className="min-h-[40px] px-3.5 rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Embedded Pack Voice Poll matching Page 2 Screenshot */}
                    {embeddedPoll && (
                      <div className="pt-3 border-t border-stone-100 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-stone-900">
                            {embeddedPoll.title}
                          </span>
                          <span className="text-xs text-stone-500">
                            {embeddedPoll.audience}
                          </span>
                        </div>
                        <p className="text-xs text-stone-700">{embeddedPoll.question}</p>
                        <div className="space-y-2">
                          {embeddedPoll.options.map((opt, idx) => {
                            const total = embeddedPoll.options.reduce((s, o) => s + o.votes, 0) || 1;
                            const pct = Math.round((opt.votes / total) * 100);
                            const selected = embeddedPoll.votedOptionId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  onVotePoll(embeddedPoll.id, opt.id);
                                  showActionFeedback(`Vote recorded for "${opt.label}".`);
                                }}
                                className={`w-full text-left rounded-xl p-2.5 border transition-colors ${
                                  selected
                                    ? 'border-[#1B4332] bg-[#1B4332]/5'
                                    : 'border-stone-200 hover:border-stone-300'
                                }`}
                              >
                                <div className="flex items-center justify-between text-xs font-medium text-stone-800 mb-1.5">
                                  <span>{opt.label}</span>
                                  <span className="tabular-nums font-semibold">{pct}%</span>
                                </div>
                                <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      idx === 0 ? 'bg-[#C6A464]' : 'bg-[#1B4332]'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* ================= NADEEN CIRCLE ================= */}
      {subSection === 'Circle' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-stone-900 truncate">
                  School Alerts · Circle
                </h2>
                <p className="text-xs text-stone-500 truncate">
                  Official notices &amp; read receipts
                </p>
              </div>
            </div>
            {isTeacher && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCircleGroupFormOpen((v) => !v);
                    setCircleFormOpen(false);
                  }}
                  className="min-h-[40px] px-2.5 rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold whitespace-nowrap flex items-center gap-1"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>+ Group</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCircleFormOpen((v) => !v);
                    setCircleGroupFormOpen(false);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Notice</span>
                </button>
              </div>
            )}
          </div>

          {circleGroupFormOpen && isTeacher && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newGroupName.trim()) return;
                const cleanName = newGroupName.trim();
                const exists = circleGroups.some(
                  (g) => g.name.toLowerCase() === cleanName.toLowerCase()
                );
                if (!exists) {
                  setCircleGroups((prev) => [
                    ...prev,
                    {
                      id: `cg-${Date.now()}`,
                      name: cleanName,
                      subset: newGroupSubset,
                      membersCount: 18,
                    },
                  ]);
                }
                setCircleTarget(cleanName);
                setNewGroupName('');
                setCircleGroupFormOpen(false);
                setCircleFormOpen(true);
                showActionFeedback(
                  `Created target group "${cleanName}". Ready to compose announcement.`
                );
              }}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">
                  Create Circle Notification Group
                </h3>
                <button
                  type="button"
                  onClick={() => setCircleGroupFormOpen(false)}
                  className="text-stone-400 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Group name (e.g. Primary Bus Monitors)"
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
              />
              <select
                value={newGroupSubset}
                onChange={(e) => setNewGroupSubset(e.target.value)}
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
              >
                <option>Teachers &amp; Support Staff</option>
                <option>Primary Parents (Years 1–6)</option>
                <option>Secondary Parents (Years 7–11)</option>
                <option>Crossing Guards &amp; Campus Security</option>
                <option>Finance &amp; Administration Team</option>
              </select>
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
              >
                Save Target Group &amp; Send Notice
              </button>
            </form>
          )}

          {isTeacher && (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-3 space-y-1.5">
              <p className="text-[11px] font-semibold text-stone-500">
                Active Notification Target Groups ({circleGroups.length})
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {circleGroups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setCircleTarget(g.name);
                      setCircleFormOpen(true);
                      setCircleGroupFormOpen(false);
                    }}
                    className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                      circleTarget === g.name && circleFormOpen
                        ? 'bg-[#1B4332] text-white border-[#1B4332]'
                        : 'bg-[#FAF9F6] text-stone-700 border-stone-200 hover:border-[#1B4332]/40'
                    }`}
                  >
                    {g.name} ({g.membersCount})
                  </button>
                ))}
              </div>
            </div>
          )}

          {circleFormOpen && isTeacher && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!circleTitle.trim() || !circleBody.trim()) return;
                onCreateCircle(circleTitle.trim(), circleBody.trim(), circleTarget, circleTierOne);
                setCircleTitle('');
                setCircleBody('');
                setCircleFormOpen(false);
                showActionFeedback(`Circle notice sent to ${circleTarget}.`);
              }}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-stone-900">Publish Targeted Circle Notice</h3>
              <input
                type="text"
                value={circleTitle}
                onChange={(e) => setCircleTitle(e.target.value)}
                placeholder="Announcement headline"
                className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
              />
              <textarea
                rows={2}
                value={circleBody}
                onChange={(e) => setCircleBody(e.target.value)}
                placeholder="Official message..."
                className="w-full p-3 text-sm border border-stone-200 rounded-xl"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={circleTarget}
                  onChange={(e) => setCircleTarget(e.target.value)}
                  className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
                >
                  {circleGroups.map((g) => (
                    <option key={g.id} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-xs text-stone-700">
                  <input
                    type="checkbox"
                    checked={circleTierOne}
                    onChange={(e) => setCircleTierOne(e.target.checked)}
                    className="rounded"
                  />
                  <span>Tier-1 Lock-Screen Alert</span>
                </label>
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
              >
                Send to {circleTarget}
              </button>
            </form>
          )}

          {circles.map((circle) => {
            const showAr = !!showArabicMap[circle.id];
            return (
              <article
                key={circle.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                  <span>
                    {circle.targetGroup} · {circle.timestamp}
                  </span>
                  {circle.tierOneAlert && (
                    <span className="font-semibold text-[#1B4332]">Tier-1 Alert</span>
                  )}
                </div>
                <h3
                  dir={showAr ? 'rtl' : 'ltr'}
                  className={`text-sm font-semibold text-stone-900 ${showAr ? 'text-right' : ''}`}
                >
                  {showAr ? circle.titleAr : circle.title}
                </h3>
                <p
                  dir={showAr ? 'rtl' : 'ltr'}
                  className={`text-sm text-stone-700 leading-relaxed ${showAr ? 'text-right' : ''}`}
                >
                  {showAr ? circle.bodyAr : circle.body}
                </p>
                <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setShowArabicMap((prev) => ({ ...prev, [circle.id]: !prev[circle.id] }))
                    }
                    className="min-h-[36px] text-xs font-semibold text-[#1B4332] hover:underline"
                  >
                    {showAr ? 'View in English' : 'Translate to Arabic'}
                  </button>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isTeacher && onToggleMetaCircle && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleMetaCircle(circle.id);
                          showActionFeedback(
                            circle.replicatedToMeta
                              ? 'Removed from public IG / FB feed.'
                              : 'Shared notice to Nadeen School Instagram & Facebook.'
                          );
                        }}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                          circle.replicatedToMeta
                            ? 'bg-[#1B4332] text-white'
                            : 'bg-[#F5F4F0] text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        <Globe className="w-3 h-3" />
                        <span>{circle.replicatedToMeta ? 'IG & FB Live ✓' : 'Share IG / FB'}</span>
                      </button>
                    )}
                    {onAcknowledgeCircle && (
                      <button
                        type="button"
                        disabled={circle.acknowledged}
                        onClick={() => {
                          onAcknowledgeCircle(circle.id);
                          showActionFeedback('Read receipt confirmed with Nadeen Administration.');
                        }}
                        className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                          circle.acknowledged
                            ? 'bg-[#1B4332]/10 text-[#1B4332]'
                            : 'bg-[#F5F4F0] text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        <span>{circle.acknowledged ? 'Acknowledged ✓' : 'Acknowledge'}</span>
                      </button>
                    )}
                    {circle.tierOneAlert && (
                      <button
                        type="button"
                        onClick={() => onOpenLockScreenPreview(circle)}
                        className="min-h-[36px] px-3 rounded-lg bg-[#EFECE5] text-stone-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-[#e5e0d4]"
                      >
                        <Bell className="w-3.5 h-3.5 text-[#1B4332]" />
                        <span>Preview Lock Alert</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* ================= NADEEN BEAR ================= */}
      {subSection === 'Bear' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#F6F0E3] text-[#8C6D32] flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-stone-900 truncate">Nadeen Bear</h2>
                <p className="text-xs text-stone-500 truncate">
                  {new Set(bears.map((b) => b.country)).size} countries · {bears.length} travel photos
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBearFormOpen((v) => !v)}
              className="min-h-[40px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Photo</span>
            </button>
          </div>

          {bearFormOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!bearLoc.trim() || !bearCaption.trim()) return;
                const { censored } = censorBadWords(bearCaption.trim());
                onAddBearSighting(bearLoc.trim(), bearCountry.trim(), censored, bearImageChoice);
                setBearLoc('');
                setBearCaption('');
                setBearFormOpen(false);
                showActionFeedback('Nadeen Bear sighting shared to the community gallery.');
              }}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={bearLoc}
                  onChange={(e) => setBearLoc(e.target.value)}
                  placeholder="City / Landmark"
                  className="min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
                />
                <input
                  type="text"
                  value={bearCountry}
                  onChange={(e) => setBearCountry(e.target.value)}
                  placeholder="Country"
                  className="min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-xs text-stone-500 shrink-0">Photo:</span>
                {[
                  { label: 'Bear Travel', img: NADEEN_ASSETS.nadeenBear },
                  { label: 'Campus Field', img: NADEEN_ASSETS.sportsDay },
                  { label: 'STEM Lab', img: NADEEN_ASSETS.codingClub },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setBearImageChoice(opt.img)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 ${
                      bearImageChoice === opt.img
                        ? 'bg-[#1B4332]/10 border-[#1B4332] text-[#1B4332]'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={bearCaption}
                onChange={(e) => setBearCaption(e.target.value)}
                placeholder="Where is Nadeen Bear visiting today?"
                className="w-full p-3 text-sm border border-stone-200 rounded-xl"
              />
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
              >
                Share Bear Photo
              </button>
            </form>
          )}

          {bears.map((b) => (
            <article
              key={b.id}
              onCopy={(e) => {
                e.preventDefault();
                triggerSecurityWarning();
              }}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden select-none"
            >
              <button
                type="button"
                onClick={() => setActiveBearModalId(b.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  triggerSecurityWarning();
                }}
                className="w-full block text-left"
              >
                <img
                  src={b.image}
                  alt={b.bearName}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-52 object-cover pointer-events-none"
                />
              </button>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="flex items-center gap-1 font-medium text-[#1B4332]">
                    <MapPin className="w-3.5 h-3.5" />
                    {b.location}, {b.country}
                  </span>
                  <span>{b.dateLabel}</span>
                </div>
                <p className="text-sm text-stone-800 leading-relaxed">{b.caption}</p>
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="truncate">{b.submittedBy}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {isTeacher && onToggleMetaBear && (
                      <button
                        type="button"
                        onClick={() => onToggleMetaBear(b.id)}
                        className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                          b.replicatedToMeta
                            ? 'bg-[#1B4332] text-white'
                            : 'bg-[#F5F4F0] text-stone-700'
                        }`}
                      >
                        <Globe className="w-3 h-3" />
                        <span>{b.replicatedToMeta ? 'IG & FB ✓' : 'IG / FB'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleLikeBear(b.id)}
                      className="flex items-center gap-1 font-medium text-[#1B4332] tabular-nums"
                    >
                      <Heart className={`w-4 h-4 ${b.likedByMe ? 'fill-[#1B4332]' : ''}`} />
                      <span>{b.likes}</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* ================= NADEEN NOW (VIMEO PRIVATE STREAMS) ================= */}
      {subSection === 'Now' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900">Live Events · Nadeen Now</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Watch live campus broadcasts &amp; set reminders
              </p>
            </div>
          </div>

          {streams.map((stream) => (
            <article
              key={stream.id}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
            >
              <div className="relative h-52 bg-[#0F271D]">
                <img
                  src={stream.thumbnail}
                  alt={stream.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2 text-xs font-semibold text-white">
                  <span
                    className={`px-2.5 py-1 rounded-lg ${
                      stream.status === 'Live' ? 'bg-red-600' : 'bg-stone-800/90'
                    }`}
                  >
                    {stream.status}
                  </span>
                  {stream.status === 'Live' && (
                    <span className="tabular-nums bg-black/50 px-2.5 py-1 rounded-lg">
                      {stream.viewerCount} watching
                    </span>
                  )}
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStreamModalId(stream.id);
                      setStreamPlaying(true);
                    }}
                    className="min-h-[48px] px-5 rounded-full bg-white/95 text-[#1B4332] text-xs font-bold flex items-center gap-2 shadow-lg hover:bg-white transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{stream.status === 'Live' ? 'Watch Live Stream' : 'Preview Broadcast'}</span>
                  </button>
                </div>

                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-xs text-[#D4B77E]">
                    {stream.category} · {stream.scheduledTime}
                  </p>
                  <h3 className="text-sm font-semibold">{stream.title}</h3>
                </div>
              </div>
              <div
                onContextMenu={(e) => {
                  e.preventDefault();
                  triggerSecurityWarning();
                }}
                className="p-4 text-xs text-stone-600 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span>{stream.description}</span>
                  {stream.status === 'Upcoming' ? (
                    <button
                      type="button"
                      onClick={() => {
                        const already = !!remindedStreamIds[stream.id];
                        setRemindedStreamIds((prev) => ({
                          ...prev,
                          [stream.id]: !already,
                        }));
                        showActionFeedback(
                          already
                            ? `Reminder removed for ${stream.title}.`
                            : `Reminder scheduled: we'll notify you 15 mins before ${stream.title}.`
                        );
                      }}
                      className={`min-h-[34px] px-3 rounded-lg text-[11px] font-semibold shrink-0 ${
                        remindedStreamIds[stream.id]
                          ? 'bg-[#1B4332] text-white'
                          : 'bg-[#EFECE5] text-[#1B4332]'
                      }`}
                    >
                      {remindedStreamIds[stream.id] ? 'Reminder Set ✓' : 'Remind Me'}
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-stone-400 shrink-0">
                      Vimeo HD
                    </span>
                  )}
                </div>
                {isTeacher && onToggleMetaStream && (
                  <div className="pt-2 border-t border-stone-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMetaStream(stream.id);
                        showActionFeedback(
                          stream.replicatedToMeta
                            ? 'Removed broadcast from public IG / FB feed.'
                            : 'Shared live stream to Nadeen School Instagram & Facebook.'
                        );
                      }}
                      className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                        stream.replicatedToMeta
                          ? 'bg-[#1B4332] text-white'
                          : 'bg-[#F5F4F0] text-stone-700'
                      }`}
                    >
                      <Globe className="w-3 h-3" />
                      <span>
                        {stream.replicatedToMeta ? 'IG & FB Live ✓' : 'Share to IG / FB'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* ================= NADEEN JOIN (AFTER-SCHOOL ACTIVITIES) ================= */}
      {subSection === 'Join' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-stone-900 truncate">
                    After-School Clubs
                  </h2>
                  <p className="text-xs text-stone-500 truncate">
                    Sign up &amp; view weekly club passes
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
                  {activities.filter((a) => a.enrolled).length} Active
                </span>
                {isTeacher && onCreateActivity && (
                  <button
                    type="button"
                    onClick={() => setClubFormOpen((v) => !v)}
                    className="min-h-[36px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Club</span>
                  </button>
                )}
              </div>
            </div>

            {activities.some((a) => a.enrolled) && (
              <div className="rounded-xl bg-[#F6F0E3] px-3 py-2 text-[11px] text-stone-700 space-y-1">
                <p className="font-semibold text-[#1B4332]">My Weekly Schedule</p>
                {activities
                  .filter((a) => a.enrolled)
                  .map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => openActivityFlow(a, 'manage')}
                      className="w-full text-left flex items-center justify-between gap-2 py-0.5 hover:underline"
                    >
                      <span className="truncate">
                        {a.name} ({a.dayTime})
                      </span>
                      <span className="text-[#1B4332] font-semibold shrink-0">Pass →</span>
                    </button>
                  ))}
              </div>
            )}
          </div>

          {clubFormOpen && isTeacher && onCreateActivity && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!clubName.trim()) return;
                onCreateActivity({
                  name: clubName.trim(),
                  dayTime: clubDayTime.trim() || 'Wed · 2:45–3:45 PM',
                  coach: user.name,
                  location: clubLocation.trim() || 'Dilmunia Campus',
                  yearRange: clubYearRange.trim() || 'Years 4–9',
                  capacity: Math.max(8, Number(clubCapacity) || 18),
                });
                setClubName('');
                setClubFormOpen(false);
                showActionFeedback('Published new extracurricular club to Nadeen Join.');
              }}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
            >
              <h3 className="text-sm font-semibold text-stone-900">Create After-School Club</h3>
              <input
                type="text"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                placeholder="Club name (e.g. Junior Orchestra)"
                className="w-full min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={clubDayTime}
                  onChange={(e) => setClubDayTime(e.target.value)}
                  placeholder="Day & time"
                  className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
                />
                <input
                  type="text"
                  value={clubLocation}
                  onChange={(e) => setClubLocation(e.target.value)}
                  placeholder="Room / pitch"
                  className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={clubYearRange}
                  onChange={(e) => setClubYearRange(e.target.value)}
                  placeholder="Year range"
                  className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
                />
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={clubCapacity}
                  onChange={(e) => setClubCapacity(e.target.value)}
                  placeholder="Capacity"
                  className="min-h-[40px] px-3 text-xs font-mono border border-stone-200 rounded-xl"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
              >
                Publish Club to Nadeen Join
              </button>
            </form>
          )}

          {activities.map((act) => {
            const spotsLeft = Math.max(0, act.capacity - act.enrolledCount);
            const conflict = !act.enrolled ? getConflictingActivity(act) : undefined;
            return (
              <article
                key={act.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openActivityFlow(act)}
                    className="min-w-0 space-y-1 text-left flex-1"
                  >
                    <h3 className="text-sm font-semibold text-stone-900 truncate">{act.name}</h3>
                    <p className="text-xs text-stone-600 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                      <span>{act.dayTime}</span>
                    </p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {act.location} · {act.yearRange} · {spotsLeft} spots left
                    </p>
                  </button>

                  {isTeacher ? (
                    <button
                      type="button"
                      onClick={() => openActivityFlow(act, 'roster')}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Roster ({act.enrolledCount})</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openActivityFlow(act)}
                      className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1 ${
                        act.enrolled
                          ? 'bg-[#EFECE5] text-[#1B4332] border border-[#1B4332]/25'
                          : 'bg-[#1B4332] text-white hover:bg-[#143325]'
                      }`}
                    >
                      <span>{act.enrolled ? 'Enrolled ✓' : 'Sign Up'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {act.enrolled && act.enrolledChildName && (
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-600">
                    <span>
                      Pass <strong className="font-mono text-[#1B4332]">{act.passCode}</strong> ·{' '}
                      {act.pickupMethod}
                    </span>
                    <button
                      type="button"
                      onClick={() => openActivityFlow(act, 'manage')}
                      className="font-semibold text-[#1B4332] hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                )}

                {!act.enrolled && conflict && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Overlaps with {conflict.name}</span>
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}

      {/* ================= MODERATION QUEUE (STUDENT ADMIN + TEACHER/SOCIAL ADMIN) ================= */}
      {subSection === 'Moderation' && (isStudentAdmin || isTeacher) && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-1">
            <h2 className="text-base font-semibold text-stone-900">
              {isStudentAdmin
                ? 'Student Admin Review Queue'
                : 'Moderation Validation Queue'}
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              {isStudentAdmin
                ? 'Review flagged drafts and submit your recommendation for staff approval.'
                : 'Approve or decline flagged community drafts and Student Admin recommendations.'}
            </p>
          </div>

          {moderationQueuePosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 text-center text-sm text-stone-600">
              Moderation queue is clear.
            </div>
          ) : (
            moderationQueuePosts.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>
                    {item.authorName} · {item.timeAgo}
                  </span>
                  <span className="font-semibold text-amber-700">
                    {item.moderationStatus === 'pending_social_admin'
                      ? 'Pending Social Admin Validation'
                      : 'Flagged by AI Filter'}
                  </span>
                </div>
                <p className="text-sm text-stone-900 bg-[#FAF9F6] p-3 rounded-xl border border-stone-200/70">
                  {item.content}
                </p>
                {item.flaggedReason && (
                  <p className="text-xs text-stone-600 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{item.flaggedReason}</span>
                  </p>
                )}

                {item.moderationStatus === 'pending_student_admin' && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onStudentAdminDecision(item.id, 'approved')}
                      className="flex-1 min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                    >
                      {isTeacher ? 'Approve & Publish' : 'Recommend Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStudentAdminDecision(item.id, 'rejected')}
                      className="flex-1 min-h-[42px] rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold"
                    >
                      {isTeacher ? 'Block Post' : 'Recommend Reject'}
                    </button>
                  </div>
                )}

                {item.moderationStatus === 'pending_social_admin' && (
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-stone-600">
                      Student Admin recommended:{' '}
                      <strong className="text-stone-900 uppercase">
                        {item.studentAdminDecision}
                      </strong>
                    </span>
                    {isTeacher && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onTeacherValidateModeration(item.id, true)}
                          className="min-h-[36px] px-3 rounded-lg bg-[#1B4332] text-white text-xs font-semibold"
                        >
                          Validate Release
                        </button>
                        <button
                          type="button"
                          onClick={() => onTeacherValidateModeration(item.id, false)}
                          className="min-h-[36px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          Confirm Block
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}

      {/* ================= NADEEN PUP TRACKER (TEACHERS — PAGE 3) ================= */}
      {subSection === 'PupTracker' && isTeacher && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-stone-900">Nadeen Pup Tracker</h2>
                <p className="text-xs text-stone-500">
                  Live Group Map · Year 5B Excursion Wristbands
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#EFECE5] rounded-xl">
                {(['Map', 'List'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPupViewMode(mode)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                      pupViewMode === mode ? 'bg-white text-[#1B4332] shadow-xs' : 'text-stone-600'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* GPS Wristband Hardware Link Strip */}
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200/80 p-2.5 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                    <rect x="7" y="2" width="10" height="4" rx="1.5" fill="#2D6A4F" />
                    <rect x="6" y="6" width="12" height="12" rx="4" fill="#1B4332" />
                    <rect x="7" y="18" width="10" height="4" rx="1.5" fill="#2D6A4F" />
                    <circle cx="12" cy="12" r="2" fill="#D4B77E" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-stone-900 truncate">
                    {pupStudents.length}/{pupStudents.length} GPS Wristbands Linked
                  </p>
                  <p className="text-[11px] text-stone-500 truncate">
                    Forest-green excursion bands · Live geofence active
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWristbandCheckOpen((v) => !v)}
                className="min-h-[34px] px-2.5 rounded-lg bg-[#EFECE5] text-[#1B4332] text-[11px] font-semibold shrink-0 hover:bg-[#e5e0d4]"
              >
                {wristbandCheckOpen ? 'Hide Bands' : 'Wristbands'}
              </button>
            </div>

            {wristbandCheckOpen && (
              <div className="rounded-xl border border-[#1B4332]/20 bg-[#F6F0E3]/60 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#1B4332]">
                    Excursion Wristband Roll Call
                  </p>
                  <span className="text-[11px] text-stone-600">Tap to test band buzz</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {pupStudents.map((st) => {
                    const pinged = !!bandPingedIds[st.id];
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setSelectedPupId(st.id);
                          setBandPingedIds((prev) => ({ ...prev, [st.id]: true }));
                          showActionFeedback(
                            `Pinged ${st.wristbandId} (${st.name}) — LED & haptic verified.`
                          );
                        }}
                        className={`p-2 rounded-lg border text-left text-[11px] transition-colors ${
                          pinged
                            ? 'bg-white border-[#1B4332] text-[#1B4332]'
                            : 'bg-white/90 border-stone-200 text-stone-700 hover:border-[#1B4332]/40'
                        }`}
                      >
                        <p className="font-semibold truncate">{st.name}</p>
                        <p className="font-mono text-[10px] text-stone-500">
                          {st.wristbandId} · {pinged ? 'Verified ✓' : `${st.batteryPercent}%`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {pupViewMode === 'Map' ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden">
              {/* Interactive Bahrain Seef / Manama Excursion Map matching Page 3 */}
              <div className="relative h-80 bg-[#E6ECE5] overflow-hidden select-none">
                {/* Stylized Coastal / Bahrain District SVG Map */}
                <svg
                  viewBox="0 0 400 320"
                  className="w-full h-full"
                  aria-label="Manama and Seef District Live GPS Map"
                >
                  {/* Gulf Water */}
                  <path d="M0,0 L400,0 L400,115 Q290,95 215,125 Q130,150 0,95 Z" fill="#9CC4D8" />
                  <path d="M295,195 Q340,210 400,190 L400,320 L275,320 Q265,245 295,195 Z" fill="#A9CEE0" />
                  {/* Land & Parks */}
                  <rect x="35" y="130" width="90" height="55" rx="8" fill="#D4E2D0" />
                  <rect x="150" y="145" width="110" height="80" rx="10" fill="#D4E2D0" />
                  {/* Roads */}
                  <path d="M0,160 L400,155" stroke="#FFFFFF" strokeWidth="5" />
                  <path d="M180,95 L195,320" stroke="#FFFFFF" strokeWidth="5" />
                  <path d="M85,120 L270,295" stroke="#F6F5F0" strokeWidth="3.5" />
                  {/* Geofence Safety Circle around Teacher */}
                  <circle
                    cx="192"
                    cy="152"
                    r="62"
                    fill="#1B4332"
                    fillOpacity="0.08"
                    stroke="#1B4332"
                    strokeDasharray="5 4"
                    strokeWidth="1.5"
                  />
                  {/* District Labels matching Page 3 */}
                  <text x="270" y="128" fontSize="10" fontWeight="700" fill="#4B5E52">
                    SEEF DISTRICT
                  </text>
                  <text x="115" y="140" fontSize="13" fontWeight="700" fill="#2E3F35">
                    Manama
                  </text>
                  <text x="72" y="255" fontSize="10" fontWeight="700" fill="#4B5E52">
                    MANAMA CENTER
                  </text>
                  <text x="275" y="275" fontSize="9.5" fontWeight="700" fill="#4B5E52">
                    WATER GARDEN CITY
                  </text>
                </svg>

                {/* Teacher Anchor Pin */}
                <div
                  style={{ left: '48%', top: '47%' }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#1B4332] text-white border-2 border-white shadow-md flex items-center justify-center"
                  title="Mr. Davies (Teacher)"
                >
                  <Compass className="w-4 h-4" />
                </div>

                {/* Live Student Wristband Pins */}
                {pupStudents.map((st) => {
                  const active = st.id === selectedPup?.id;
                  const isEdge = st.status === 'Edge Alert';
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSelectedPupId(st.id)}
                      style={{ left: `${st.xPercent}%`, top: `${st.yPercent}%` }}
                      aria-label={`Locate ${st.name}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-white shadow transition-transform flex items-center justify-center text-[10px] font-bold text-white ${
                        isEdge ? 'bg-amber-600' : 'bg-[#2D6A4F]'
                      } ${active ? 'scale-125 ring-2 ring-[#C6A464]' : 'hover:scale-110'}`}
                    >
                      {st.name[0]}
                    </button>
                  );
                })}

                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-xl p-2 shadow-xs">
                  <Navigation className="w-4 h-4 text-[#1B4332]" />
                </div>
              </div>

              {/* Bottom Status Strip matching Page 3 */}
              <div className="bg-[#1B4332] text-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs font-medium">
                <span className="tabular-nums">
                  {pupStudents.length} Active Members · Updates Live
                </span>
                {onSimulatePupMovement ? (
                  <button
                    type="button"
                    onClick={onSimulatePupMovement}
                    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-[#E9D7B0]"
                  >
                    Refresh GPS
                  </button>
                ) : (
                  <span>GPS Wristbands Linked</span>
                )}
              </div>

              {/* Selected Student Wristband Card */}
              {selectedPup && (
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-stone-900">
                      {selectedPup.name} · Class {selectedPup.yearClass}
                    </p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {selectedPup.wristbandId} · {selectedPup.zoneName} ·{' '}
                      {selectedPup.distanceMeters}m away
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-stone-600 flex items-center gap-1 tabular-nums">
                      <Battery className="w-3.5 h-3.5 text-[#1B4332]" />
                      {selectedPup.batteryPercent}%
                    </span>
                    {selectedPup.status === 'Edge Alert' && (
                      <button
                        type="button"
                        onClick={() => onUpdatePupStudentStatus(selectedPup.id)}
                        className="min-h-[36px] px-3 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                      >
                        Ping &amp; Regroup
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
              {pupStudents.map((st) => (
                <div key={st.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{st.name}</p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {st.wristbandId} · {st.distanceMeters}m from group · {st.batteryPercent}% battery
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      st.status === 'Edge Alert' ? 'text-amber-700' : 'text-[#1B4332]'
                    }`}
                  >
                    {st.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Story Modal (contained inside phone frame) */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          onCopy={(e) => {
            e.preventDefault();
            triggerSecurityWarning();
          }}
          className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 select-none"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div
              onContextMenu={(e) => {
                e.preventDefault();
                triggerSecurityWarning();
              }}
              className="relative h-72 bg-stone-900"
            >
              <img
                src={activeStory.image}
                alt={activeStory.title}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover pointer-events-none"
              />
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                aria-label="Close highlight"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white">
                <p className="text-xs text-[#D4B77E]">
                  {activeStory.subtitle} · {activeStory.timestamp}
                </p>
                <h3 className="text-base font-semibold">{activeStory.title}</h3>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <p className="text-sm text-stone-700">{activeStory.caption}</p>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="min-h-[40px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold shrink-0 flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bear Sighting Protected Photo Modal */}
      {activeBearModal && (
        <div
          role="dialog"
          aria-modal="true"
          onCopy={(e) => {
            e.preventDefault();
            triggerSecurityWarning();
          }}
          className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 select-none"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div
              onContextMenu={(e) => {
                e.preventDefault();
                triggerSecurityWarning();
              }}
              className="relative h-64 bg-stone-900"
            >
              <img
                src={activeBearModal.image}
                alt={activeBearModal.bearName}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-cover pointer-events-none"
              />
              <button
                type="button"
                onClick={() => setActiveBearModalId(null)}
                aria-label="Close Bear photo"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#1B4332] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {activeBearModal.location}, {activeBearModal.country} · {activeBearModal.dateLabel}
                </span>
              </p>
              <p className="text-sm text-stone-800 leading-relaxed">{activeBearModal.caption}</p>
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span>Shared by {activeBearModal.submittedBy}</span>
                <button
                  type="button"
                  onClick={() => onToggleLikeBear(activeBearModal.id)}
                  className="flex items-center gap-1 font-semibold text-[#1B4332] tabular-nums"
                >
                  <Heart className={`w-4 h-4 ${activeBearModal.likedByMe ? 'fill-[#1B4332]' : ''}`} />
                  <span>{activeBearModal.likes}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Frame Nadeen Now Live Stream Player Modal */}
      {activeStreamModal && (
        <div
          role="dialog"
          aria-modal="true"
          onContextMenu={(e) => {
            e.preventDefault();
            triggerSecurityWarning();
          }}
          className="absolute inset-0 z-50 bg-[#0D1F17] text-white flex flex-col overflow-hidden select-none"
        >
          <header className="px-3.5 h-14 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveStreamModalId(null)}
              className="min-h-[36px] px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Leave</span>
            </button>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span
                className={`px-2 py-0.5 rounded-md ${
                  activeStreamModal.status === 'Live' ? 'bg-red-600' : 'bg-[#C6A464]'
                }`}
              >
                {activeStreamModal.status}
              </span>
              {activeStreamModal.status === 'Live' && (
                <span className="tabular-nums text-white/80">
                  {activeStreamModal.viewerCount} watching
                </span>
              )}
            </div>
          </header>

          <div className="relative h-56 bg-black shrink-0">
            <img
              src={activeStreamModal.thumbnail}
              alt={activeStreamModal.title}
              referrerPolicy="no-referrer"
              draggable={false}
              className={`w-full h-full object-cover pointer-events-none transition-opacity ${
                streamPlaying ? 'opacity-90' : 'opacity-45'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStreamPlaying((p) => !p)}
                  className="w-9 h-9 rounded-full bg-white text-[#1B4332] flex items-center justify-center shadow"
                  aria-label={streamPlaying ? 'Pause stream' : 'Play stream'}
                >
                  {streamPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>
                <button
                  type="button"
                  onClick={() => setStreamMuted((m) => !m)}
                  className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center"
                  aria-label={streamMuted ? 'Unmute stream' : 'Mute stream'}
                >
                  {streamMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="text-[11px] font-mono text-white/85">
                  {streamPlaying ? 'Vimeo Secure · 1080p' : 'Paused'}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setStreamReactions((prev) => ({
                    ...prev,
                    [activeStreamModal.id]: (prev[activeStreamModal.id] || 0) + 1,
                  }))
                }
                className="min-h-[34px] px-3 rounded-full bg-[#C6A464] text-white text-xs font-semibold flex items-center gap-1"
              >
                <Heart className="w-3.5 h-3.5 fill-current" />
                <span className="tabular-nums">{streamReactions[activeStreamModal.id] || 18}</span>
              </button>
            </div>
          </div>

          <div className="p-3.5 border-b border-white/10 space-y-1 shrink-0">
            <p className="text-[11px] text-[#D4B77E]">
              {activeStreamModal.category} · {activeStreamModal.scheduledTime}
            </p>
            <h3 className="text-sm font-semibold">{activeStreamModal.title}</h3>
            <p className="text-xs text-white/75">{activeStreamModal.description}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
            <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wider">
              Live Community Chat
            </p>
            {(streamComments[activeStreamModal.id] || []).length === 0 ? (
              <p className="text-xs text-white/60">No comments yet. Send a cheering message below.</p>
            ) : (
              (streamComments[activeStreamModal.id] || []).map((c) => (
                <div key={c.id} className="rounded-xl bg-white/10 px-3 py-2 text-xs space-y-0.5">
                  <p className="font-semibold text-[#D4B77E]">
                    {c.author} <span className="font-normal text-white/50">· {c.time}</span>
                  </p>
                  <p className="text-white/95">{c.text}</p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!streamCommentDraft.trim()) return;
              const { censored } = censorBadWords(streamCommentDraft.trim());
              setStreamComments((prev) => ({
                ...prev,
                [activeStreamModal.id]: [
                  ...(prev[activeStreamModal.id] || []),
                  {
                    id: `sc-${Date.now()}`,
                    author: user.name,
                    text: censored,
                    time: 'Just now',
                  },
                ],
              }));
              setStreamCommentDraft('');
            }}
            className="p-3 border-t border-white/10 bg-[#0A1812] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={streamCommentDraft}
              onChange={(e) => setStreamCommentDraft(e.target.value)}
              placeholder="Send a live cheering message..."
              className="flex-1 min-h-[40px] px-3 rounded-xl bg-white/10 text-xs text-white placeholder:text-white/50 focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] px-3.5 rounded-xl bg-[#C6A464] text-white text-xs font-semibold flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* Nadeen Join Multi-Step Registration, Pass Management & Withdrawal Flow */}
      {activeActivity && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-50 bg-[#F5F4F0] flex flex-col overflow-hidden"
        >
          <header className="bg-white border-b border-stone-200 px-3.5 h-14 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (joinStep === 'form') setJoinStep('details');
                  else if (joinStep === 'withdraw') setJoinStep('manage');
                  else setActiveActivityId(null);
                }}
                aria-label="Back"
                className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-stone-100 shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-stone-800" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#1B4332]">Nadeen Join</p>
                <h3 className="text-sm font-semibold text-stone-900 truncate">
                  {activeActivity.name}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveActivityId(null)}
              aria-label="Close"
              className="p-2 rounded-xl hover:bg-stone-100"
            >
              <X className="w-4 h-4 text-stone-700" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {(joinStep === 'details' || joinStep === 'form' || joinStep === 'confirmed') && (
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-semibold">
                {[
                  { id: 'details', label: '1. Club Info' },
                  { id: 'form', label: '2. Student & Gate' },
                  { id: 'confirmed', label: '3. Club Pass' },
                ].map((step) => {
                  const active = joinStep === step.id;
                  const completed =
                    (joinStep === 'form' && step.id === 'details') ||
                    (joinStep === 'confirmed' && step.id !== 'confirmed');
                  return (
                    <div
                      key={step.id}
                      className={`rounded-lg px-2 py-1.5 text-center border ${
                        active
                          ? 'bg-[#1B4332] border-[#1B4332] text-white'
                          : completed
                          ? 'bg-[#1B4332]/10 border-[#1B4332]/20 text-[#1B4332]'
                          : 'bg-white border-stone-200 text-stone-500'
                      }`}
                    >
                      {step.label}
                    </div>
                  );
                })}
              </div>
            )}
            {/* Step 1: Details & Conflict Check */}
            {joinStep === 'details' && (() => {
              const conflict = getConflictingActivity(activeActivity);
              const spotsLeft = Math.max(0, activeActivity.capacity - activeActivity.enrolledCount);
              const fillPct = Math.min(
                100,
                Math.round((activeActivity.enrolledCount / activeActivity.capacity) * 100)
              );
              return (
                <>
                  <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1B4332]">
                        {activeActivity.yearRange}
                      </span>
                      <span className="text-xs font-medium text-stone-500 tabular-nums">
                        {spotsLeft} of {activeActivity.capacity} spots open
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1B4332]"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3.5 space-y-2 text-xs text-stone-700">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>
                          <strong>Schedule:</strong> {activeActivity.dayTime}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>
                          <strong>Venue:</strong> {activeActivity.location}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>
                          <strong>Coach / Lead:</strong> {activeActivity.coach}
                        </span>
                      </p>
                    </div>
                  </div>

                  {conflict && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5 text-xs text-amber-900">
                      <p className="font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Schedule Overlap Detected</span>
                      </p>
                      <p className="leading-relaxed">
                        You are already enrolled in <strong>{conflict.name}</strong> (
                        {conflict.dayTime}). If registering a sibling or switching clubs, continue
                        to choose the student below.
                      </p>
                    </div>
                  )}

                  <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2 text-xs text-stone-600">
                    <p className="font-semibold text-stone-900">Registration Steps</p>
                    <p>1. Select student &amp; after-school dismissal gate</p>
                    <p>2. Add optional medical or coach notes</p>
                    <p>3. Receive your digital Club Pass &amp; weekly schedule update</p>
                  </div>

                  <button
                    type="button"
                    disabled={spotsLeft === 0}
                    onClick={() => setJoinStep('form')}
                    className="w-full min-h-[48px] rounded-xl bg-[#1B4332] disabled:bg-stone-300 text-white text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <span>
                      {spotsLeft === 0 ? 'Activity Currently Full' : 'Continue to Registration'}
                    </span>
                    {spotsLeft > 0 && <ChevronRight className="w-4 h-4" />}
                  </button>
                </>
              );
            })()}

            {/* Step 2: Student, Dismissal & Safety Form */}
            {joinStep === 'form' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!joinConsent) return;
                  onToggleEnrollActivity(activeActivity.id, {
                    childName: joinChildName,
                    pickupMethod: joinPickupMethod,
                    medicalNote: joinMedicalNote.trim() || undefined,
                  });
                  setJoinStep('confirmed');
                }}
                className="space-y-3.5"
              >
                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                  <p className="text-xs font-semibold text-stone-900">
                    1. Student Participant
                  </p>
                  {childrenList.length > 1 ? (
                    <div className="grid grid-cols-1 gap-2">
                      {childrenList.map((child) => {
                        const label = `${child.fullName} (${child.yearLabel})`;
                        const chosen = joinChildName === label;
                        return (
                          <button
                            key={child.id}
                            type="button"
                            onClick={() => setJoinChildName(label)}
                            className={`min-h-[44px] px-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                              chosen
                                ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332]'
                                : 'border-stone-200 text-stone-700'
                            }`}
                          >
                            <span>{label}</span>
                            {chosen && <Check className="w-4 h-4" />}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3.5 py-3 text-xs font-semibold text-stone-900">
                      {joinChildName}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-stone-900">
                    2. Dismissal &amp; Collection Plan
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      'Parent Pickup · Main Gate',
                      'School Bus Route',
                      'Older Sibling Pickup',
                      ...(user.role === 'Student' && (user.yearNumber ?? 0) >= 7
                        ? ['Independent Dismissal (Year 7+)']
                        : user.role === 'Parent'
                        ? ['Independent Dismissal (Year 7+ Only)']
                        : []),
                    ].map((plan) => (
                      <button
                        key={plan}
                        type="button"
                        onClick={() => setJoinPickupMethod(plan)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-left text-xs font-medium flex items-center justify-between ${
                          joinPickupMethod === plan
                            ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332] font-semibold'
                            : 'border-stone-200 text-stone-700'
                        }`}
                      >
                        <span>{plan}</span>
                        {joinPickupMethod === plan && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-stone-900">
                    3. Coach &amp; Medical Note (Optional)
                  </p>
                  <input
                    type="text"
                    value={joinMedicalNote}
                    onChange={(e) => setJoinMedicalNote(e.target.value)}
                    placeholder="Allergies, inhaler note, or skill level..."
                    className="w-full min-h-[42px] px-3 text-xs border border-stone-200 rounded-xl"
                  />
                  <label className="flex items-start gap-2.5 pt-1 text-xs text-stone-700">
                    <input
                      type="checkbox"
                      checked={joinConsent}
                      onChange={(e) => setJoinConsent(e.target.checked)}
                      className="mt-0.5 rounded"
                    />
                    <span>
                      I confirm weekly attendance and authorize {activeActivity.coach} supervision
                      during {activeActivity.dayTime}.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!joinConsent}
                  className="w-full min-h-[48px] rounded-xl bg-[#1B4332] disabled:opacity-50 text-white text-sm font-semibold"
                >
                  Confirm Club Registration
                </button>
              </form>
            )}

            {/* Step 3: Registration Pass Confirmation */}
            {joinStep === 'confirmed' && (
              <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-stone-900">Enrollment Confirmed</h4>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Added to weekly after-school schedule
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 text-left space-y-1.5 text-xs">
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500">Club Pass</span>
                    <span className="font-mono font-bold text-[#1B4332]">
                      {activeActivity.passCode || 'JOIN-2026'}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500">Student</span>
                    <span className="font-semibold text-right">
                      {activeActivity.enrolledChildName || joinChildName}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500">Schedule</span>
                    <span className="font-medium text-right">{activeActivity.dayTime}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-stone-500">Dismissal</span>
                    <span className="font-medium text-right">
                      {activeActivity.pickupMethod || joinPickupMethod}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveActivityId(null)}
                  className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            )}

            {/* Enrolled Management Pass */}
            {joinStep === 'manage' && (
              <>
                <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332]">
                      <ShieldCheck className="w-4 h-4" />
                      Active Club Pass
                    </span>
                    <span className="text-xs font-mono font-bold text-[#1B4332]">
                      {activeActivity.passCode || 'JOIN-2026-PASS'}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2 text-xs text-stone-700">
                    <p>
                      <strong>Participant:</strong>{' '}
                      {activeActivity.enrolledChildName || joinChildName}
                    </p>
                    <p>
                      <strong>Weekly Slot:</strong> {activeActivity.dayTime}
                    </p>
                    <p>
                      <strong>Venue:</strong> {activeActivity.location}
                    </p>
                    <p>
                      <strong>Lead Coach:</strong> {activeActivity.coach}
                    </p>
                    <p>
                      <strong>Dismissal Plan:</strong>{' '}
                      {activeActivity.pickupMethod || 'Parent Pickup · Main Gate'}
                    </p>
                    {activeActivity.medicalNote && (
                      <p>
                        <strong>Medical / Note:</strong> {activeActivity.medicalNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setActiveActivityId(null)}
                    className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold"
                  >
                    Keep Enrollment
                  </button>
                  <button
                    type="button"
                    onClick={() => setJoinStep('withdraw')}
                    className="w-full min-h-[44px] rounded-xl bg-white border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                  >
                    Withdraw from Activity
                  </button>
                </div>
              </>
            )}

            {/* Confirm Withdrawal Step */}
            {joinStep === 'withdraw' && (
              <div className="bg-white rounded-3xl border border-stone-200 p-5 space-y-4">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-stone-900">
                    Withdraw from {activeActivity.name}?
                  </h4>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Removing {activeActivity.enrolledChildName || joinChildName} releases your spot (
                    {activeActivity.dayTime}) to the next student in {activeActivity.yearRange}.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-stone-800">Reason for withdrawing</p>
                  {[
                    'Schedule clash with another activity',
                    'School bus / pickup timing change',
                    'Switching to a different club',
                    'Other',
                  ].map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setWithdrawReason(reason)}
                      className={`w-full min-h-[40px] px-3.5 rounded-xl border text-left text-xs flex items-center justify-between ${
                        withdrawReason === reason
                          ? 'border-[#1B4332] bg-[#1B4332]/8 text-[#1B4332] font-semibold'
                          : 'border-stone-200 text-stone-700'
                      }`}
                    >
                      <span>{reason}</span>
                      {withdrawReason === reason && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setJoinStep('manage')}
                    className="min-h-[44px] rounded-xl bg-[#EFECE5] text-stone-800 text-xs font-semibold"
                  >
                    Keep Spot
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleEnrollActivity(activeActivity.id);
                      setActiveActivityId(null);
                      showActionFeedback(`Withdrawn from ${activeActivity.name}.`);
                    }}
                    className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                  >
                    Confirm Withdrawal
                  </button>
                </div>
              </div>
            )}

            {/* Teacher Roster View */}
            {joinStep === 'roster' && isTeacher && (
              <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-stone-900">Enrolled Student Roster</h4>
                  <span className="text-xs font-mono font-semibold text-[#1B4332]">
                    {activeActivity.enrolledCount}/{activeActivity.capacity}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  {activeActivity.dayTime} · {activeActivity.location}
                </p>
                <div className="divide-y divide-stone-100">
                  {(activeActivity.enrolledRoster || []).length === 0 ? (
                    <p className="py-3 text-xs text-stone-500">No students enrolled yet.</p>
                  ) : (
                    (activeActivity.enrolledRoster || []).map((studentName) => (
                      <div key={studentName} className="py-2.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-stone-900">{studentName}</span>
                        <span className="text-[#1B4332] font-semibold">Confirmed ✓</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Global Search Modal (Staff / App Administrators) */}
      {adminSearchOpen && isTeacher && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin Platform Search"
          className="absolute inset-0 z-50 bg-[#F5F4F0] flex flex-col overflow-hidden"
        >
          <header className="bg-white border-b border-stone-200 px-3.5 h-14 flex items-center gap-2 shrink-0">
            <Search className="w-4 h-4 text-[#1B4332] shrink-0" />
            <input
              type="text"
              autoFocus
              value={adminSearchQuery}
              onChange={(e) => setAdminSearchQuery(e.target.value)}
              placeholder="Search all posts, comments, Circle, Bear & chats..."
              className="flex-1 text-sm bg-transparent focus:outline-none text-stone-900"
            />
            <button
              type="button"
              onClick={() => {
                setAdminSearchOpen(false);
                setAdminSearchQuery('');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#EFECE5] text-xs font-semibold text-stone-800"
            >
              Close
            </button>
          </header>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
            {(() => {
              const q = adminSearchQuery.trim().toLowerCase();
              const matchedPosts = posts.filter(
                (p) =>
                  !q ||
                  p.content.toLowerCase().includes(q) ||
                  p.authorName.toLowerCase().includes(q) ||
                  p.comments.some(
                    (c) =>
                      c.text.toLowerCase().includes(q) || c.author.toLowerCase().includes(q)
                  )
              );
              const matchedCircles = circles.filter(
                (c) =>
                  !q ||
                  c.title.toLowerCase().includes(q) ||
                  c.body.toLowerCase().includes(q)
              );
              const matchedBears = bears.filter(
                (b) =>
                  !q ||
                  b.caption.toLowerCase().includes(q) ||
                  b.location.toLowerCase().includes(q) ||
                  b.country.toLowerCase().includes(q)
              );
              const matchedMessages = chats.flatMap((t) =>
                t.messages
                  .filter((m) => !q || m.text.toLowerCase().includes(q) || m.sender.toLowerCase().includes(q))
                  .map((m) => ({ threadTitle: t.title, msg: m }))
              );

              return (
                <>
                  <p className="text-[11px] font-semibold text-stone-500 px-1">
                    {matchedPosts.length} Pack posts · {matchedCircles.length} Circle notices ·{' '}
                    {matchedBears.length} Bear posts · {matchedMessages.length} chat messages
                  </p>

                  {matchedPosts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setAdminSearchOpen(false);
                        onSubSectionChange(
                          p.moderationStatus === 'published' ? 'Pack' : 'Moderation'
                        );
                      }}
                      className="w-full text-left bg-white rounded-2xl border border-stone-200/80 p-3.5 space-y-1 hover:border-[#1B4332]"
                    >
                      <div className="flex items-center justify-between text-[11px] text-stone-500">
                        <span className="font-semibold text-[#1B4332]">
                          The Pack · {p.authorName}
                        </span>
                        <span>{p.moderationStatus}</span>
                      </div>
                      <p className="text-xs text-stone-800 line-clamp-2">{p.content}</p>
                      {p.comments
                        .filter(
                          (c) =>
                            !q ||
                            c.text.toLowerCase().includes(q) ||
                            c.author.toLowerCase().includes(q)
                        )
                        .slice(0, 2)
                        .map((c) => (
                          <p
                            key={c.id}
                            className="text-[11px] text-stone-600 bg-[#FAF9F6] px-2.5 py-1 rounded-lg"
                          >
                            💬 <strong>{c.author}:</strong> {c.text}
                          </p>
                        ))}
                    </button>
                  ))}

                  {matchedCircles.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setAdminSearchOpen(false);
                        onSubSectionChange('Circle');
                      }}
                      className="w-full text-left bg-white rounded-2xl border border-stone-200/80 p-3.5 space-y-1 hover:border-[#1B4332]"
                    >
                      <p className="text-[11px] font-semibold text-[#1B4332]">
                        Nadeen Circle · {c.targetGroup}
                      </p>
                      <p className="text-xs font-semibold text-stone-900">{c.title}</p>
                      <p className="text-xs text-stone-700 line-clamp-2">{c.body}</p>
                    </button>
                  ))}

                  {matchedBears.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setAdminSearchOpen(false);
                        onSubSectionChange('Bear');
                      }}
                      className="w-full text-left bg-white rounded-2xl border border-stone-200/80 p-3.5 space-y-1 hover:border-[#1B4332]"
                    >
                      <p className="text-[11px] font-semibold text-[#1B4332]">
                        Nadeen Bear · {b.location}, {b.country}
                      </p>
                      <p className="text-xs text-stone-800 line-clamp-2">{b.caption}</p>
                    </button>
                  ))}

                  {matchedMessages.map(({ threadTitle, msg }) => (
                    <div
                      key={msg.id}
                      className="bg-white rounded-2xl border border-stone-200/80 p-3.5 space-y-1"
                    >
                      <p className="text-[11px] font-semibold text-[#1B4332]">
                        Chat · {threadTitle}
                      </p>
                      <p className="text-xs text-stone-800">
                        <strong>{msg.sender}:</strong> {msg.text}
                      </p>
                    </div>
                  ))}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
