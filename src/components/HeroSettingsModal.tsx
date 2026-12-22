import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Disc3,
  HelpCircle,
  Lock,
  Music,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ORCHESTRAL_TRACKS,
  OrchestralTrackMeta,
  TrackCategory,
  sound,
} from '../utils/sound';
import { resetAllTutorials } from '../utils/tutorial';

interface HeroSettingsModalProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  discoveredTrackIds?: string[];
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onOpenFieldGuide?: () => void;
  onTutorialReset?: () => void;
}

const CATEGORY_ORDER: Array<{ id: 'all' | TrackCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'exploration', label: 'Exploration' },
  { id: 'battle', label: 'Battle' },
  { id: 'boss', label: 'Boss & Raid' },
  { id: 'sanctum', label: 'Sanctum' },
];

const CATEGORY_BADGE: Record<TrackCategory, string> = {
  exploration: 'bg-sky-500/15 border-sky-400/40 text-sky-200',
  battle: 'bg-amber-500/15 border-amber-400/40 text-amber-200',
  boss: 'bg-rose-500/15 border-rose-400/45 text-rose-200',
  sanctum: 'bg-violet-500/15 border-violet-400/40 text-violet-200',
};

export const HeroSettingsModal: React.FC<HeroSettingsModalProps> = ({
  open,
  onClose,
  soundEnabled,
  musicEnabled,
  discoveredTrackIds,
  onToggleSound,
  onToggleMusic,
  onOpenFieldGuide,
  onTutorialReset,
}) => {
  const [category, setCategory] = useState<'all' | TrackCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(() => sound.getSelectedTrackId());
  const [playingId, setPlayingId] = useState<string>(() => sound.getCurrentTrackId());
  const [volume, setVolume] = useState<number>(() => Math.round(sound.getMusicVolume() * 100));
  const [audioState, setAudioState] = useState<'running' | 'suspended' | 'idle'>(() =>
    sound.getAudioState()
  );
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedId(sound.getSelectedTrackId());
    setPlayingId(sound.getCurrentTrackId());
    setVolume(Math.round(sound.getMusicVolume() * 100));
    setAudioState(sound.getAudioState());
    const unsub = sound.onTrackChange((id) => {
      setPlayingId(id);
      setSelectedId(sound.getSelectedTrackId());
      setAudioState(sound.getAudioState());
    });
    const timer = window.setInterval(() => setAudioState(sound.getAudioState()), 500);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, [open]);

  const discoveredSet = useMemo(() => {
    return new Set(discoveredTrackIds ?? sound.getDiscoveredTrackIds());
  }, [discoveredTrackIds, playingId]);

  const discoveredTracks = useMemo<OrchestralTrackMeta[]>(() => {
    return ORCHESTRAL_TRACKS.filter((t) => discoveredSet.has(t.id));
  }, [discoveredSet]);

  const sealedCount = Math.max(0, ORCHESTRAL_TRACKS.length - discoveredTracks.length);

  const categoryTabs = useMemo(() => {
    return CATEGORY_ORDER.map((tab) => {
      const count =
        tab.id === 'all'
          ? discoveredTracks.length
          : discoveredTracks.filter((t) => t.category === tab.id).length;
      return { ...tab, count };
    }).filter((t) => t.id === 'all' || t.count > 0);
  }, [discoveredTracks]);

  const filteredTracks = useMemo<OrchestralTrackMeta[]>(() => {
    if (category === 'all') return discoveredTracks;
    return discoveredTracks.filter((t) => t.category === category);
  }, [category, discoveredTracks]);

  const activeTrack = useMemo(
    () =>
      discoveredTracks.find((t) => t.id === playingId) ??
      discoveredTracks[0] ??
      ORCHESTRAL_TRACKS[0],
    [discoveredTracks, playingId]
  );

  if (!open) return null;

  const handleSelectTrack = (id: string) => {
    sound.setMusicEnabled(true);
    sound.selectTrack(id);
    if (!musicEnabled) {
      onToggleMusic();
    }
    setSelectedId(id);
    setPlayingId(sound.getCurrentTrackId());
    sound.playClick();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90dvh] rounded-2xl bg-[#101521] border-2 border-amber-400/55 pixel-panel shadow-2xl overflow-hidden flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#0B0F18] border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200 truncate">
                Settings &amp; Orchestral Soundtrack
              </h2>
              <p className="text-[10px] text-slate-400 truncate">
                Multi-layered fantasy scores · Select or lock any piece
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Close Settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
          {/* Audio & Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleMusic}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 transition ${
                musicEnabled
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                  : 'bg-[#141A28] border-slate-700 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <Music className="w-4 h-4" />
                <span>Orchestral Music</span>
              </div>
              <span className="text-[10px] font-mono-num uppercase font-bold px-2 py-0.5 rounded bg-[#0B0E14]">
                {musicEnabled ? 'On' : 'Muted'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 transition ${
                soundEnabled
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                  : 'bg-[#141A28] border-slate-700 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <span>Combat &amp; UI SFX</span>
              </div>
              <span className="text-[10px] font-mono-num uppercase font-bold px-2 py-0.5 rounded bg-[#0B0E14]">
                {soundEnabled ? 'On' : 'Muted'}
              </span>
            </button>
          </div>

          {/* Music Volume Slider */}
          <div className="rounded-xl bg-[#0D111A] border border-slate-800 px-3 py-2.5 flex items-center gap-3">
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide shrink-0">
              Music Vol
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => {
                const next = Number(e.target.value);
                setVolume(next);
                sound.setMusicVolume(next / 100);
              }}
              className="flex-1 accent-amber-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] font-mono-num font-bold text-amber-300 w-9 text-right">
              {volume}%
            </span>
          </div>

          {/* Now Playing Banner */}
          <div className="rounded-xl bg-gradient-to-r from-[#1A162B] via-[#151D31] to-[#1A162B] border border-amber-400/45 p-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl bg-[#0B0E14] border border-amber-400/60 flex items-center justify-center shrink-0 ${
                  musicEnabled ? 'text-amber-300' : 'text-slate-500'
                }`}
              >
                <Disc3 className={`w-5 h-5 ${musicEnabled ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              </div>
              <div className="min-w-0">
                <div className="text-[9px] uppercase font-bold tracking-wider text-amber-300/90 flex items-center gap-1.5">
                  <span>{selectedId === 'auto' ? 'Auto Context Playing' : 'Locked Track'}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-300">{activeTrack.keyLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                  {activeTrack.title}
                </div>
                <div className="text-[10px] text-slate-300 truncate">
                  {activeTrack.subtitle} · {activeTrack.mood}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectTrack('auto')}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold border inline-flex items-center gap-1.5 shrink-0 transition ${
                selectedId === 'auto'
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-[#141A28] border-slate-600 text-slate-200 hover:border-amber-400'
              }`}
            >
              {selectedId === 'auto' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>{selectedId === 'auto' ? 'Auto Active' : 'Switch to Auto'}</span>
            </button>
          </div>

          {/* Track Category Filter (Discovered Tracks Only) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold font-pixel text-slate-300 uppercase tracking-wide">
                  Discovered ({discoveredTracks.length}/{ORCHESTRAL_TRACKS.length})
                </span>
                {sealedCount > 0 && (
                  <span className="text-[9px] font-bold text-slate-400 px-1.5 py-0.5 rounded bg-[#0B0E14] border border-slate-800 inline-flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>{sealedCount} sealed</span>
                  </span>
                )}
                {musicEnabled && audioState !== 'running' && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.unlockAudio();
                      setAudioState(sound.getAudioState());
                    }}
                    className="text-[9px] font-extrabold px-2 py-0.5 rounded bg-amber-400 text-[#0B0E14] border border-[#0B0E14]"
                  >
                    Tap to Start Audio
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {categoryTabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setCategory(t.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap border transition ${
                      category === t.id
                        ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                        : 'bg-[#141A28] text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {t.label} ({t.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredTracks.map((tr) => {
                const isPlaying = tr.id === playingId && musicEnabled;
                const isLocked = selectedId === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleSelectTrack(tr.id)}
                    className={`text-left rounded-xl p-2.5 border transition flex items-start justify-between gap-2 ${
                      isLocked
                        ? 'bg-amber-500/15 border-amber-400/80 shadow-[0_0_12px_rgba(251,191,36,0.14)]'
                        : isPlaying
                        ? 'bg-emerald-500/10 border-emerald-400/55'
                        : 'bg-[#0D111A] border-slate-800 hover:border-slate-600 hover:bg-[#131927]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-extrabold text-white truncate">
                          {tr.title}
                        </span>
                        {isLocked && (
                          <Lock className="w-3 h-3 text-amber-300 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {tr.subtitle}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase ${CATEGORY_BADGE[tr.category]}`}
                        >
                          {tr.category}
                        </span>
                        <span className="text-[9px] font-mono-num text-slate-400">
                          {tr.bpm} BPM · {tr.mood}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                        isPlaying
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                          : isLocked
                          ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                          : 'bg-[#161D2C] border-slate-700 text-slate-300'
                      }`}
                    >
                      {isPlaying ? (
                        <Music className="w-3.5 h-3.5 animate-pulse" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guide & Tutorial Helpers */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenFieldGuide?.();
              }}
              className="px-3 py-1.5 rounded-xl bg-[#141A28] hover:bg-[#1D263A] border border-slate-700 text-sky-200 text-[11px] font-bold inline-flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Open Field Guide (?)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllTutorials();
                setResetNotice(true);
                sound.playClick();
                onTutorialReset?.();
                setTimeout(() => setResetNotice(false), 2600);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#141A28] hover:bg-[#1D263A] border border-slate-700 text-amber-200 text-[11px] font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{resetNotice ? 'Tutorial Reset!' : 'Replay Tutorial & Hints'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
