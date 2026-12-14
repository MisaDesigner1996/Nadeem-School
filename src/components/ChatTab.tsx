import React, { useState } from 'react';
import {
  ArrowLeft,
  Languages,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  Users,
  X,
  MessageCircle,
  GraduationCap,
  Building2,
  Trophy,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { censorBadWords } from '../data/mockData';
import type { ChatThread, SessionUser } from '../types/nadeen';

export type ChatFilterId = 'All' | 'Howl' | 'Teachers' | 'Admin' | 'Clubs';

interface ChatTabProps {
  user: SessionUser;
  threads: ChatThread[];
  activeFilter?: ChatFilterId;
  onFilterChange?: (filter: ChatFilterId) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onDeleteMessage?: (threadId: string, messageId: string) => void;
  onCreateThread?: (title: string, category: ChatThread['category'], initialMessage: string) => string;
  onToggleThreadArabic: (threadId: string) => void;
  onMarkThreadRead: (threadId: string) => void;
}

export const ChatTab: React.FC<ChatTabProps> = ({
  user,
  threads,
  activeFilter,
  onFilterChange,
  onSendMessage,
  onDeleteMessage,
  onCreateThread,
  onToggleThreadArabic,
  onMarkThreadRead,
}) => {
  const [internalFilter, setInternalFilter] = useState<ChatFilterId>('All');
  const filter = activeFilter ?? internalFilter;
  const setFilter = (next: ChatFilterId) => {
    setInternalFilter(next);
    onFilterChange?.(next);
  };
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [censorNotice, setCensorNotice] = useState('');
  const [translating, setTranslating] = useState(false);
  const [liveTranslations, setLiveTranslations] = useState<Record<string, string>>({});
  const isYoungStudent = user.role === 'Student' && (user.yearNumber ?? 10) <= 5;
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatRecipient, setNewChatRecipient] = useState(
    isYoungStudent
      ? 'Mrs. Lin (Year 3 Class Teacher)'
      : 'Ms. Nadia Mansour (Year 5 Pastoral)'
  );
  const [newChatCategory, setNewChatCategory] = useState<ChatThread['category']>('Teachers');
  const [newChatText, setNewChatText] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachTip, setCoachTip] = useState<{
    tonePct: number;
    privacyPct: number;
    tip: string;
    revisedDraft: string;
    translation: string;
  } | null>(null);
  const [newChatCoachLoading, setNewChatCoachLoading] = useState(false);
  const [newChatCoachTip, setNewChatCoachTip] = useState<{
    tonePct: number;
    privacyPct: number;
    tip: string;
    revisedDraft: string;
    translation: string;
  } | null>(null);

  // Enforce authentic role-specific messaging visibility
  const availableThreads = threads.filter((t) => {
    if (user.role === 'Student' || user.role === 'StudentAdmin') {
      if (t.category === 'Howl') return false;
      if (isYoungStudent && t.id === 'chat-davies') return false;
      if (isYoungStudent && t.id === 'chat-admissions') return false;
    } else if (user.role === 'Parent') {
      if (t.id === 'chat-lin-3a') return false;
    } else if (user.role === 'Teacher') {
      if (t.id === 'chat-howl-8a' || t.id === 'chat-lin-3a') return false;
    }
    if (filter === 'All') return true;
    return t.category === filter;
  });

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  const handleOpenThread = (id: string) => {
    setActiveThreadId(id);
    onMarkThreadRead(id);
    setCensorNotice('');
    setCoachTip(null);
  };

  const analyzeChatDraft = async (text: string) => {
    const trimmed = text.trim();
    const buildFallback = () => {
      const hasPrivateInfo =
        /\b\d{4}[-\s]?\d{4}\b/.test(trimmed) || /\S+@\S+\.\S+/.test(trimmed);
      const { replacedCount } = censorBadWords(trimmed);
      const tonePct = replacedCount > 0 ? 58 : 95;
      const privacyPct = hasPrivateInfo ? 60 : 100;
      const tip = hasPrivateInfo
        ? 'Avoid sharing personal phone numbers or email addresses directly in chat.'
        : replacedCount > 0
        ? 'Try rephrasing gently with respectful, constructive school language.'
        : 'Respectful, clear message ready for school communication.';
      const revisedDraft =
        replacedCount > 0 ? censorBadWords(trimmed).censored : trimmed;
      return {
        tonePct,
        privacyPct,
        tip,
        revisedDraft,
        translation: '',
      };
    };

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: trimmed, targetLanguage: 'Arabic' }),
      });
      if (!res.ok) return buildFallback();
      const data = await res.json();
      return {
        tonePct: Number.isFinite(data.respectfulTonePercent) ? data.respectfulTonePercent : 95,
        privacyPct: Number.isFinite(data.privacyCheckPercent) ? data.privacyCheckPercent : 100,
        tip: data.constructiveTip || 'Clear and respectful message for the school community.',
        revisedDraft: data.revisedDraft || '',
        translation: data.translation || '',
      };
    } catch {
      return buildFallback();
    }
  };

  const handleCoachThreadDraft = async () => {
    if (!draft.trim() || coachLoading) return;
    setCoachLoading(true);
    try {
      const result = await analyzeChatDraft(draft);
      setCoachTip(result);
    } finally {
      setCoachLoading(false);
    }
  };

  const handleCoachNewChatDraft = async () => {
    if (!newChatText.trim() || newChatCoachLoading) return;
    setNewChatCoachLoading(true);
    try {
      const result = await analyzeChatDraft(newChatText);
      setNewChatCoachTip(result);
    } finally {
      setNewChatCoachLoading(false);
    }
  };

  const handleTranslateLastMessages = async (thread: ChatThread) => {
    onToggleThreadArabic(thread.id);
    if (thread.translatedToArabic) return;

    const missing = thread.messages.filter((m) => !m.textAr && !liveTranslations[m.id]);
    if (missing.length === 0) return;

    setTranslating(true);
    try {
      for (const msg of missing) {
        const res = await fetch('/api/ai/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: msg.text, targetLanguage: 'Arabic' }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.translation) {
            setLiveTranslations((prev) => ({ ...prev, [msg.id]: data.translation }));
          }
        }
      }
    } finally {
      setTranslating(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    const { censored, replacedCount } = censorBadWords(draft.trim());
    if (replacedCount > 0) {
      setCensorNotice('Bad-word auto-censor replaced inappropriate terms prior to sending.');
    } else {
      setCensorNotice('');
    }
    onSendMessage(activeThread.id, censored);
    setDraft('');
    setCoachTip(null);
  };

  if (activeThread) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col min-h-[540px]">
        <div className="p-3.5 border-b border-stone-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveThreadId(null);
                setCoachTip(null);
              }}
              aria-label="Back to chats"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center hover:bg-stone-100 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-stone-700" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-stone-900 truncate">
                {activeThread.title}
              </h2>
              <p className="text-[11px] text-stone-500 truncate">
                {activeThread.category === 'Howl'
                  ? activeThread.moderatedBy || 'Auto-enrolled Class Group'
                  : 'Nadeen One Direct Messaging'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleTranslateLastMessages(activeThread)}
            disabled={translating}
            className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              activeThread.translatedToArabic
                ? 'bg-[#1B4332] text-white'
                : 'bg-[#EFECE5] text-stone-800 hover:bg-[#e5e0d4]'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>
              {translating
                ? 'Translating...'
                : activeThread.translatedToArabic
                ? 'Arabic On'
                : 'Translate to Arabic'}
            </span>
          </button>
        </div>

        {activeThread.category === 'Howl' && (
          <div className="px-4 py-2 bg-[#F6F0E3] border-b border-[#C6A464]/30 text-[11px] text-stone-700 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
              <span>
                Nadeen Howl · Auto-enrolled class parents + teacher &amp; admin moderation
              </span>
            </span>
            <span className="font-semibold text-[#1B4332] shrink-0">24 Members</span>
          </div>
        )}

        <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#FAF9F6]">
          {activeThread.messages.map((msg) => {
            const translatedText = msg.textAr || liveTranslations[msg.id];
            const showArabic = activeThread.translatedToArabic && translatedText;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.isMe
                      ? 'bg-[#1B4332] text-white rounded-br-sm'
                      : 'bg-white border border-stone-200 text-stone-800 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.text}</p>
                  {showArabic && (
                    <p
                      dir="rtl"
                      className={`mt-2 pt-2 border-t text-xs text-right ${
                        msg.isMe
                          ? 'border-white/20 text-[#E9D7B0]'
                          : 'border-stone-100 text-[#1B4332]'
                      }`}
                    >
                      {translatedText}
                    </p>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 px-1">
                  <span className="text-[11px] text-stone-500">
                    {msg.sender} · {msg.time}
                  </span>
                  {user.role === 'Teacher' &&
                    activeThread.category === 'Howl' &&
                    onDeleteMessage && (
                      <button
                        type="button"
                        onClick={() => onDeleteMessage(activeThread.id, msg.id)}
                        aria-label="Moderate message"
                        className="text-[11px] text-red-600 hover:underline flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-stone-200 bg-white space-y-2">
          {censorNotice && <p className="text-xs text-amber-700 font-medium">{censorNotice}</p>}
          {coachTip && (
            <div className="rounded-xl bg-[#F6F0E3] border border-[#C6A464]/40 p-2.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 font-semibold text-[#1B4332]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A464] shrink-0" />
                  <span>
                    Tone {coachTip.tonePct}% · Privacy {coachTip.privacyPct}%
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setCoachTip(null)}
                  aria-label="Dismiss AI Coach feedback"
                  className="text-stone-500 hover:text-stone-800 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-stone-700 leading-snug">{coachTip.tip}</p>
              {coachTip.revisedDraft && coachTip.revisedDraft.trim() !== draft.trim() && (
                <div className="pt-1 border-t border-[#C6A464]/25 flex items-center justify-between gap-2">
                  <p className="text-stone-800 italic flex-1 line-clamp-2">
                    &ldquo;{coachTip.revisedDraft}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => setDraft(coachTip.revisedDraft)}
                    className="px-2 py-1 rounded-md bg-white text-[#1B4332] font-semibold shrink-0 border border-[#C6A464]/30 hover:bg-[#FAF9F6]"
                  >
                    Use Polished
                  </button>
                </div>
              )}
              {coachTip.translation && (
                <div className="pt-1 border-t border-[#C6A464]/25 flex items-center justify-between gap-2">
                  <p dir="rtl" className="text-[#1B4332] text-right flex-1">
                    {coachTip.translation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDraft(coachTip.translation)}
                    className="px-2 py-1 rounded-md bg-white text-[#1B4332] font-semibold shrink-0 border border-[#C6A464]/30 hover:bg-[#FAF9F6]"
                  >
                    Use AR
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 min-w-0 min-h-[44px] px-3 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#1B4332]"
            />
            <button
              type="button"
              onClick={handleCoachThreadDraft}
              disabled={!draft.trim() || coachLoading}
              aria-label="Check tone and translate with AI Coach"
              title="AI Tone Coach & Arabic Draft"
              className="min-h-[44px] px-2.5 rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold flex items-center gap-1 hover:bg-[#e5e0d4] disabled:opacity-45 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C6A464]" />
              <span>{coachLoading ? '...' : 'Coach'}</span>
            </button>
            <button
              type="submit"
              aria-label="Send message"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1B4332] text-white flex items-center justify-center hover:bg-[#143325] shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-stone-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#1B4332]" />
            <span>Nadeen School verified messaging · AI Tone Coach ready</span>
          </p>
        </form>
      </div>
    );
  }

  const filterMeta: {
    id: ChatFilterId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'All', label: 'All', icon: MessageCircle },
    ...((user.role === 'Student' || user.role === 'StudentAdmin')
      ? []
      : [{ id: 'Howl' as const, label: 'Class Groups', icon: Users }]),
    { id: 'Teachers', label: 'Teachers', icon: GraduationCap },
    { id: 'Admin', label: 'Office', icon: Building2 },
    { id: 'Clubs', label: 'Clubs', icon: Trophy },
  ];

  return (
    <div className="space-y-3.5">
      {/* Friendly Header Card */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-stone-900 truncate">
              Messages &amp; Class Groups
            </h2>
            <p className="text-[11px] text-stone-500 truncate">
              Verified teachers, office &amp; Arabic translation
            </p>
          </div>
        </div>
        {onCreateThread && (
          <button
            type="button"
            onClick={() => setNewChatOpen((v) => !v)}
            className="min-h-[38px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        )}
      </div>

      {/* Filter Tabs with Icons */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {filterMeta.map((tab) => {
          const active = filter === tab.id;
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-[#C6A464] text-white shadow-2xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
              }`}
            >
              <TabIcon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {newChatOpen && onCreateThread && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newChatText.trim()) return;
            const { censored } = censorBadWords(newChatText.trim());
            const createdId = onCreateThread(newChatRecipient, newChatCategory, censored);
            setNewChatText('');
            setNewChatCoachTip(null);
            setNewChatOpen(false);
            setActiveThreadId(createdId);
          }}
          className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-stone-900">Start Nadeen One 1:1 Chat</h3>
            <button
              type="button"
              onClick={() => {
                setNewChatOpen(false);
                setNewChatCoachTip(null);
              }}
              className="text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={newChatCategory}
              onChange={(e) => setNewChatCategory(e.target.value as ChatThread['category'])}
              className="min-h-[40px] px-2.5 text-xs border border-stone-200 rounded-xl bg-white"
            >
              <option value="Teachers">Teacher</option>
              {!isYoungStudent && <option value="Admin">School Admin</option>}
              <option value="Clubs">Club Coach</option>
            </select>
            <select
              value={newChatRecipient}
              onChange={(e) => setNewChatRecipient(e.target.value)}
              className="min-h-[40px] px-2.5 text-xs border border-stone-200 rounded-xl bg-white"
            >
              {isYoungStudent ? (
                <>
                  <option>Mrs. Lin (Year 3 Class Teacher)</option>
                  <option>School Nurse &amp; Pastoral Desk</option>
                </>
              ) : (
                <>
                  <option>Ms. Nadia Mansour (Year 5 Pastoral)</option>
                  <option>School Admissions &amp; Reception</option>
                  <option>Coach Tariq (Athletics &amp; Swimming)</option>
                  <option>Mrs. Lin (Year 3 Class Teacher)</option>
                </>
              )}
            </select>
          </div>
          {newChatCoachTip && (
            <div className="rounded-xl bg-[#F6F0E3] border border-[#C6A464]/40 p-2.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 font-semibold text-[#1B4332]">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#C6A464] shrink-0" />
                  <span>
                    Tone {newChatCoachTip.tonePct}% · Privacy {newChatCoachTip.privacyPct}%
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setNewChatCoachTip(null)}
                  className="text-stone-500 hover:text-stone-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-stone-700 leading-snug">{newChatCoachTip.tip}</p>
              {newChatCoachTip.revisedDraft &&
                newChatCoachTip.revisedDraft.trim() !== newChatText.trim() && (
                  <div className="pt-1 border-t border-[#C6A464]/25 flex items-center justify-between gap-2">
                    <p className="text-stone-800 italic flex-1 line-clamp-2">
                      &ldquo;{newChatCoachTip.revisedDraft}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => setNewChatText(newChatCoachTip.revisedDraft)}
                      className="px-2 py-1 rounded-md bg-white text-[#1B4332] font-semibold shrink-0 border border-[#C6A464]/30"
                    >
                      Use Polished
                    </button>
                  </div>
                )}
              {newChatCoachTip.translation && (
                <div className="pt-1 border-t border-[#C6A464]/25 flex items-center justify-between gap-2">
                  <p dir="rtl" className="text-[#1B4332] text-right flex-1">
                    {newChatCoachTip.translation}
                  </p>
                  <button
                    type="button"
                    onClick={() => setNewChatText(newChatCoachTip.translation)}
                    className="px-2 py-1 rounded-md bg-white text-[#1B4332] font-semibold shrink-0 border border-[#C6A464]/30"
                  >
                    Use AR
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newChatText}
              onChange={(e) => setNewChatText(e.target.value)}
              placeholder="Write your message..."
              className="flex-1 min-w-0 min-h-[42px] px-3 text-xs border border-stone-200 rounded-xl"
            />
            <button
              type="button"
              onClick={handleCoachNewChatDraft}
              disabled={!newChatText.trim() || newChatCoachLoading}
              aria-label="Check tone and translate with AI Coach"
              className="min-h-[42px] px-2.5 rounded-xl bg-[#EFECE5] text-[#1B4332] text-xs font-semibold flex items-center gap-1 hover:bg-[#e5e0d4] disabled:opacity-45 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C6A464]" />
              <span>{newChatCoachLoading ? '...' : 'Coach'}</span>
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-3.5 rounded-xl bg-[#1B4332] text-white text-xs font-semibold shrink-0"
            >
              Send
            </button>
          </div>
        </form>
      )}

      {/* Chat List */}
      <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
        {availableThreads.map((thread) => (
          <div key={thread.id} className="p-3.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleOpenThread(thread.id)}
              className="flex items-center gap-3 min-w-0 flex-1 text-left"
            >
              <div className="w-11 h-11 rounded-full bg-[#1B4332]/10 overflow-hidden flex items-center justify-center shrink-0">
                {thread.category === 'Howl' ? (
                  <Users className="w-5 h-5 text-[#1B4332]" />
                ) : thread.category === 'Teachers' ? (
                  <GraduationCap className="w-5 h-5 text-[#1B4332]" />
                ) : thread.category === 'Admin' ? (
                  <Building2 className="w-5 h-5 text-[#1B4332]" />
                ) : (
                  <Trophy className="w-5 h-5 text-[#C6A464]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-stone-900 truncate">{thread.title}</p>
                  {thread.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#C6A464] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0">
                      {thread.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500 truncate mt-0.5">{thread.subtitle}</p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  handleOpenThread(thread.id);
                  if (!thread.translatedToArabic) {
                    handleTranslateLastMessages(thread);
                  }
                }}
                title="Translate to Arabic"
                aria-label={`Translate ${thread.title} to Arabic`}
                className="min-w-[38px] min-h-[38px] px-2 rounded-xl border border-stone-200 text-[#1B4332] flex items-center justify-center gap-1 hover:bg-stone-50 shrink-0 text-[11px] font-semibold"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>AR</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenThread(thread.id)}
                aria-label={`Open ${thread.title}`}
                className="min-w-[28px] min-h-[38px] flex items-center justify-center text-stone-400 hover:text-[#1B4332]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
