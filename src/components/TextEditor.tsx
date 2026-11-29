import React, { useState, useMemo } from 'react';
import { Type, Languages, RotateCcw, Copy, Check, Trash2 } from 'lucide-react';

interface TextEditorProps {
  romanText: string;
  devanagariText: string;
  englishTranslation?: string;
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

  const currentActiveText = activeScript === 'devanagari' ? devanagariText : romanText;

  // Dynamically split whichever story is currently typed into clauses/sentences
  // based on character length so karaoke highlighting works on ANY story!
  const clauses = useMemo(() => {
    const raw = currentActiveText.trim();
    if (!raw) return [];
    const parts = raw
      .split(/(?<=[.।?!…\n])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : [raw];
  }, [currentActiveText]);

  const activeClauseIndex = useMemo(() => {
    if (clauses.length <= 1) return 0;
    const totalChars = clauses.reduce((sum, c) => sum + c.length, 0) || 1;
    let accumulated = 0;
    for (let i = 0; i < clauses.length; i++) {
      accumulated += clauses[i].length;
      if (playbackProgress <= accumulated / totalChars) {
        return i;
      }
    }
    return clauses.length - 1;
  }, [clauses, playbackProgress]);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentActiveText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    onTextChange('');
  };

  const wordCount = currentActiveText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="w-full rounded-2xl border border-stone-800 bg-stone-900/80 p-5 shadow-xl">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-800/80">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Story Script Editor
          </span>
          <span className="text-stone-500">·</span>
          <span className="text-xs font-mono text-stone-400">{wordCount} words</span>
        </div>

        {/* Script Selector Tabs & Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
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
            onClick={handleClear}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-rose-950/80 hover:text-rose-300 text-stone-300 text-xs transition-colors"
            title="Clear text to write a new story"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <button
            type="button"
            onClick={onResetOriginal}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs transition-colors"
            title="Reset to preset text"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Main editable or highlighted presentation */}
      <div className="mt-4 space-y-4">
        {/* Dynamic Karaoke / Live highlighted reading strip when playing */}
        {isPlaying && clauses.length > 0 && (
          <div className="p-3.5 rounded-xl bg-stone-950/90 border border-emerald-900/50 shadow-inner">
            <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Teleprompter (Dynamic Highlighting)</span>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-stone-200 font-story-display">
              {clauses.map((clause, idx) => (
                <span
                  key={idx}
                  className={`transition-colors duration-300 ${
                    idx === activeClauseIndex
                      ? 'text-emerald-300 font-bold underline decoration-emerald-400/60 bg-emerald-950/50 px-1 rounded'
                      : idx < activeClauseIndex
                      ? 'text-stone-400'
                      : 'text-stone-500'
                  }`}
                >
                  {clause}{' '}
                </span>
              ))}
            </p>
          </div>
        )}

        {/* Text Input / Display based on active script */}
        {activeScript === 'roman' && (
          <div>
            <textarea
              rows={5}
              disabled={disabled}
              value={romanText}
              onChange={(e) => onTextChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-serif leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Yahan apni nayi Hindi/Urdu kahani Hinglish (Roman script) mein likhein ya paste karein..."
            />
          </div>
        )}

        {activeScript === 'devanagari' && (
          <div>
            <textarea
              rows={5}
              disabled={disabled}
              value={devanagariText}
              onChange={(e) => onTextChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-hindi-accent leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="यहाँ अपनी नई कहानी देवनागरी (हिंदी) में लिखें या पेस्ट करें..."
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

        {/* English Translation Callout (only shown if available for presets) */}
        {englishTranslation && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-950/50 border border-stone-800/80 text-xs text-stone-400">
            <Languages className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-stone-300">Preset Meaning: </span>
              <span className="italic text-stone-400">"{englishTranslation}"</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
