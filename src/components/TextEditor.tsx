import React, { useState } from 'react';
import { Type, Languages, RotateCcw, Copy, Check } from 'lucide-react';

interface TextEditorProps {
  romanText: string;
  devanagariText: string;
  englishTranslation: string;
  activeScript: 'roman' | 'devanagari' | 'both';
  onScriptChange: (script: 'roman' | 'devanagari' | 'both') => void;
  onTextChange: (newText: string) => void;
  onResetOriginal: () => void;
  playbackProgress: number; // 0 to 1
  isPlaying: boolean;
  disabled?: boolean;
}

export const TextEditor: React.FC<TextEditorProps> = ({
  romanText,
  devanagariText,
  englishTranslation,
  activeScript,
  onScriptChange,
  onTextChange,
  onResetOriginal,
  playbackProgress,
  isPlaying,
  disabled = false,
}) => {
  const [copied, setCopied] = useState(false);

  // Divide the user's text into clauses for active karaoke-style narration highlighting
  // Clause 1: Zameen ke andar ek chhota sa beej chupchaap pada tha.
  // Clause 2: Phir use paani aur dhoop mili…
  // Clause 3: aur dheere-dheere, woh ek nanhe paudhe mein badal gaya.
  const activeClauseIndex = playbackProgress < 0.35 ? 0 : playbackProgress < 0.68 ? 1 : 2;

  const handleCopy = () => {
    const textToCopy = activeScript === 'devanagari' ? devanagariText : romanText;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = romanText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="w-full rounded-2xl border border-stone-800 bg-stone-900/80 p-5 shadow-xl">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-800/80">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Story Text & Script View
          </span>
          <span className="text-stone-500">·</span>
          <span className="text-xs font-mono text-stone-400">{wordCount} words</span>
        </div>

        {/* Script Selector Tabs & Action buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-lg border border-stone-800 text-xs">
            <button
              type="button"
              onClick={() => onScriptChange('roman')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                activeScript === 'roman'
                  ? 'bg-stone-800 text-stone-100 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              Roman (Hinglish)
            </button>
            <button
              type="button"
              onClick={() => onScriptChange('devanagari')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                activeScript === 'devanagari'
                  ? 'bg-stone-800 text-stone-100 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              देवनागरी (Hindi)
            </button>
            <button
              type="button"
              onClick={() => onScriptChange('both')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                activeScript === 'both'
                  ? 'bg-stone-800 text-stone-100 shadow-sm'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              Both
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
            title="Copy current story text"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onResetOriginal}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs transition-colors"
            title="Reset to original requested text"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Main editable or highlighted presentation */}
      <div className="mt-4 space-y-4">
        {/* Karaoke / Live highlighted reading strip when playing */}
        {isPlaying && (
          <div className="p-3.5 rounded-xl bg-stone-950/90 border border-emerald-900/50 shadow-inner">
            <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Narration Follower</span>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-stone-200 font-story-display">
              <span
                className={`transition-colors duration-300 ${
                  activeClauseIndex === 0 ? 'text-amber-300 font-bold underline decoration-amber-400/60' : 'text-stone-500'
                }`}
              >
                {activeScript === 'devanagari' ? 'ज़मीन के अंदर एक छोटा सा बीज चुपचाप पड़ा था। ' : 'Zameen ke andar ek chhota sa beej chupchaap pada tha. '}
              </span>
              <span
                className={`transition-colors duration-300 ${
                  activeClauseIndex === 1 ? 'text-sky-300 font-bold underline decoration-sky-400/60' : 'text-stone-500'
                }`}
              >
                {activeScript === 'devanagari' ? 'फिर उसे पानी और धूप मिली… ' : 'Phir use paani aur dhoop mili… '}
              </span>
              <span
                className={`transition-colors duration-300 ${
                  activeClauseIndex === 2 ? 'text-emerald-300 font-bold underline decoration-emerald-400/60' : 'text-stone-500'
                }`}
              >
                {activeScript === 'devanagari' ? 'और धीरे-धीरे, वह एक नन्हे पौधे में बदल गया।' : 'aur dheere-dheere, woh ek nanhe paudhe mein badal gaya.'}
              </span>
            </p>
          </div>
        )}

        {/* Text Input / Display based on active script */}
        {activeScript === 'roman' && (
          <div>
            <textarea
              rows={3}
              disabled={disabled}
              value={romanText}
              onChange={(e) => onTextChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-serif leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Enter Hindi/Urdu storytelling text in Roman script..."
            />
          </div>
        )}

        {activeScript === 'devanagari' && (
          <div>
            <textarea
              rows={3}
              disabled={disabled}
              value={devanagariText}
              onChange={(e) => onTextChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-hindi-accent leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="यहाँ देवनागरी में कहानी लिखें..."
            />
          </div>
        )}

        {activeScript === 'both' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 bg-stone-950/70 rounded-xl border border-stone-800">
              <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider block mb-1">
                Roman Script (Hinglish)
              </span>
              <p className="text-sm md:text-base text-stone-200 leading-relaxed font-serif">
                "{romanText}"
              </p>
            </div>
            <div className="p-3.5 bg-stone-950/70 rounded-xl border border-stone-800">
              <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider block mb-1">
                देवनागरी (Devanagari)
              </span>
              <p className="text-sm md:text-base text-emerald-300/90 leading-relaxed font-hindi-accent">
                "{devanagariText}"
              </p>
            </div>
          </div>
        )}

        {/* English Translation Callout */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-950/50 border border-stone-800/80 text-xs text-stone-400">
          <Languages className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-stone-300">English Translation: </span>
            <span className="italic text-stone-400">"{englishTranslation}"</span>
          </div>
        </div>
      </div>
    </div>
  );
};
