import React, { useState } from 'react';
import {
  BarChart3,
  Plus,
  Radio,
  Calendar,
  ArrowRight,
  CheckCircle2,
  X,
  Vote,
  Globe,
  Users,
} from 'lucide-react';
import type { FeedSubSection, PulsePoll, SessionUser } from '../types/nadeen';

interface VoiceTabProps {
  user: SessionUser;
  polls: PulsePoll[];
  onVotePoll: (pollId: string, optionId: string) => void;
  onCreatePoll: (title: string, question: string, audience: string, options: string[]) => void;
  onJumpToFeedSection: (section: FeedSubSection) => void;
}

export const VoiceTab: React.FC<VoiceTabProps> = ({
  user,
  polls,
  onVotePoll,
  onCreatePoll,
  onJumpToFeedSection,
}) => {
  const [audienceFilter, setAudienceFilter] = useState<'All' | 'School' | 'Class'>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [audience, setAudience] = useState('Year 5 · Class 5B');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [pulseToast, setPulseToast] = useState('');

  const isTeacher = user.role === 'Teacher';

  const showPulseToast = (msg: string) => {
    setPulseToast(msg);
    window.setTimeout(() => {
      setPulseToast((curr) => (curr === msg ? '' : curr));
    }, 3400);
  };

  const filteredPolls = polls.filter((p) => {
    if (audienceFilter === 'All') return true;
    if (audienceFilter === 'School') return p.audience === 'Whole School';
    return p.audience !== 'Whole School';
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !question.trim() || !opt1.trim() || !opt2.trim()) return;
    onCreatePoll(title.trim(), question.trim(), audience, [opt1.trim(), opt2.trim()]);
    setTitle('');
    setQuestion('');
    setOpt1('');
    setOpt2('');
    setCreateOpen(false);
    showPulseToast(`Published poll "${title.trim()}" to ${audience}.`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#F6F0E3] text-[#8C6D32] flex items-center justify-center shrink-0">
            <Vote className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-stone-900 truncate">
              School Polls · Nadeen Pulse
            </h2>
            <p className="text-xs text-stone-500 truncate">
              Tap an option below to cast your vote
            </p>
          </div>
        </div>
        {isTeacher && (
          <button
            type="button"
            onClick={() => setCreateOpen((v) => !v)}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#1B4332] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Poll</span>
          </button>
        )}
      </div>

      {pulseToast && (
        <div className="rounded-xl bg-[#1B4332] text-white px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D4B77E] shrink-0" />
            <span>{pulseToast}</span>
          </span>
          <button type="button" onClick={() => setPulseToast('')}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Audience Filter */}
      <div className="grid grid-cols-3 p-1 bg-[#EFECE5] rounded-xl">
        {[
          { id: 'All' as const, label: 'All Polls', icon: BarChart3 },
          { id: 'School' as const, label: 'Whole School', icon: Globe },
          { id: 'Class' as const, label: 'Year & Class', icon: Users },
        ].map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAudienceFilter(tab.id)}
              className={`min-h-[40px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
                audienceFilter === tab.id ? 'bg-white text-[#1B4332] shadow-xs' : 'text-stone-600'
              }`}
            >
              <TabIcon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Teacher Poll Creator */}
      {createOpen && isTeacher && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
        >
          <h3 className="text-sm font-semibold text-stone-900">Launch Official Nadeen Pulse Poll</h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Poll title (e.g. Term 2 House Charity)"
            className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
          />
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question for community or class"
            className="w-full min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={opt1}
              onChange={(e) => setOpt1(e.target.value)}
              placeholder="Option 1"
              className="min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
            />
            <input
              type="text"
              value={opt2}
              onChange={(e) => setOpt2(e.target.value)}
              placeholder="Option 2"
              className="min-h-[42px] px-3 text-sm border border-stone-200 rounded-xl"
            />
          </div>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="w-full min-h-[42px] px-3 text-xs border border-stone-200 rounded-xl bg-white"
          >
            <option>Year 5 · Class 5B</option>
            <option>Whole School</option>
            <option>Secondary Years 7–11</option>
            <option>Primary Parents</option>
          </select>
          <button
            type="submit"
            className="w-full min-h-[42px] rounded-xl bg-[#1B4332] text-white text-xs font-semibold"
          >
            Publish Official Poll
          </button>
        </form>
      )}

      {/* Poll List */}
      <div className="space-y-3">
        {filteredPolls.map((poll) => {
          const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0) || 1;
          return (
            <article
              key={poll.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-stone-500">
                    {poll.audience} · {poll.createdBy}
                  </p>
                  <h3 className="text-sm font-semibold text-stone-900 mt-0.5">{poll.title}</h3>
                </div>
                <BarChart3 className="w-4 h-4 text-[#C6A464] shrink-0 mt-0.5" />
              </div>
              <p className="text-sm text-stone-800">{poll.question}</p>

              <div className="space-y-2">
                {poll.options.map((opt, idx) => {
                  const pct = Math.round((opt.votes / totalVotes) * 100);
                  const selected = poll.votedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onVotePoll(poll.id, opt.id);
                        showPulseToast(`Vote recorded for "${opt.label}".`);
                      }}
                      className={`w-full text-left rounded-xl p-3 border transition-colors ${
                        selected
                          ? 'border-[#1B4332] bg-[#1B4332]/5'
                          : 'border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium text-stone-900 mb-1.5 gap-2">
                        <span className="flex items-center gap-1.5 min-w-0">
                          {selected && <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />}
                          <span className="truncate">{opt.label}</span>
                        </span>
                        <span className="tabular-nums font-semibold shrink-0">
                          {pct}% ({opt.votes})
                        </span>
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

              <div className="pt-1 flex items-center justify-between text-[11px] text-stone-500 tabular-nums">
                <span>{totalVotes} total responses</span>
                <span>{poll.closesIn}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quick Links to Live Events & After-School Activities */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onJumpToFeedSection('Now')}
          className="bg-white rounded-2xl border border-stone-200/80 p-3.5 text-left hover:border-[#1B4332]/40 transition-colors"
        >
          <Radio className="w-4 h-4 text-red-600 mb-1.5" />
          <p className="text-xs font-semibold text-stone-900">Nadeen Now</p>
          <p className="text-[11px] text-stone-500 flex items-center justify-between mt-0.5">
            <span>Live Broadcasts</span>
            <ArrowRight className="w-3 h-3" />
          </p>
        </button>
        <button
          type="button"
          onClick={() => onJumpToFeedSection('Join')}
          className="bg-white rounded-2xl border border-stone-200/80 p-3.5 text-left hover:border-[#1B4332]/40 transition-colors"
        >
          <Calendar className="w-4 h-4 text-[#1B4332] mb-1.5" />
          <p className="text-xs font-semibold text-stone-900">Nadeen Join</p>
          <p className="text-[11px] text-stone-500 flex items-center justify-between mt-0.5">
            <span>Club Signups</span>
            <ArrowRight className="w-3 h-3" />
          </p>
        </button>
      </div>
    </div>
  );
};
