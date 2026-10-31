import React, { useState } from 'react';
import { STYLE_PRESETS } from '../data/storyData';
import { Sparkles, Sliders } from 'lucide-react';

interface StyleSelectorProps {
  selectedStyleInstruction: string;
  onChangeStyle: (instruction: string) => void;
  disabled?: boolean;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyleInstruction,
  onChangeStyle,
  disabled = false,
}) => {
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Storytelling Cadence & Emotion</span>
        </label>

        <button
          type="button"
          onClick={() => setShowCustom(!showCustom)}
          className="text-xs text-stone-400 hover:text-stone-200 flex items-center gap-1 transition-colors"
        >
          <Sliders className="w-3 h-3" />
          <span>{showCustom ? 'Show Presets' : 'Custom Prompting'}</span>
        </button>
      </div>

      {!showCustom ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {STYLE_PRESETS.map((preset) => {
            const isSelected = selectedStyleInstruction === preset.promptInstruction;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={disabled}
                onClick={() => onChangeStyle(preset.promptInstruction)}
                className={`p-3 rounded-xl text-left transition-all ${
                  isSelected
                    ? 'bg-amber-950/60 border border-amber-600/80 shadow-md shadow-amber-900/20 text-stone-100'
                    : 'bg-stone-900/70 hover:bg-stone-850 border border-stone-800 text-stone-300'
                } disabled:opacity-50`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-stone-100 font-story-display">
                    {preset.name}
                  </span>
                </div>
                <div className="text-[11px] text-amber-300/80 mb-1 font-hindi-accent">
                  {preset.hindiName}
                </div>
                <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="p-3 bg-stone-900/80 rounded-xl border border-stone-800">
          <label className="block text-xs text-stone-400 mb-1.5 font-medium">
            Custom Speech Instruction (for Gemini 3.8 speechMetadata.style):
          </label>
          <input
            type="text"
            disabled={disabled}
            value={selectedStyleInstruction}
            onChange={(e) => onChangeStyle(e.target.value)}
            placeholder="e.g. Whispering bedtime fable, warm grandfatherly timbre with slow pacing"
            className="w-full px-3 py-2 text-xs bg-stone-950 border border-stone-700 rounded-lg text-stone-100 focus:outline-none focus:ring-1 focus:ring-emerald-400"
          />
        </div>
      )}
    </div>
  );
};
