import React from 'react';
import { X, Bell } from 'lucide-react';
import { NADEEN_ASSETS } from '../data/mockData';

interface LockScreenModalProps {
  open: boolean;
  onClose: () => void;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
}

export const LockScreenModal: React.FC<LockScreenModalProps> = ({
  open,
  onClose,
  titleEn,
  titleAr,
  bodyEn,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Home-Screen Tier-1 Alert Preview"
      className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-[330px] rounded-[42px] bg-[#0B1E16] border-[6px] border-stone-800 shadow-2xl overflow-hidden text-white">
        {/* Status bar */}
        <div className="px-6 pt-3 pb-2 flex items-center justify-between text-xs font-semibold">
          <span className="tabular-nums">9:41</span>
          <span className="text-[11px] text-[#D4B77E]">Tier-1 Lock Screen Alert</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alert preview"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wallpaper & Lock Screen Clock */}
        <div className="px-5 pt-4 pb-8 flex flex-col items-center min-h-[470px] bg-gradient-to-b from-[#17392A] via-[#0E241A] to-[#08150F]">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-[#C6A464]/60 mb-3">
            <img
              src={NADEEN_ASSETS.wolfCrest}
              alt="Nadeen Wolf"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-5xl font-bold tracking-tight tabular-nums">06:30</p>
          <p className="text-xs text-white/70 mt-1">Sunday, Dilmunia Campus</p>

          {/* Bilingual Push Alert Card matching Page 5 */}
          <div className="mt-8 w-full rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-3.5 shadow-lg">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-[#1B4332] flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#D4B77E]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">Nadeen Wolf</span>
                  <span className="text-[11px] text-white/60">now</span>
                </div>
                <p className="mt-0.5 text-sm font-medium text-white leading-snug">{titleEn}</p>
                <p
                  dir="rtl"
                  className="mt-1 text-sm font-medium text-[#E9D7B0] leading-snug text-right"
                >
                  {titleAr}
                </p>
                <p className="mt-1.5 text-[11px] text-white/75 leading-relaxed">{bodyEn}</p>
              </div>
            </div>
          </div>

          <p className="mt-auto pt-8 text-[11px] text-white/60 text-center">
            Tier-1 Nadeen Circle alerts appear directly on user lock screens without opening the app.
          </p>
        </div>
      </div>
    </div>
  );
};
