import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  ShieldCheck,
  BookOpen,
  Code2,
  Bug,
  AlertCircle,
  Send,
  Heart,
  MessageSquare,
  Share2,
  BarChart2,
  GraduationCap,
  ThumbsUp,
  SlidersHorizontal,
  Play,
} from 'lucide-react';
import { LAB_SIMULATED_POSTS } from '../data/mockData';
import type {
  BugBountyEntry,
  LabTab,
  PulsePoll,
  SessionUser,
} from '../types/nadeen';

interface NadeenLabViewProps {
  user: SessionUser;
  activeLabTab: LabTab;
  onSwitchLabTab?: (tab: LabTab) => void;
  activeAlgModule?: ExtraLabModule;
  onAlgModuleChange?: (mod: ExtraLabModule) => void;
  polls?: PulsePoll[];
  bugBounties: BugBountyEntry[];
  onSubmitBug: (title: string, area: string, severity: BugBountyEntry['severity']) => void;
  onVoteBugIdea?: (id: string) => void;
  vaultElement: React.ReactNode;
}

type AlgMode = 'Chronological' | 'Engagement-Ranked' | 'AI-Personalized';
export type ExtraLabModule =
  | 'AlgFeed'
  | 'ModerationSandbox'
  | 'KnowledgeBot'
  | 'DataAPI'
  | 'BetaCoding'
  | 'SocialClass'
  | 'BugBounty';

interface CoachAnalysisResult {
  respectfulTonePercent: number;
  toneSummary: string;
  privacyCheckPercent: number;
  privacySummary: string;
  constructiveTip: string;
  revisedDraft: string;
  translation: string;
}

interface ModerationResult {
  decision: string;
  confidence: number;
  triggeredSignals: string[];
  explanation: string;
  censoredText: string;
}

interface KnowledgeResult {
  answer: string;
  grounded: boolean;
  citedIds: string[];
  hallucinationLesson: string;
  sources?: { id: string; title: string; text: string }[];
}

