import React from 'react';
import { STORY_PRESETS } from '../data/storyData';
import { StoryPreset } from '../types/tts';
import { BookOpen, Sparkles } from 'lucide-react';

interface StoryPresetsProps {
  activePresetId: string;
  onSelectPreset: (preset: StoryPreset) => void;
  disabled?: boolean;
}

export const StoryPresets: React.FC<StoryPresetsProps> = ({
  activePresetId,
  onSelectPreset,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-2">
          <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span>Curated Hindi / Urdu Fables</span>
        </label>
        <span className="text-xs text-stone-500">1-Click Script Switcher</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {STORY_PRESETS.map((story) => {
          const isSelected = activePresetId === story.id;
          const isUserPromptStory = story.id === 'the_seed_and_sprout';

          return (
            <button
              key={story.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPreset(story)}
              className={`p-4 rounded-xl text-left transition-all relative ${
                isSelected
                  ? 'bg-emerald-950/60 border-2 border-emerald-500 shadow-md shadow-emerald-950'
                  : 'bg-stone-900/70 hover:bg-stone-850 border border-stone-800'
              } disabled:opacity-50`}
            >
              {isUserPromptStory && (
                <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                  <Sparkles className="w-3 h-3" />
                  <span>Original Request</span>
                </div>
              )}

              <div className="text-sm font-bold text-stone-100 font-story-display">
                {story.title}
              </div>
              <div className="text-xs text-emerald-400 font-hindi-accent mb-2">
                {story.hindiTitle}
              </div>

              <p className="text-xs text-stone-300 italic mb-2 leading-relaxed">
                "{story.romanText}"
              </p>

              <div className="text-[11px] text-stone-400 border-t border-stone-800/80 pt-2 flex items-center justify-between">
                <span className="truncate pr-2">{story.englishTranslation}</span>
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
