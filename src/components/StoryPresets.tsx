import React from 'react';
import { StoryPreset } from '../types/tts';
import { History, Sparkles, RotateCcw, Clock } from 'lucide-react';

interface StoryPresetsProps {
  stories: StoryPreset[];
  activePresetId: string;
  onSelectPreset: (preset: StoryPreset) => void;
  onRestoreDefaults?: () => void;
  disabled?: boolean;
}

export const StoryPresets: React.FC<StoryPresetsProps> = ({
  stories,
  activePresetId,
  onSelectPreset,
  onRestoreDefaults,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-2">
          <History className="w-3.5 h-3.5 text-emerald-400" />
          <span>Recent & Saved Stories (Last 4 Queue)</span>
        </label>

        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-500 hidden sm:inline">
            Auto-updates when you generate voice
          </span>
          {onRestoreDefaults && (
            <button
              type="button"
              disabled={disabled}
              onClick={onRestoreDefaults}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 border border-stone-800 text-[11px] transition-colors disabled:opacity-50"
              title="Restore default 4 sample stories"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore Defaults</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {stories.map((story, idx) => {
          const isSelected = activePresetId === story.id;
          const isLatest = idx === 0;
          const displayText = story.romanText || story.devanagariText;

          return (
            <button
              key={story.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPreset(story)}
              className={`p-4 rounded-xl text-left transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-950/60 border-2 border-emerald-500 shadow-md shadow-emerald-950'
                  : 'bg-stone-900/70 hover:bg-stone-900 border border-stone-800'
              } disabled:opacity-50`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="text-sm font-bold text-stone-100 font-story-display truncate pr-2">
                    {story.title}
                  </div>
                  <div
                    className={`shrink-0 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      isLatest
                        ? 'text-emerald-300 bg-emerald-950 border-emerald-700/80'
                        : 'text-stone-400 bg-stone-950 border-stone-800'
                    }`}
                  >
                    {isLatest ? (
                      <>
                        <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                        <span>#1 Latest</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-2.5 h-2.5" />
                        <span>#{idx + 1} Recent</span>
                      </>
                    )}
                  </div>
                </div>

                {story.hindiTitle && (
                  <div className="text-xs text-emerald-400 font-hindi-accent mb-2 truncate">
                    {story.hindiTitle}
                  </div>
                )}

                <p className="text-xs text-stone-300 italic mb-3 leading-relaxed line-clamp-3">
                  "{displayText}"
                </p>
              </div>

              <div className="text-[11px] text-stone-400 border-t border-stone-800/80 pt-2 flex items-center justify-between gap-2">
                <span className="truncate text-stone-500">
                  {story.englishTranslation || 'Custom Studio Story'}
                </span>
                <span className="shrink-0 text-emerald-400 font-mono text-[10px]">
                  Voice: {story.recommendedVoice}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
