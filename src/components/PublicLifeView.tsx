import React, { useState } from 'react';
import {
  Globe,
  MessageCircle,
  Lock,
  Send,
  ArrowLeft,
  MapPin,
  GraduationCap,
  Heart,
  Share2,
  Compass,
  Radio,
  Bell,
  LogIn,
} from 'lucide-react';
import { censorBadWords, NADEEN_ASSETS } from '../data/mockData';
import type {
  BearSighting,
  ChatMessage,
  CircleAnnouncement,
  LiveEventStream,
  PackPost,
} from '../types/nadeen';

interface PublicLifeViewProps {
  posts: PackPost[];
  announcements: CircleAnnouncement[];
  bears?: BearSighting[];
  streams?: LiveEventStream[];
  enrollmentMessages: ChatMessage[];
  onSendEnrollmentMessage: (text: string) => void;
  onExitToLogin: () => void;
}

export const PublicLifeView: React.FC<PublicLifeViewProps> = ({
  posts,
  announcements,
  bears = [],
  streams = [],
  enrollmentMessages,
  onSendEnrollmentMessage,
  onExitToLogin,
}) => {
  const [activePublicTab, setActivePublicTab] = useState<'Life' | 'Enrollment' | 'Locked'>('Life');
  const [draft, setDraft] = useState('');
  const [censorNotice, setCensorNotice] = useState('');

  const publicPosts = posts.filter((p) => p.isPublicFlagged && p.moderationStatus === 'published');
  const publicCircles = announcements.filter((a) => a.replicatedToMeta);
  const publicBears = bears.filter((b) => b.replicatedToMeta);
  const publicStreams = streams.filter((s) => s.replicatedToMeta);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const { censored, replacedCount } = censorBadWords(draft.trim());
    if (replacedCount > 0) {
      setCensorNotice('Auto-censor replaced inappropriate terms before sending.');
    } else {
      setCensorNotice('Sent to Admissions Office · Typical reply within 1 school hour.');
    }
    onSendEnrollmentMessage(censored);
    setDraft('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F5F4F0]">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 h-14 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={NADEEN_ASSETS.wolfCrest}
            alt="Nadeen Wolf"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0">
            <h1
              className="text-base font-bold text-[#1B4332] truncate leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Nadeen Life
            </h1>
            <p className="text-[11px] text-stone-500 truncate">Guest Explorer · Dilmunia Campus</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExitToLogin}
          className="min-h-[38px] px-3 rounded-xl bg-[#1B4332] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-[#143325] transition-colors flex items-center gap-1.5"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-3.5 pb-6 space-y-4">
        {activePublicTab === 'Life' && (
          <>
            {/* Welcome Card */}
            <section className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden">
              <div className="relative h-44 bg-[#1B4332]">
                <img
                  src={NADEEN_ASSETS.sportsDay}
                  alt="Nadeen School Dilmunia Campus"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <p className="text-xs text-[#D4B77E] font-medium">
                    Dilmunia Island · Kingdom of Bahrain
                  </p>
                  <h2
                    className="text-xl font-bold leading-snug"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Welcome to Nadeen School
                  </h2>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-sm text-stone-700 leading-relaxed">
                  An inclusive, British-international school community built around{' '}
                  <span className="font-semibold text-[#1B4332]">
                    Wonder, Observe, Learn, Flourish and Connect
                  </span>
                  .
                </p>
                <div className="pt-2 border-t border-stone-100 grid grid-cols-2 gap-3 text-xs text-stone-600">
                  <div className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-stone-900">EYFS – Year 11</p>
                      <p>British curriculum</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#C6A464]/15 text-[#8C6D32] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-stone-900">Tuition &amp; Tours</p>
                      <p>From BHD 1,450 / term</p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePublicTab('Enrollment')}
                  className="w-full min-h-[44px] mt-1 rounded-xl bg-[#C6A464] hover:bg-[#b59353] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Ask Admissions &amp; Book a Tour</span>
                </button>
              </div>
            </section>

            {/* Quick Guest Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setActivePublicTab('Enrollment')}
                className="bg-white rounded-2xl border border-stone-200/80 p-3 flex flex-col items-center text-center gap-1.5 hover:border-[#1B4332]"
              >
                <span className="w-8 h-8 rounded-xl bg-[#C6A464]/15 text-[#8C6D32] flex items-center justify-center">
                  <MessageCircle className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-semibold text-stone-900">Admissions</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePublicTab('Locked')}
                className="bg-white rounded-2xl border border-stone-200/80 p-3 flex flex-col items-center text-center gap-1.5 hover:border-[#1B4332]"
              >
                <span className="w-8 h-8 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-semibold text-stone-900">Parent Portal</span>
              </button>
              <button
                type="button"
                onClick={onExitToLogin}
                className="bg-white rounded-2xl border border-stone-200/80 p-3 flex flex-col items-center text-center gap-1.5 hover:border-[#1B4332]"
              >
                <span className="w-8 h-8 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center">
                  <LogIn className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-semibold text-stone-900">Switch Role</span>
              </button>
            </div>

            {/* Public Meta-Replicated Circle Highlights */}
            {publicCircles.length > 0 && (
              <section className="space-y-2.5">
                <h3 className="text-sm font-semibold text-stone-900 px-1 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-[#1B4332]" />
                  <span>School Announcements</span>
                </h3>
                {publicCircles.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-1.5"
                  >
                    <p className="text-xs text-stone-500">
                      {item.author} · {item.timestamp} · Instagram &amp; Facebook
                    </p>
                    <h4 className="text-sm font-semibold text-[#1B4332]">{item.title}</h4>
                    <p className="text-sm text-stone-700 leading-relaxed">{item.body}</p>
                  </article>
                ))}
              </section>
            )}

            {/* Public Meta-Replicated Bear & Now Highlights */}
            {(publicBears.length > 0 || publicStreams.length > 0) && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-stone-900 px-1 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-[#1B4332]" />
                  <span>Nadeen Bear &amp; Live Events</span>
                </h3>
                {publicStreams.map((stream) => (
                  <article
                    key={stream.id}
                    className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
                  >
                    <img
                      src={stream.thumbnail}
                      alt={stream.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4 space-y-1">
                      <p className="text-xs text-[#1B4332] font-semibold flex items-center gap-1">
                        <Radio className="w-3.5 h-3.5 text-red-600" />
                        <span>Nadeen Now · {stream.scheduledTime}</span>
                      </p>
                      <h4 className="text-sm font-semibold text-stone-900">{stream.title}</h4>
                      <p className="text-xs text-stone-600">{stream.description}</p>
                    </div>
                  </article>
                ))}
                {publicBears.map((bear) => (
                  <article
                    key={bear.id}
                    className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
                  >
                    <img
                      src={bear.image}
                      alt={bear.bearName}
                      referrerPolicy="no-referrer"
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-4 space-y-1">
                      <p className="text-xs text-[#1B4332] font-semibold flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5" />
                        <span>
                          Nadeen Bear · {bear.location}, {bear.country}
                        </span>
                      </p>
                      <p className="text-sm text-stone-800">{bear.caption}</p>
                    </div>
                  </article>
                ))}
              </section>
            )}

            {/* Public Flagged Pack Highlights */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-stone-900 px-1 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#1B4332]" />
                <span>Campus Life Highlights</span>
              </h3>
              {publicPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden"
                >
                  <div className="p-4 pb-3 flex items-center gap-2.5">
                    <img
                      src={NADEEN_ASSETS.wolfCrest}
                      alt={post.authorName}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900 truncate">
                        {post.authorName}
                      </p>
                      <p className="text-xs text-stone-500">
                        {post.campus} · {post.timeAgo}
                      </p>
                    </div>
                  </div>
                  {post.image && (
                    <img
                      src={post.image}
                      alt={post.authorName}
                      referrerPolicy="no-referrer"
                      className="w-full h-52 object-cover"
                    />
                  )}
                  <div className="p-4 pt-3 space-y-2">
                    <p className="text-sm text-stone-800 leading-relaxed">{post.content}</p>
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span className="flex items-center gap-1.5 tabular-nums">
                        <Heart className="w-3.5 h-3.5 text-[#1B4332]" />
                        {post.likes} community likes
                      </span>
                      <span className="flex items-center gap-1">
                        <Share2 className="w-3.5 h-3.5" />
                        Instagram &amp; Facebook verified
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {activePublicTab === 'Enrollment' && (
          <section className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden flex flex-col min-h-[540px]">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActivePublicTab('Life')}
                  aria-label="Back to Nadeen Life"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-stone-100"
                >
                  <ArrowLeft className="w-4 h-4 text-stone-700" />
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-stone-900">
                    Admissions &amp; Enrollment Team
                  </h2>
                  <p className="text-xs text-stone-500">
                    Ask about tours, tuition, or student places
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-[#FAF9F6]">
              {enrollmentMessages.map((msg) => (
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
                  </div>
                  <span className="mt-1 text-[11px] text-stone-500 px-1">
                    {msg.sender} · {msg.time}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-stone-200 bg-white space-y-2">
              {censorNotice && <p className="text-xs text-amber-700">{censorNotice}</p>}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about tuition, tours, or enrollment..."
                  className="flex-1 min-h-[44px] px-3.5 text-sm border border-stone-200 rounded-xl focus:border-[#1B4332]"
                />
                <button
                  type="submit"
                  aria-label="Send inquiry"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-[#1B4332] text-white hover:bg-[#143325] shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </section>
        )}

        {activePublicTab === 'Locked' && (
          <section className="bg-white rounded-2xl border border-stone-200/80 p-6 text-center space-y-4 mt-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-stone-900">
                Nadeen Community Member Area
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                Sign in with your parent, student, or staff account to access class updates,
                messaging, report cards, permission forms, and lunch wallets.
              </p>
            </div>
            <button
              type="button"
              onClick={onExitToLogin}
              className="w-full min-h-[46px] rounded-xl bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143325] transition-colors flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In to Community Account</span>
            </button>
          </section>
        )}
      </main>

      {/* Public Guest Bottom Tab Bar */}
      <nav
        aria-label="Guest navigation"
        className="sticky bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shrink-0"
      >
        <div className="grid grid-cols-3 h-16">
          <button
            type="button"
            onClick={() => setActivePublicTab('Life')}
            className={`relative flex flex-col items-center justify-center text-[11px] font-semibold ${
              activePublicTab === 'Life' ? 'text-[#1B4332]' : 'text-stone-500'
            }`}
          >
            {activePublicTab === 'Life' && (
              <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#1B4332]" />
            )}
            <Globe className="w-5 h-5 mb-0.5" />
            <span>Nadeen Life</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePublicTab('Enrollment')}
            className={`relative flex flex-col items-center justify-center text-[11px] font-semibold ${
              activePublicTab === 'Enrollment' ? 'text-[#1B4332]' : 'text-stone-500'
            }`}
          >
            {activePublicTab === 'Enrollment' && (
              <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#1B4332]" />
            )}
            <MessageCircle className="w-5 h-5 mb-0.5" />
            <span>Admissions</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePublicTab('Locked')}
            className={`relative flex flex-col items-center justify-center text-[11px] font-semibold ${
              activePublicTab === 'Locked' ? 'text-[#1B4332]' : 'text-stone-500'
            }`}
          >
            {activePublicTab === 'Locked' && (
              <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#1B4332]" />
            )}
            <Lock className="w-5 h-5 mb-0.5" />
            <span>Community</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
