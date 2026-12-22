import React, { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import {
  FeatureHintId,
  dismissFeatureHint,
  isFeatureHintDismissed,
} from '../utils/tutorial';

interface FeatureHintBannerProps {
  id: FeatureHintId;
  label?: string;
  text: string;
  tone?: 'amber' | 'sky' | 'emerald';
}

const TONE_CLASSES: Record<'amber' | 'sky' | 'emerald', { box: string; icon: string; label: string }> = {
  amber: {
    box: 'bg-amber-950/35 border-amber-500/40 text-amber-100',
    icon: 'text-amber-400',
    label: 'text-amber-300',
  },
  sky: {
    box: 'bg-sky-950/35 border-sky-500/40 text-sky-100',
    icon: 'text-sky-400',
    label: 'text-sky-300',
  },
  emerald: {
    box: 'bg-emerald-950/35 border-emerald-500/40 text-emerald-100',
    icon: 'text-emerald-400',
    label: 'text-emerald-300',
  },
};

export const FeatureHintBanner: React.FC<FeatureHintBannerProps> = ({
  id,
  label = 'Tip',
  text,
  tone = 'amber',
}) => {
  const [visible, setVisible] = useState<boolean>(() => !isFeatureHintDismissed(id));

  if (!visible) return null;

  const palette = TONE_CLASSES[tone];

  return (
    <div
      className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2.5 text-[11px] leading-snug mb-3 ${palette.box}`}
    >
      <div className="flex items-start gap-2 min-w-0">
        <Lightbulb className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${palette.icon}`} />
        <p className="min-w-0">
          <span className={`font-extrabold uppercase tracking-wider mr-1.5 ${palette.label}`}>
            {label}:
          </span>
          {text}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          dismissFeatureHint(id);
          setVisible(false);
        }}
        aria-label="Dismiss tip"
        className="p-0.5 rounded-md opacity-70 hover:opacity-100 hover:bg-white/10 transition shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
