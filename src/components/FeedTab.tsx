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
} from 'lucide-react';
import { censorBadWords, NADEEN_ASSETS } from '../data/mockData';
import type {
  AfterSchoolActivity,
  BearSighting,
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
  onAddBearSighting: (location: string, country: string, caption: string) => void;
  onToggleLikeBear: (bearId: string) => void;
  onToggleEnrollActivity: (activityId: string) => void;
  onOpenLockScreenPreview: (circle: CircleAnnouncement) => void;
  onUpdatePupStudentStatus: (studentId: string) => void;
  onSimulatePupMovement?: () => void;
}

export const FeedTab: React.FC<FeedTabProps> = ({
  user,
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
  onToggleLikePost,
  onAddComment,
  onVotePoll,
  onCreatePost,
  onEditPost,
  onDeletePost,
  onStudentAdminDecision,
  onTeacherValidateModeration,
  onCreateCircle,
  onAddBearSighting,
  onToggleLikeBear,
  onToggleEnrollActivity,
  onOpenLockScreenPreview,
  onUpdatePupStudentStatus,
  onSimulatePupMovement,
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
  const [circleTitle, setCircleTitle] = useState('');
  const [circleBody, setCircleBody] = useState('');
  const [circleTarget, setCircleTarget] = useState('Whole Community');
  const [circleTierOne, setCircleTierOne] = useState(false);

  // Bear state
  const [bearFormOpen, setBearFormOpen] = useState(false);
  const [bearLoc, setBearLoc] = useState('');
  const [bearCountry, setBearCountry] = useState('Bahrain');
  const [bearCaption, setBearCaption] = useState('');

  // Now state
  const [playingStreamId, setPlayingStreamId] = useState<string | null>(null);
  const [remindedStreamIds, setRemindedStreamIds] = useState<Record<string, boolean>>({});

  // Pup Tracker state
  const [selectedPupId, setSelectedPupId] = useState<string>(pupStudents[5]?.id || pupStudents[0]?.id);
  const [pupViewMode, setPupViewMode] = useState<'Map' | 'List'>('Map');

  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
  const isTeacher = user.role === 'Teacher';
  const isStudentAdmin = user.role === 'StudentAdmin';

  const triggerSecurityWarning = () => {
    setSecurityToast(
      'Privacy Protection: Copying, downloading, or sharing student photos outside Nadeen Wolf is restricted.'
    );
    window.setTimeout(() => setSecurityToast(''), 3600);
  };

  const visibleSubTabs: { id: FeedSubSection; label: string }[] = [
    { id: 'Pack', label: 'The Pack' },
    { id: 'Circle', label: 'Circle' },
    { id: 'Bear', label: 'Bear' },
    { id: 'Now', label: 'Now' },
    { id: 'Join', label: 'Join' },
    ...(isStudentAdmin || isTeacher ? [{ id: 'Moderation' as FeedSubSection, label: 'Mod Queue' }] : []),
    ...(isTeacher ? [{ id: 'PupTracker' as FeedSubSection, label: 'Pup Tracker' }] : []),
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
        {visibleSubTabs.map((item) => {
          const active = subSection === item.id;
          const badgeCount =
            item.id === 'Moderation' ? moderationQueuePosts.length : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSubSectionChange(item.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
              }`}
            >
              <span>{item.label}</span>
              {badgeCount > 0 && (
                <span className="tabular-nums text-[11px] opacity-85">({badgeCount})</span>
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
          {/* Year-Tier Safety Notice for Young Students */}
          {isYoungStudent && (
            <div className="rounded-2xl bg-[#F6F0E3] border border-[#C6A464]/40 px-4 py-3 text-xs text-stone-800 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#1B4332]">
                  Class {user.classCode} Guided Social Space
                </p>
                <p className="text-stone-600 mt-0.5">
                  Posts here are restricted strictly to your Year {user.yearNumber} class and teacher
                  for safe digital citizenship learning.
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
                placeholder="Write a respectful campus update... (AI safety filter & bad-word auto-censor active)"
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
                      <img
                        src={NADEEN_ASSETS.wolfCrest}
                        alt={post.authorName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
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
                                onClick={() => onVotePoll(embeddedPoll.id, opt.id)}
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
            <div>
              <h2 className="text-base font-semibold text-stone-900">Nadeen Circle</h2>
              <p className="text-xs text-stone-500">
                Official announcements &amp; Tier-1 home-screen alerts
              </p>
            </div>
            {isTeacher && (
              <button
                type="button"
                onClick={() => setCircleFormOpen((v) => !v)}
                className="min-h-[40px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                New Notice
              </button>
            )}
          </div>

          {circleFormOpen && isTeacher && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!circleTitle.trim() || !circleBody.trim()) return;
                onCreateCircle(circleTitle.trim(), circleBody.trim(), circleTarget, circleTierOne);
                setCircleTitle('');
                setCircleBody('');
                setCircleFormOpen(false);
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
                  <option>Whole Community</option>
                  <option>Year 5 Parents</option>
                  <option>Secondary Teachers</option>
                  <option>Crossing Guards</option>
                  <option>Finance Team</option>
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
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setShowArabicMap((prev) => ({ ...prev, [circle.id]: !prev[circle.id] }))
                    }
                    className="min-h-[36px] text-xs font-semibold text-[#1B4332] hover:underline"
                  >
                    {showAr ? 'View in English' : 'Translate to Arabic'}
                  </button>
                  {circle.tierOneAlert && (
                    <button
                      type="button"
                      onClick={() => onOpenLockScreenPreview(circle)}
                      className="min-h-[36px] px-3 rounded-lg bg-[#EFECE5] text-stone-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-[#e5e0d4]"
                    >
                      <Bell className="w-3.5 h-3.5 text-[#1B4332]" />
                      <span>Preview Lock-Screen Alert</span>
                    </button>
                  )}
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
            <div>
              <h2 className="text-base font-semibold text-stone-900">Nadeen Bear Around the World</h2>
              <p className="text-xs text-stone-500">
                {new Set(bears.map((b) => b.country)).size} countries visited · {bears.length} sightings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBearFormOpen((v) => !v)}
              className="min-h-[40px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Add Sighting
            </button>
          </div>

          {bearFormOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!bearLoc.trim() || !bearCaption.trim()) return;
                const { censored } = censorBadWords(bearCaption.trim());
                onAddBearSighting(bearLoc.trim(), bearCountry.trim(), censored);
                setBearLoc('');
                setBearCaption('');
                setBearFormOpen(false);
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
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
            >
              <img
                src={b.image}
                alt={b.bearName}
                referrerPolicy="no-referrer"
                className="w-full h-52 object-cover"
              />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="flex items-center gap-1 font-medium text-[#1B4332]">
                    <MapPin className="w-3.5 h-3.5" />
                    {b.location}, {b.country}
                  </span>
                  <span>{b.dateLabel}</span>
                </div>
                <p className="text-sm text-stone-800 leading-relaxed">{b.caption}</p>
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                  <span>{b.submittedBy}</span>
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
            </article>
          ))}
        </section>
      )}

      {/* ================= NADEEN NOW (VIMEO PRIVATE STREAMS) ================= */}
      {subSection === 'Now' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4">
            <h2 className="text-base font-semibold text-stone-900">Nadeen Now · Live Streams</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Private Vimeo school broadcasts — inaccessible outside Nadeen Wolf
            </p>
          </div>

          {streams.map((stream) => {
            const isPlaying = playingStreamId === stream.id;
            return (
              <article
                key={stream.id}
                className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
              >
                <div className="relative h-52 bg-[#0F271D]">
                  <img
                    src={stream.thumbnail}
                    alt={stream.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${isPlaying ? 'opacity-45' : 'opacity-85'}`}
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
                      onClick={() =>
                        setPlayingStreamId((curr) => (curr === stream.id ? null : stream.id))
                      }
                      className="min-h-[48px] px-5 rounded-full bg-white/95 text-[#1B4332] text-xs font-bold flex items-center gap-2 shadow-lg hover:bg-white transition-colors"
                    >
                      {isPlaying ? (
                        <>
                          <Radio className="w-4 h-4 text-red-600" />
                          <span>Streaming Secure Vimeo Feed · Stop</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          <span>{stream.status === 'Live' ? 'Watch Live Stream' : 'Preview Broadcast'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <p className="text-xs text-[#D4B77E]">
                      {stream.category} · {stream.scheduledTime}
                    </p>
                    <h3 className="text-sm font-semibold">{stream.title}</h3>
                  </div>
                </div>
                <div className="p-4 text-xs text-stone-600 flex items-center justify-between gap-2">
                  <span>{stream.description}</span>
                  {stream.status === 'Upcoming' ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRemindedStreamIds((prev) => ({
                          ...prev,
                          [stream.id]: !prev[stream.id],
                        }))
                      }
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
                      {stream.vimeoPrivateId}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* ================= NADEEN JOIN (AFTER-SCHOOL ACTIVITIES) ================= */}
      {subSection === 'Join' && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-stone-900">
                  Nadeen Join · After-School Activities
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sign up and manage weekly extracurricular schedules
                </p>
              </div>
              <span className="text-xs font-semibold text-[#1B4332] tabular-nums">
                {activities.filter((a) => a.enrolled).length} Active
              </span>
            </div>
            {activities.some((a) => a.enrolled) && (
              <div className="rounded-xl bg-[#F6F0E3] px-3 py-2 text-[11px] text-stone-700">
                <strong>My Weekly Schedule:</strong>{' '}
                {activities
                  .filter((a) => a.enrolled)
                  .map((a) => `${a.name} (${a.dayTime})`)
                  .join(' · ')}
              </div>
            )}
          </div>

          {activities.map((act) => (
            <article
              key={act.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-semibold text-stone-900 truncate">{act.name}</h3>
                <p className="text-xs text-stone-600 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                  <span>{act.dayTime}</span>
                </p>
                <p className="text-xs text-stone-500 tabular-nums">
                  {act.location} · {act.yearRange} · {act.enrolledCount}/{act.capacity} spots
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleEnrollActivity(act.id)}
                className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  act.enrolled
                    ? 'bg-[#EFECE5] text-[#1B4332] border border-[#1B4332]/25'
                    : 'bg-[#1B4332] text-white hover:bg-[#143325]'
                }`}
              >
                {act.enrolled ? 'Enrolled ✓' : 'Sign Up'}
              </button>
            </article>
          ))}
        </section>
      )}

      {/* ================= MODERATION QUEUE (STUDENT ADMIN + TEACHER/SOCIAL ADMIN) ================= */}
      {subSection === 'Moderation' && (isStudentAdmin || isTeacher) && (
        <section className="space-y-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-1">
            <h2 className="text-base font-semibold text-stone-900">
              {isStudentAdmin
                ? 'Student Admin Supervised Moderation'
                : 'Teacher & Social Admin Validation Queue'}
            </h2>
            <p className="text-xs text-stone-600 leading-relaxed">
              {isStudentAdmin
                ? 'Review AI-flagged student drafts. Your recommendations remain queued for Social Admin validation before taking effect.'
                : 'Validate Student Admin moderation recommendations or release posts directly.'}
            </p>
          </div>

          {moderationQueuePosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-6 text-center text-sm text-stone-600">
              All AI-flagged posts have been reviewed.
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
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3">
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

      {/* Story Modal */}
      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative h-72 bg-stone-900">
              <img
                src={activeStory.image}
                alt={activeStory.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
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
    </div>
  );
};
