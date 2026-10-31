import React from 'react';
import { GeminiVoiceName } from '../types/tts';
import { GEMINI_VOICES } from '../data/storyData';
import { Mic, Check } from 'lucide-react';

interface VoiceSelectorProps {
  selectedVoice: GeminiVoiceName;
  onSelectVoice: (voice: GeminiVoiceName) => void;
  disabled?: boolean;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  selectedVoice,
  onSelectVoice,
  disabled = false,
}) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-2">
          <Mic className="w-3.5 h-3.5 text-emerald-400" />
          <span>Select Voice Persona</span>
        </label>
        <span className="text-xs text-stone-500">Gemini 3.8 Prebuilt Voices</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {GEMINI_VOICES.map((v) => {
          const isSelected = selectedVoice === v.id;
          return (
            <button
              key={v.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectVoice(v.id)}
              className={`relative flex flex-col items-start p-3.5 rounded-xl text-left transition-all ${
                isSelected
                  ? 'bg-emerald-950/70 border-2 border-emerald-500 shadow-lg shadow-emerald-500/10'
                  : 'bg-stone-900/80 hover:bg-stone-850 border border-stone-800 hover:border-stone-700'
              } disabled:opacity-50`}
            >
              <div className="flex items-center justify-between w-full mb-1.5">
                <span className="text-sm font-bold text-stone-100 flex items-center gap-1.5 font-story-display">
                  {v.name}
                </span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-stone-950 flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <span className="text-xs font-medium text-emerald-400/90 mb-1">
                {v.tone}
              </span>

              <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed">
                {v.description}
              </p>

              <div className="mt-2.5 pt-2 border-t border-stone-800/80 w-full flex items-center justify-between text-[10px] text-stone-500">
                <span>{v.gender}</span>
                <span className="text-stone-400">{v.tag}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