export const NadeenLabView: React.FC<NadeenLabViewProps> = ({
  user,
  activeLabTab,
  onSwitchLabTab,
  activeAlgModule,
  onAlgModuleChange,
  polls = [],
  bugBounties,
  onSubmitBug,
  onVoteBugIdea,
  vaultElement,
}) => {
  // Alg Lab state
  const [internalAlgModule, setInternalAlgModule] = useState<ExtraLabModule>('AlgFeed');
  const algModule = activeAlgModule ?? internalAlgModule;
  const setAlgModule = (mod: ExtraLabModule) => {
    setInternalAlgModule(mod);
    onAlgModuleChange?.(mod);
  };
  const [algMode, setAlgMode] = useState<AlgMode>('Engagement-Ranked');
  const [activeSocialIdx, setActiveSocialIdx] = useState<number | null>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [avPreviewIdx, setAvPreviewIdx] = useState<number | null>(null);

  // AI Coach state (matching Page 6 sample)
  const [coachDraft, setCoachDraft] = useState(
    'Working on a new game idea in coding class; hope it turns out great! #NadeenWolf #CodeFam'
  );
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState('');
  const [coachResult, setCoachResult] = useState<CoachAnalysisResult>({
    respectfulTonePercent: 95,
    toneSummary: 'Respectful and Collaborative',
    privacyCheckPercent: 100,
    privacySummary: 'Contains no private details',
    constructiveTip: 'Great positive energy! Mention which game engine or teammate helped to spark replies.',
    revisedDraft:
      'Working on a new game idea in coding class today — hope it turns out great! #NadeenWolf #CodeFam',
    translation: 'نعمل على فكرة لعبة جديدة في حصة البرمجة؛ أتمنى أن تكون رائعة! #NadeenWolf #CodeFam',
  });
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  // Poll Sandbox state (matching Page 6)
  const [sandboxQuestion, setSandboxQuestion] = useState('Best Spirit Week activity?');
  const [sandboxOptions, setSandboxOptions] = useState([
    { id: 's1', label: 'Pajama Day', votes: 14 },
    { id: 's2', label: 'House Color Run', votes: 11 },
    { id: 's3', label: 'Talent Show', votes: 8 },
  ]);
  const [newOptionText, setNewOptionText] = useState('');
  const [pollStyle, setPollStyle] = useState<'Circular Bar Chart' | 'List'>('Circular Bar Chart');

  // Moderation Sandbox state
  const [modSample, setModSample] = useState(
    'That relay race was insane!! Literally killed it on the track today'
  );
  const [modLoading, setModLoading] = useState(false);
  const [modError, setModError] = useState('');
  const [modResult, setModResult] = useState<ModerationResult | null>(null);

  // Knowledge Bot state
  const [kbQuestion, setKbQuestion] = useState('What time do Dilmunia campus gates open and close?');
  const [kbLoading, setKbLoading] = useState(false);
  const [kbError, setKbError] = useState('');
  const [kbResult, setKbResult] = useState<KnowledgeResult | null>(null);

  // Beta Coding Sandbox state (Page 7)
  const [widgetTitle, setWidgetTitle] = useState('House Points Tracker (Staging)');
  const [dilmunGoldPts, setDilmunGoldPts] = useState(420);
  const [muharraqPts, setMuharraqPts] = useState(405);
  const [saarPts, setSaarPts] = useState(380);
  const [awalPts, setAwalPts] = useState(365);

  // Bug Bounty & Key Stakeholders state (Page 7)
  const [bugTitle, setBugTitle] = useState('');
  const [bugArea, setBugArea] = useState('Nadeen Pack');
  const [bugSeverity, setBugSeverity] = useState<BugBountyEntry['severity']>('Minor UI');
  const [bugNotice, setBugNotice] = useState('');

  // API & Data Visualization Query state (Page 7)
  const [apiFilter, setApiFilter] = useState<'all' | 'school' | 'class'>('all');

  const pollBiasWarning = useMemo(() => {
    const q = sandboxQuestion.toLowerCase();
    if (/(best|worst|obviously|everyone agrees|amazing|boring|don't you think)/.test(q)) {
      return 'Loaded wording detected ("best" / "obviously" / "boring") — this can skew responses toward positive/negative extremes. Try neutral phrasing like "Which Spirit Week activity do you prefer?"';
    }
    return 'Neutral framing check passed — phrasing avoids steering students toward a specific choice.';
  }, [sandboxQuestion]);

  const anonymizedPollRows = useMemo(() => {
    const filtered = polls.filter((p) => {
      if (apiFilter === 'school') return p.audience === 'Whole School';
      if (apiFilter === 'class') return p.audience !== 'Whole School';
      return true;
    });
    return filtered.map((p) => ({
      id: p.id,
      title: p.title,
      audience: p.audience,
      totalVotes: p.options.reduce((s, o) => s + o.votes, 0),
      topOption: [...p.options].sort((a, b) => b.votes - a.votes)[0]?.label || 'N/A',
    }));
  }, [polls, apiFilter]);

  const sortedSimPosts = useMemo(() => {
    const copy = [...LAB_SIMULATED_POSTS];
    if (algMode === 'Chronological') {
      return copy.sort((a, b) => a.hoursAgo - b.hoursAgo);
    }
    if (algMode === 'Engagement-Ranked') {
      return copy.sort((a, b) => b.velocityLikes10m * 2 + b.shares * 3 - (a.velocityLikes10m * 2 + a.shares * 3));
    }
    return copy.sort((a, b) => Number(b.matchesInterest) - Number(a.matchesInterest));
  }, [algMode]);

  const topPost = sortedSimPosts[0];

  const handleAnalyzeCoach = async () => {
    if (!coachDraft.trim()) return;
    setCoachLoading(true);
    setCoachError('');
    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draft: coachDraft, targetLanguage: 'Arabic' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCoachError(data.error || 'Unable to reach AI Coach.');
      } else {
        setCoachResult(data);
      }
    } catch {
      setCoachError('Network error reaching AI Coach endpoint.');
    } finally {
      setCoachLoading(false);
    }
  };

  const handleTestModeration = async () => {
    if (!modSample.trim()) return;
    setModLoading(true);
    setModError('');
    try {
      const res = await fetch('/api/ai/moderate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: modSample, context: 'nadeen_lab_classroom_sandbox' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModError(data.error || 'Moderation sandbox request failed.');
      } else {
        setModResult(data);
      }
    } catch {
      setModError('Network error testing moderation filter.');
    } finally {
      setModLoading(false);
    }
  };

  const handleAskKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbQuestion.trim()) return;
    setKbLoading(true);
    setKbError('');
    try {
      const res = await fetch('/api/ai/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: kbQuestion }),
      });
      const data = await res.json();
      if (!res.ok) {
        setKbError(data.error || 'Knowledge Assistant request failed.');
      } else {
        setKbResult(data);
      }
    } catch {
      setKbError('Network error reaching School Knowledge Assistant.');
    } finally {
      setKbLoading(false);
    }
  };

  const handleCopyArabicToDraft = () => {
    setCoachDraft(coachResult.translation);
    setCopiedFeedback(true);
    window.setTimeout(() => setCopiedFeedback(false), 1800);
  };

  const totalSandboxVotes = sandboxOptions.reduce((s, o) => s + o.votes, 0) || 1;
  const donutSegments = useMemo(() => {
    const colors = ['#1B4332', '#C6A464', '#4A7C59', '#8C6D32'];
    let cumulative = 0;
    return sandboxOptions.map((opt, idx) => {
      const pct = (opt.votes / totalSandboxVotes) * 100;
      const start = cumulative;
      cumulative += pct;
      return {
        ...opt,
        pct: Math.round(pct),
        color: colors[idx % colors.length],
        dasharray: `${pct} ${100 - pct}`,
        dashoffset: 25 - start,
      };
    });
  }, [sandboxOptions, totalSandboxVotes]);

  if (activeLabTab === 'Vault') {
    return <>{vaultElement}</>;
  }

  return (
    <div className="space-y-4">
      {/* ================= ALG LAB & CURRICULUM SANDBOX MODULES ================= */}
      {activeLabTab === 'AlgLab' && (
        <div className="space-y-3.5">
          {/* Friendly Sandbox Orientation Strip */}
          <div className="rounded-2xl bg-[#F6F0E3]/80 border border-[#C6A464]/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-stone-800">
            <div className="w-8 h-8 rounded-xl bg-white text-[#1B4332] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#C6A464]" />
            </div>
            <p className="leading-snug">
              <strong className="text-[#1B4332]">Safe Classroom Sandbox:</strong> Experiment freely — nothing here changes live school records.
            </p>
          </div>

          {/* Curriculum Module Switcher with Icons */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'AlgFeed' as const, label: 'Algorithm', icon: SlidersHorizontal },
              { id: 'ModerationSandbox' as const, label: 'AI Filter', icon: ShieldCheck },
              { id: 'KnowledgeBot' as const, label: 'School Bot', icon: BookOpen },
              { id: 'DataAPI' as const, label: 'API & Data', icon: BarChart2 },
              { id: 'BetaCoding' as const, label: 'Beta Code', icon: Code2 },
              { id: 'SocialClass' as const, label: 'Social Class', icon: GraduationCap },
              { id: 'BugBounty' as const, label: 'Ideas & Bugs', icon: Bug },
            ].map((mod) => {
              const ModIcon = mod.icon;
              const active = algModule === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setAlgModule(mod.id)}
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#1B4332] text-white shadow-2xs'
                      : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <ModIcon
                    className={`w-3.5 h-3.5 ${active ? 'text-[#D4B77E]' : 'text-[#1B4332]'}`}
                  />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>

          {algModule === 'AlgFeed' && (
            <div className="space-y-3">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
                <div>
                  <h2 className="text-base font-semibold text-stone-900">
                    Nadeen Lab: Algorithm Lab
                  </h2>
                  <p className="text-xs text-stone-500">
                    Compare how feed sorting algorithms change what reaches the top
                  </p>
                </div>

                {/* 3-Mode Toggle matching Page 6 */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFECE5] rounded-xl">
                  {(
                    ['Chronological', 'Engagement-Ranked', 'AI-Personalized'] as AlgMode[]
                  ).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAlgMode(mode)}
                      className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                        algMode === mode
                          ? 'bg-[#1B4332] text-white shadow-xs'
                          : 'text-stone-700 hover:text-stone-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Top-Ranked Post + Transparency Card matching Page 6 */}
              {topPost && (
                <article className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-stone-900">{topPost.author}</span>
                    <span>{topPost.timeAgo}</span>
                  </div>
                  <p className="text-sm text-stone-800">{topPost.content}</p>

                  {/* Why this post is top-ranked */}
                  <div className="rounded-xl bg-[#1B4332] text-white p-3.5 space-y-1.5">
                    <p className="text-xs font-bold text-[#D4B77E]">
                      Why this post is top-ranked ({algMode}):
                    </p>
                    {algMode === 'Chronological' && (
                      <p className="text-xs text-white/90">
                        • Posted {topPost.hoursAgo}h ago — newest timestamp appears first with zero
                        algorithmic weighting.
                      </p>
                    )}
                    {algMode === 'Engagement-Ranked' && (
                      <ul className="text-xs text-white/90 space-y-1">
                        <li>
                          • +{topPost.velocityLikes10m} likes in last 10 mins (Velocity)
                        </li>
                        <li>• Shared {topPost.shares} times (Virality)</li>
                        <li>• Matches user tag: {topPost.userTag} (Interest)</li>
                      </ul>
                    )}
                    {algMode === 'AI-Personalized' && (
                      <p className="text-xs text-white/90">
                        • Matches your active interest graph ({topPost.userTag}) regardless of
                        chronological age.
                      </p>
                    )}
                    <p className="pt-1.5 border-t border-white/15 text-[11px] text-[#D4B77E]">
                      Learn how engagement metrics change the feed order.
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-stone-500 tabular-nums">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />+{topPost.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {topPost.comments}
                    </span>
                    <span className="flex items-center gap-1">
                      <Share2 className="w-3.5 h-3.5" />
                      {topPost.shares} shared
                    </span>
                  </div>
                </article>
              )}

              <p className="text-xs font-semibold text-stone-500 px-1">
                Sandbox Data (Simulated Pack Feed)
              </p>
              {sortedSimPosts.slice(1).map((p) => (
                <article
                  key={p.id}
                  className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-semibold text-stone-900">{p.author}</span>
                    <span>
                      {p.userTag} · {p.timeAgo}
                    </span>
                  </div>
                  <p className="text-sm text-stone-800">{p.content}</p>
                </article>
              ))}
            </div>
          )}

          {/* Smart AI Moderation Sandbox (Page 6) */}
          {algModule === 'ModerationSandbox' && (
            <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-stone-900">
                  Smart AI Moderation Sandbox
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Test sample text against the AI safety filter to explore false positives and flags
                </p>
              </div>
              <textarea
                rows={3}
                value={modSample}
                onChange={(e) => setModSample(e.target.value)}
                className="w-full p-3 text-sm border border-stone-200 rounded-xl focus:outline-none focus:border-[#1B4332]"
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  'That relay race was insane!! Literally killed it on the track',
                  'DM me on 3944-1122 after coding club',
                  'Great teamwork from Year 6 in robotics today!',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setModSample(sample)}
                    className="text-[11px] px-2.5 py-1.5 rounded-lg bg-[#EFECE5] text-stone-700 hover:bg-[#e5e0d4] text-left"
                  >
                    {sample}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={modLoading}
                onClick={handleTestModeration}
                className="w-full min-h-[44px] rounded-xl bg-[#1B4332] disabled:opacity-50 text-white text-xs font-semibold"
              >
                {modLoading ? 'Running AI Safety Filter...' : 'Run Moderation Filter'}
              </button>

              {modError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{modError}</span>
                </div>
              )}

              {modResult && (
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-[#1B4332]">
                      Decision: {modResult.decision.replace('_', ' ')}
                    </span>
                    <span className="tabular-nums text-stone-600">
                      {modResult.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-stone-700 leading-relaxed">{modResult.explanation}</p>
                  {modResult.triggeredSignals.length > 0 && (
                    <p className="text-stone-500">
                      Signals: {modResult.triggeredSignals.join(' · ')}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          {/* School Knowledge Assistant RAG Bot (Page 6) */}
          {algModule === 'KnowledgeBot' && (
            <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold text-stone-900">
                    School Knowledge Assistant
                  </h2>
                  <p className="text-xs text-stone-500">
                    Trained strictly on Nadeen School handbooks &amp; calendars to demonstrate
                    grounded AI vs hallucinations
                  </p>
                </div>
              </div>

              <form onSubmit={handleAskKnowledge} className="space-y-2.5">
                <input
                  type="text"
                  value={kbQuestion}
                  onChange={(e) => setKbQuestion(e.target.value)}
                  placeholder="Ask about campus hours, uniforms, term dates, or cafeteria..."
                  className="w-full min-h-[44px] px-3.5 text-sm border border-stone-200 rounded-xl"
                />
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'What time do Dilmunia campus gates open?',
                    'When is Term 2 Mid-term break?',
                    'What is the price of a school bus pass? (missing data test)',
                  ].map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setKbQuestion(q)}
                      className="text-[11px] px-2.5 py-1.5 rounded-lg bg-[#EFECE5] text-stone-700 hover:bg-[#e5e0d4]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={kbLoading}
                  className="w-full min-h-[44px] rounded-xl bg-[#1B4332] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{kbLoading ? 'Querying Verified Handbook...' : 'Ask Handbook Bot'}</span>
                </button>
              </form>

              {kbError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                  {kbError}
                </div>
              )}

              {kbResult && (
                <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3.5 space-y-2 text-xs">
                  <p className="font-semibold text-[#1B4332]">
                    {kbResult.grounded
                      ? `Grounded Answer (${kbResult.citedIds.join(', ')})`
                      : 'Missing Handbook Data — Refused to Hallucinate'}
                  </p>
                  <p className="text-sm text-stone-800 leading-relaxed">{kbResult.answer}</p>
                  <p className="text-stone-600 pt-1 border-t border-stone-200">
                    AI Lesson: {kbResult.hallucinationLesson}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Beta Coding Sandbox (Page 7) */}
          {algModule === 'BetaCoding' && (
            <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-stone-900">
                    Sandbox / Beta Coding Environment
                  </h2>
                  <p className="text-xs text-stone-500">
                    Modify staged mini-features without affecting the live Nadeen Wolf app
                  </p>
                </div>
                <Code2 className="w-5 h-5 text-[#1B4332] shrink-0" />
              </div>

              {user.role === 'Teacher' && (
                <div className="rounded-xl bg-[#F6F0E3] px-3.5 py-2.5 text-xs text-stone-800 flex items-center justify-between gap-2">
                  <span>Staff / Tech Admin control: moderate student staging code.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setWidgetTitle('House Points Tracker (Staging)');
                      setDilmunGoldPts(420);
                      setMuharraqPts(405);
                      setSaarPts(380);
                      setAwalPts(365);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#1B4332] text-white font-semibold shrink-0"
                  >
                    Reset Code
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700">
                  Mini-Widget Title (Staging Config)
                </label>
                <input
                  type="text"
                  value={widgetTitle}
                  onChange={(e) => setWidgetTitle(e.target.value)}
                  className="w-full min-h-[42px] px-3 text-sm font-mono border border-stone-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-stone-600">Dilmun Gold pts</span>
                  <input
                    type="number"
                    value={dilmunGoldPts}
                    onChange={(e) => setDilmunGoldPts(Number(e.target.value) || 0)}
                    className="w-full min-h-[40px] px-3 font-mono border border-stone-200 rounded-xl"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-stone-600">Muharraq Emerald pts</span>
                  <input
                    type="number"
                    value={muharraqPts}
                    onChange={(e) => setMuharraqPts(Number(e.target.value) || 0)}
                    className="w-full min-h-[40px] px-3 font-mono border border-stone-200 rounded-xl"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-stone-600">Saar Crimson pts</span>
                  <input
                    type="number"
                    value={saarPts}
                    onChange={(e) => setSaarPts(Number(e.target.value) || 0)}
                    className="w-full min-h-[40px] px-3 font-mono border border-stone-200 rounded-xl"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-stone-600">Awal Cobalt pts</span>
                  <input
                    type="number"
                    value={awalPts}
                    onChange={(e) => setAwalPts(Number(e.target.value) || 0)}
                    className="w-full min-h-[40px] px-3 font-mono border border-stone-200 rounded-xl"
                  />
                </label>
              </div>

              {/* Live Staged Widget Preview */}
              <div className="rounded-2xl bg-[#1B4332] text-white p-4 space-y-2.5">
                <p className="text-xs text-[#D4B77E] font-semibold">Live Staging Preview</p>
                <h3 className="text-sm font-bold">{widgetTitle}</h3>
                {[
                  { name: 'Dilmun Gold', pts: dilmunGoldPts, color: 'bg-[#C6A464]' },
                  { name: 'Muharraq Emerald', pts: muharraqPts, color: 'bg-emerald-400' },
                  { name: 'Saar Crimson', pts: saarPts, color: 'bg-rose-400' },
                  { name: 'Awal Cobalt', pts: awalPts, color: 'bg-sky-400' },
                ]
                  .sort((a, b) => b.pts - a.pts)
                  .map((h) => (
                    <div key={h.name} className="space-y-1 text-xs">
                      <div className="flex justify-between tabular-nums">
                        <span>{h.name}</span>
                        <span className="font-mono font-semibold">{h.pts} pts</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className={`h-full ${h.color}`}
                          style={{ width: `${Math.min(100, Math.round((h.pts / 500) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* API & Data Visualization Lessons (Page 7) */}
          {algModule === 'DataAPI' && (
            <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-stone-900">
                    API &amp; Data Visualization Lab
                  </h2>
                  <p className="text-xs text-stone-500">
                    Query anonymized Nadeen Pulse poll data to build live assembly charts
                  </p>
                </div>
                <BarChart2 className="w-5 h-5 text-[#1B4332] shrink-0" />
              </div>

              <div className="rounded-xl bg-[#161D19] text-[#E9D7B0] p-3 font-mono text-[11px] space-y-1">
                <p className="text-stone-400">// Anonymized Pulse Assembly Query</p>
                <p>
                  SELECT title, totalVotes FROM pulse_polls{' '}
                  {apiFilter === 'all'
                    ? ''
                    : apiFilter === 'school'
                    ? "WHERE scope = 'Whole School'"
                    : "WHERE scope != 'Whole School'"}
                  ;
                </p>
              </div>

              <div className="grid grid-cols-3 p-1 bg-[#EFECE5] rounded-xl">
                {[
                  { id: 'all' as const, label: 'All Polls' },
                  { id: 'school' as const, label: 'Whole School' },
                  { id: 'class' as const, label: 'Year & Class' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setApiFilter(opt.id)}
                    className={`min-h-[36px] text-xs font-semibold rounded-lg transition-colors ${
                      apiFilter === opt.id ? 'bg-white text-[#1B4332] shadow-xs' : 'text-stone-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 pt-1">
                {anonymizedPollRows.map((row) => {
                  const maxVotes = Math.max(...anonymizedPollRows.map((r) => r.totalVotes), 1);
                  const pct = Math.round((row.totalVotes / maxVotes) * 100);
                  return (
                    <div key={row.id} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-stone-900 truncate">{row.title}</span>
                        <span className="font-mono text-[#1B4332] font-semibold tabular-nums shrink-0">
                          {row.totalVotes} votes
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                        <div
                          className="h-full bg-[#1B4332] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-stone-500">
                        Leading option: {row.topOption} · {row.audience}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Nadeen Social Media Class Curriculum (Pages 7-8) */}
          {algModule === 'SocialClass' && (
            <section className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-stone-900">
                      Nadeen Social Media Class
                    </h2>
                    <p className="text-xs text-stone-500">
                      Lecture, AV slides, workshop &amp; quiz · {Object.keys(quizAnswers).length}/8 answered
                    </p>
                  </div>
                </div>
              </div>

              {user.role === 'Student' && (user.yearNumber ?? 10) <= 5 && (
                <div className="rounded-xl bg-[#F6F0E3] border border-[#C6A464]/40 p-3 text-xs text-stone-800">
                  <strong className="text-[#1B4332]">Primary Safety Track:</strong> Dedicated Year{' '}
                  {user.yearNumber} sessions focus on kindness online, protecting personal photos,
                  and recognizing safe digital citizenship.
                </div>
              )}

              <div className="divide-y divide-stone-100">
                {[
                  {
                    t: '1. How does Social Media Work?',
                    sub: 'You are the product!',
                    lecture:
                      'Social feeds rank posts using velocity, shares, and interest tags to maximize attention.',
                    prompt:
                      'Compare Chronological vs Engagement-Ranked feeds in Algorithm Lab and observe which posts rise to the top.',
                    targetMod: 'AlgFeed' as ExtraLabModule,
                    actionLabel: 'Launch Algorithm Workshop',
                    quizQ: 'What primarily drives Engagement-Ranked sorting?',
                    quizOpts: ['10-min like velocity & shares', 'Alphabetical order'],
                    correctIdx: 0,
                  },
                  {
                    t: '2. How does AI Work?',
                    sub: 'How to get someone else to do your work for you.',
                    lecture:
                      'Retrieval-augmented AI answers strictly from verified documents and can refuse missing data instead of guessing.',
                    prompt:
                      'Test the School Knowledge Assistant with a real handbook question and a missing-data query to see grounded AI vs hallucinations.',
                    targetMod: 'KnowledgeBot' as ExtraLabModule,
                    actionLabel: 'Launch School Bot Workshop',
                    quizQ: 'What prevents hallucinations in School Knowledge Bot?',
                    quizOpts: ['Grounding answers in verified handbooks', 'Inventing missing bus prices'],
                    correctIdx: 0,
                  },
                  {
                    t: '3. Using Social Media Responsibly',
                    sub: 'Where is the line and how not to cross it',
                    lecture:
                      'Respectful tone, excluding phone numbers, and checking audience impact keep community spaces safe.',
                    prompt:
                      'Run your draft through AI Coach to evaluate tone, privacy details, and respectful community communication.',
                    targetTab: 'AICoach' as LabTab,
                    actionLabel: 'Launch AI Coach Workshop',
                    quizQ: 'Which detail should be removed before posting publicly?',
                    quizOpts: ['Personal mobile phone numbers', 'House relay team results'],
                    correctIdx: 0,
                  },
                  {
                    t: '4. Project Management',
                    sub: 'How to organize teams and ship features',
                    lecture:
                      'Student stakeholders prioritize bugs, review release notes, and vote on clear scope milestones.',
                    prompt:
                      'Review live feature requests and upvote priority school improvements on the Stakeholder Board.',
                    targetMod: 'BugBounty' as ExtraLabModule,
                    actionLabel: 'Launch Stakeholder Workshop',
                    quizQ: 'Why do engineering teams keep a public changelog?',
                    quizOpts: ['Track shipped fixes & gather user feedback', 'Hide known bugs from users'],
                    correctIdx: 0,
                  },
                  {
                    t: '5. Change Management',
                    sub: 'Guiding community adoption smoothly',
                    lecture:
                      'Fair, unbiased wording and transparent community polling help schools adopt new policies with trust.',
                    prompt:
                      'Design a fair, unbiased school poll in Poll Sandbox and inspect Year 7–11 voter turnout.',
                    targetTab: 'PollSandbox' as LabTab,
                    actionLabel: 'Launch Poll Sandbox Workshop',
                    quizQ: 'Why avoid words like "best" or "obviously" in polls?',
                    quizOpts: ['They bias voter responses', 'They make charts load slower'],
                    correctIdx: 0,
                  },
                  {
                    t: '6. The World of IT as a Career',
                    sub: 'Real-world engineering & safety systems',
                    lecture:
                      'Product engineers balance automated AI classifiers with human moderation teams to catch false positives.',
                    prompt:
                      'Explore how moderation classifiers weigh confidence and context signals inside AI Filter Lab.',
                    targetMod: 'ModerationSandbox' as ExtraLabModule,
                    actionLabel: 'Launch AI Filter Workshop',
                    quizQ: 'Why keep human Student & Staff moderators alongside AI?',
                    quizOpts: ['Review context & sarcasm false positives', 'Replace school teachers'],
                    correctIdx: 0,
                  },
                  {
                    t: '7. Software Engineering Habits',
                    sub: 'Inside developer workflows & data queries',
                    lecture:
                      'Developers query anonymized aggregates rather than personal rows when building school dashboards.',
                    prompt:
                      'Query anonymized Pulse polling datasets to build assembly charts in the API & Data Lab.',
                    targetMod: 'DataAPI' as ExtraLabModule,
                    actionLabel: 'Launch API & Data Workshop',
                    quizQ: 'Why anonymize Pulse query data before class analysis?',
                    quizOpts: ['Protect individual voter privacy', 'Increase database size'],
                    correctIdx: 0,
                  },
                  {
                    t: '8. Project Progress & Delivery',
                    sub: 'Live staging demos & sprint reviews',
                    lecture:
                      'Teams test changes in isolated staging sandboxes before releasing features to the whole school.',
                    prompt:
                      'Update the staged House Points widget in Beta Coding and demo your live build.',
                    targetMod: 'BetaCoding' as ExtraLabModule,
                    actionLabel: 'Launch Beta Coding Workshop',
                    quizQ: 'What is a staging sandbox used for?',
                    quizOpts: ['Safely testing new widgets before release', 'Deleting production records'],
                    correctIdx: 0,
                  },
                ].map((mod, idx) => {
                  const expanded = activeSocialIdx === idx;
                  const chosenAns = quizAnswers[idx];
                  const showingAv = avPreviewIdx === idx;
                  return (
                    <div key={mod.t} className="py-2.5 space-y-2">
                      <button
                        type="button"
                        onClick={() => setActiveSocialIdx(expanded ? null : idx)}
                        className="w-full flex items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-stone-900">{mod.t}</p>
                          <p className="text-[11px] text-stone-500">{mod.sub}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#1B4332] shrink-0">
                          {expanded ? 'Hide' : 'Open Lesson'}
                        </span>
                      </button>
                      {expanded && (
                        <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 space-y-2.5 text-xs">
                          <div className="space-y-1">
                            <p className="font-semibold text-[#1B4332]">Lecture &amp; AV Lesson</p>
                            <p className="text-stone-700 leading-relaxed">{mod.lecture}</p>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => setAvPreviewIdx(showingAv ? null : idx)}
                              className="min-h-[34px] px-3 rounded-lg bg-[#EFECE5] text-[#1B4332] text-[11px] font-semibold flex items-center gap-1"
                            >
                              <Play className="w-3 h-3" />
                              <span>{showingAv ? 'Hide AV Deck' : 'AV Slides'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (mod.targetTab && onSwitchLabTab) {
                                  onSwitchLabTab(mod.targetTab);
                                } else if (mod.targetMod) {
                                  setAlgModule(mod.targetMod);
                                }
                              }}
                              className="min-h-[34px] px-3 rounded-lg bg-[#1B4332] text-white text-[11px] font-semibold"
                            >
                              {mod.actionLabel} →
                            </button>
                          </div>

                          {showingAv && (
                            <div className="rounded-xl bg-[#1B4332] text-white p-3 space-y-1 text-[11px]">
                              <p className="font-semibold text-[#D4B77E]">
                                AV Animated Presentation · Slide 1 of 4
                              </p>
                              <p>{mod.prompt}</p>
                            </div>
                          )}

                          <div className="pt-2 border-t border-stone-200 space-y-1.5">
                            <p className="font-semibold text-stone-900">Topic Test: {mod.quizQ}</p>
                            <div className="grid grid-cols-1 gap-1.5">
                              {mod.quizOpts.map((opt, optIdx) => {
                                const picked = chosenAns === optIdx;
                                const isCorrect = optIdx === mod.correctIdx;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({ ...prev, [idx]: optIdx }))
                                    }
                                    className={`min-h-[34px] px-3 rounded-lg border text-left text-[11px] font-medium flex items-center justify-between ${
                                      picked
                                        ? isCorrect
                                          ? 'border-[#1B4332] bg-[#1B4332]/10 text-[#1B4332] font-semibold'
                                          : 'border-red-300 bg-red-50 text-red-700'
                                        : 'border-stone-200 bg-white text-stone-700'
                                    }`}
                                  >
                                    <span>{opt}</span>
                                    {picked && (
                                      <span>{isCorrect ? 'Correct ✓' : 'Try again'}</span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Public Changelog, Key Stakeholders & Bug Bounty (Page 7) */}
          {algModule === 'BugBounty' && (
            <section className="space-y-3">
              <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-stone-900">
                    Key Stakeholders &amp; Bug Bounty
                  </h2>
                  <Bug className="w-5 h-5 text-[#1B4332]" />
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Release V0.8-Lab: Added real-time AI Caption Coach Arabic RTL alignment, Civic
                  bias check, and API Data Lab charts. Propose feature names, logo feedback, or bugs
                  below.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!bugTitle.trim()) return;
                  onSubmitBug(bugTitle.trim(), bugArea, bugSeverity);
                  setBugTitle('');
                  setBugNotice('Submitted to Student Stakeholder & Engineering Board.');
                }}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-2.5"
              >
                <h3 className="text-sm font-semibold text-stone-900">
                  Submit Bug Report or Feature / Name Idea
                </h3>
                <input
                  type="text"
                  value={bugTitle}
                  onChange={(e) => setBugTitle(e.target.value)}
                  placeholder="Suggest a feature, name, logo tweak, or bug..."
                  className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={bugArea}
                    onChange={(e) => setBugArea(e.target.value)}
                    className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
                  >
                    <option>Nadeen Pack</option>
                    <option>Nadeen One Chat</option>
                    <option>Nadeen Lab</option>
                    <option>Nadeen Den</option>
                    <option>Branding &amp; Names</option>
                  </select>
                  <select
                    value={bugSeverity}
                    onChange={(e) =>
                      setBugSeverity(e.target.value as BugBountyEntry['severity'])
                    }
                    className="min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
                  >
                    <option>Minor UI</option>
                    <option>Functional</option>
                    <option>Accessibility</option>
                    <option>Feature / Name Idea</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                >
                  Submit to Changelog Board
                </button>
                {bugNotice && <p className="text-xs text-[#1B4332] font-medium">{bugNotice}</p>}
              </form>

              <div className="bg-white rounded-2xl border border-stone-200/80 divide-y divide-stone-100">
                {bugBounties.map((b) => (
                  <div key={b.id} className="p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span>
                        {b.area} · {b.severity}
                      </span>
                      <span className="font-semibold text-[#1B4332]">{b.status}</span>
                    </div>
                    <p className="text-sm font-medium text-stone-900">{b.title}</p>
                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>Reported by {b.submittedBy}</span>
                      {onVoteBugIdea && (
                        <button
                          type="button"
                          onClick={() => onVoteBugIdea(b.id)}
                          className="flex items-center gap-1 text-[#1B4332] font-semibold tabular-nums"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Approve ({b.votes ?? 1})</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ================= AI COACH (MATCHING PAGE 6 SCREENSHOT) ================= */}
      {activeLabTab === 'AICoach' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-stone-900">Nadeen Lab: AI Coach</h2>
                <p className="text-xs text-stone-500">
                  Tone feedback, privacy check &amp; English-to-Arabic helper
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#C6A464]" />
            </div>

            <textarea
              rows={3}
              value={coachDraft}
              onChange={(e) => setCoachDraft(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-[#1B4332] text-white text-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-[#C6A464]"
            />

            <button
              type="button"
              disabled={coachLoading}
              onClick={handleAnalyzeCoach}
              className="w-full min-h-[44px] rounded-xl bg-[#C6A464] hover:bg-[#b59353] disabled:opacity-50 text-white text-xs font-semibold"
            >
              {coachLoading ? 'Analyzing with Gemini AI Coach...' : 'Analyze Tone, Privacy & Translate'}
            </button>

            {coachError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{coachError}</span>
              </div>
            )}
          </div>

          {/* AI Analysis Card */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">AI Analysis</h3>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Respectful Tone</span>
                <span className="tabular-nums text-[#1B4332]">
                  {coachResult.respectfulTonePercent}%
                </span>
              </div>
              <p className="text-xs text-stone-500">{coachResult.toneSummary}</p>
              <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full bg-[#1B4332] rounded-full transition-all"
                  style={{ width: `${coachResult.respectfulTonePercent}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-800">
                <span>Privacy Check</span>
                <span className="tabular-nums text-[#1B4332]">
                  {coachResult.privacyCheckPercent}%
                </span>
              </div>
              <p className="text-xs text-stone-500">{coachResult.privacySummary}</p>
              <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full bg-[#2D6A4F] rounded-full transition-all"
                  style={{ width: `${coachResult.privacyCheckPercent}%` }}
                />
              </div>
            </div>

            <p className="pt-2 border-t border-stone-100 text-xs text-stone-600 leading-relaxed">
              {coachResult.constructiveTip}
            </p>
          </div>

          {/* English to Arabic Translation Helper matching Page 6 */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">
              English to Arabic Translation Helper
            </h3>
            <p
              dir="rtl"
              className="p-3 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm text-[#1B4332] text-right leading-relaxed"
            >
              {coachResult.translation}
            </p>
            <button
              type="button"
              onClick={handleCopyArabicToDraft}
              className="w-full min-h-[42px] rounded-xl bg-[#EFECE5] hover:bg-[#e5e0d4] text-[#1B4332] text-xs font-semibold flex items-center justify-center gap-2"
            >
              {copiedFeedback ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedFeedback ? 'Copied to Draft!' : 'Copy to Draft'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= POLL SANDBOX (MATCHING PAGE 6 SCREENSHOT) ================= */}
      {activeLabTab === 'PollSandbox' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <div>
              <h2 className="text-base font-semibold text-stone-900">Nadeen Lab: Poll Sandbox</h2>
              <p className="text-xs text-stone-500">Create custom Pack Voice poll widget</p>
            </div>

            <div className="space-y-2.5">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-stone-700">Question</span>
                <input
                  type="text"
                  value={sandboxQuestion}
                  onChange={(e) => setSandboxQuestion(e.target.value)}
                  className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-stone-700">
                  Options (tap to test votes)
                </span>
                <div className="space-y-1.5">
                  {sandboxOptions.map((opt) => (
                    <div key={opt.id} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-stone-800 truncate">{opt.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSandboxOptions((prev) =>
                            prev.map((o) => (o.id === opt.id ? { ...o, votes: o.votes + 1 } : o))
                          )
                        }
                        className="min-h-[34px] px-3 rounded-lg bg-[#EFECE5] text-[#1B4332] text-xs font-semibold tabular-nums shrink-0"
                      >
                        +1 Vote ({opt.votes})
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newOptionText}
                    onChange={(e) => setNewOptionText(e.target.value)}
                    placeholder="Add poll option..."
                    className="flex-1 min-h-[40px] px-3 text-xs border border-stone-200 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newOptionText.trim()) return;
                      setSandboxOptions((prev) => [
                        ...prev,
                        { id: `opt-${Date.now()}`, label: newOptionText.trim(), votes: 3 },
                      ]);
                      setNewOptionText('');
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-stone-700">Style</span>
                <select
                  value={pollStyle}
                  onChange={(e) =>
                    setPollStyle(e.target.value as 'Circular Bar Chart' | 'List')
                  }
                  className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl bg-white"
                >
                  <option value="Circular Bar Chart">Circular Bar Chart</option>
                  <option value="List">List</option>
                </select>
              </label>
            </div>
          </div>

          {/* Live Widget Preview Card */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900 text-center">
              {sandboxQuestion || 'Untitled Sandbox Poll'}
            </h3>

            {pollStyle === 'Circular Bar Chart' ? (
              <div className="flex items-center justify-center gap-5 py-2">
                <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90 shrink-0">
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.id}
                      cx="18"
                      cy="18"
                      r="14"
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="5"
                      strokeDasharray={seg.dasharray}
                      strokeDashoffset={seg.dashoffset}
                    />
                  ))}
                </svg>
                <div className="space-y-2 text-xs">
                  {donutSegments.map((seg) => (
                    <div key={seg.id} className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="text-stone-800">{seg.label}</span>
                      <span className="font-mono font-semibold text-stone-600 tabular-nums">
                        {seg.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {donutSegments.map((seg) => (
                  <div key={seg.id} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-stone-800">{seg.label}</span>
                      <span className="font-mono font-semibold tabular-nums">{seg.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Sandbox Mode Banner matching Page 6 */}
            <div className="rounded-xl bg-[#1B4332] text-white px-3.5 py-2.5 text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4B77E] shrink-0" />
              <div>
                <p className="font-semibold">Sandbox Mode: Isolated from School Records</p>
                <p className="text-[11px] text-white/80">
                  Build your poll and test it with classmates. This data will not affect real school
                  voting.
                </p>
              </div>
            </div>
          </div>

          {/* Civic Engagement: Biased Wording & Year-Group Turnout Analysis (Page 6) */}
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-stone-900">
              Civic Literacy: Wording Bias &amp; Year Turnout
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed bg-[#FAF9F6] border border-stone-200 rounded-xl p-3">
              {pollBiasWarning}
            </p>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-stone-700">
                Simulated Voter Turnout Across Secondary Year Groups
              </p>
              {[
                { yr: 'Year 7', pct: 68 },
                { yr: 'Year 8', pct: 74 },
                { yr: 'Year 9', pct: 61 },
                { yr: 'Year 10', pct: 86 },
                { yr: 'Year 11', pct: 79 },
              ].map((row) => (
                <div key={row.yr} className="flex items-center gap-2 text-xs">
                  <span className="w-14 text-stone-600 shrink-0">{row.yr}</span>
                  <div className="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full bg-[#C6A464] rounded-full"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-9 text-right font-mono font-semibold text-stone-700 tabular-nums">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
