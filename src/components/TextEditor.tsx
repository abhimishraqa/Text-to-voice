import React, { useState, useMemo, useRef } from 'react';
import {
  Type,
  Languages,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  Wifi,
  WifiOff,
  Clock,
  Timer,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  convertHinglishToDevanagariOffline,
  convertHinglishToDevanagariOnline,
} from '../services/transliterationService';

interface TextEditorProps {
  romanText: string;
  devanagariText: string;
  englishTranslation?: string;
  activeScript: 'roman' | 'devanagari' | 'both';
  onScriptChange: (script: 'roman' | 'devanagari' | 'both') => void;
  onRomanChange: (newRoman: string) => void;
  onDevanagariChange: (newDevanagari: string) => void;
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
  onRomanChange,
  onDevanagariChange,
  onResetOriginal,
  playbackProgress,
  isPlaying,
  disabled = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [conversionMode, setConversionMode] = useState<'offline' | 'online'>('offline');
  const [autoConvertToHindi, setAutoConvertToHindi] = useState<boolean>(true);
  const [isConvertingOnline, setIsConvertingOnline] = useState<boolean>(false);

  // Video Sync Control States
  const [customTimestamp, setCustomTimestamp] = useState<string>('00:05');
  const [customPauseSec, setCustomPauseSec] = useState<string>('2');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const currentActiveText = activeScript === 'devanagari' ? devanagariText : romanText;

  // Dynamically split whichever story is currently typed into clauses/sentences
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

  // Handle Roman text typing + automatic offline Devanagari sync
  const handleRomanInput = (val: string) => {
    onRomanChange(val);
    if (autoConvertToHindi) {
      const offlineHindi = convertHinglishToDevanagariOffline(val);
      onDevanagariChange(offlineHindi);
    }
  };

  // Manual 1-Click Offline Conversion
  const handleTriggerOfflineConvert = () => {
    const converted = convertHinglishToDevanagariOffline(romanText);
    onDevanagariChange(converted);
    if (activeScript === 'roman') {
      onScriptChange('both');
    }
  };

  // Manual 1-Click Online Conversion
  const handleTriggerOnlineConvert = async () => {
    if (!romanText.trim()) return;
    try {
      setIsConvertingOnline(true);
      const converted = await convertHinglishToDevanagariOnline(romanText);
      onDevanagariChange(converted);
      if (activeScript === 'roman') {
        onScriptChange('both');
      }
    } finally {
      setIsConvertingOnline(false);
    }
  };

  // Insert a tag ([00:05] or [pause: 2s]) at the current cursor position in the active editor
  const insertSyncTagAtCursor = (tag: string) => {
    const targetIsDevanagari = activeScript === 'devanagari';
    const baseText = targetIsDevanagari ? devanagariText : romanText;
    const el = textareaRef.current;

    let updatedText = '';
    if (el && typeof el.selectionStart === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const before = baseText.slice(0, start);
      const after = baseText.slice(end);
      const prefixSpace = before.length > 0 && !/\s$/.test(before) ? ' ' : '';
      const suffixSpace = after.length > 0 && !/^\s/.test(after) ? ' ' : ' ';
      updatedText = `${before}${prefixSpace}${tag}${suffixSpace}${after}`;
    } else {
      const prefixSpace = baseText.length > 0 && !/\s$/.test(baseText) ? ' ' : '';
      updatedText = `${baseText}${prefixSpace}${tag} `;
    }

    if (targetIsDevanagari) {
      onDevanagariChange(updatedText);
    } else {
      handleRomanInput(updatedText);
    }

    // Restore focus to textarea
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 20);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentActiveText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    onRomanChange('');
    onDevanagariChange('');
  };

  const wordCount = currentActiveText
    .replace(/\[\s*(?:\d{1,2}:\d{2}(?:\.\d+)?|pause\s*:\s*\d+(?:\.\d+)?s?)\s*\]/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <div className="w-full rounded-2xl border border-stone-800 bg-stone-900/80 p-5 shadow-xl flex flex-col gap-4">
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
              onClick={async () => {
                onScriptChange('devanagari');
                if (conversionMode === 'online' && romanText.trim()) {
                  setIsConvertingOnline(true);
                  const res = await convertHinglishToDevanagariOnline(romanText);
                  onDevanagariChange(res);
                  setIsConvertingOnline(false);
                } else if (autoConvertToHindi && romanText.trim()) {
                  onDevanagariChange(convertHinglishToDevanagariOffline(romanText));
                }
              }}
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
              onClick={() => {
                if (autoConvertToHindi && romanText.trim()) {
                  onDevanagariChange(convertHinglishToDevanagariOffline(romanText));
                }
                onScriptChange('both');
              }}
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

      {/* Hinglish -> Devanagari Conversion Toolbar (Offline + Online) */}
      <div className="p-3 rounded-xl bg-stone-950/90 border border-stone-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Languages className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <span className="font-semibold text-stone-200">Hinglish → देवनागरी Converter:</span>
            <span className="text-stone-400 ml-1.5 hidden sm:inline">
              (Better Hindi pronunciation in offline & AI voice)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Auto-Offline Toggle */}
          <label className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoConvertToHindi}
              onChange={(e) => {
                setAutoConvertToHindi(e.target.checked);
                if (e.target.checked && romanText.trim()) {
                  onDevanagariChange(convertHinglishToDevanagariOffline(romanText));
                }
              }}
              className="accent-emerald-500 rounded"
            />
            <span className="text-[11px]">Live Offline Sync</span>
          </label>

          {/* 1. Offline Convert Button */}
          <button
            type="button"
            disabled={disabled || !romanText.trim()}
            onClick={() => {
              setConversionMode('offline');
              handleTriggerOfflineConvert();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-emerald-300 border border-emerald-800/50 font-medium transition-colors disabled:opacity-50"
            title="Convert Hinglish to Devanagari 100% Offline (No Internet needed)"
          >
            <WifiOff className="w-3.5 h-3.5 text-emerald-400" />
            <span>Offline Convert</span>
          </button>

          {/* 2. Online Smart Convert Button */}
          <button
            type="button"
            disabled={disabled || isConvertingOnline || !romanText.trim()}
            onClick={() => {
              setConversionMode('online');
              handleTriggerOnlineConvert();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-semibold transition-colors disabled:opacity-50"
            title="Convert Hinglish to accurate Devanagari using Online Smart Transliteration"
          >
            {isConvertingOnline ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Converting...</span>
              </>
            ) : (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span>Online Smart Convert</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Video Timestamp & Pause Sync Toolbar */}
      <div className="p-3 rounded-xl bg-stone-950/90 border border-stone-800/90 flex flex-col gap-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-stone-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Video Sync & Timing Controls (Insert at Cursor)</span>
          </span>
          <span className="text-[11px] text-stone-400 font-mono">
            Tags: <code className="text-amber-300">[00:06]</code> or <code className="text-sky-300">[pause: 2s]</code>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-stone-800/60">
          {/* 3. Timestamp Insertion Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-stone-400 mr-1">Timestamp:</span>
            {['00:00', '00:05', '00:10'].map((ts) => (
              <button
                key={ts}
                type="button"
                disabled={disabled}
                onClick={() => insertSyncTagAtCursor(`[${ts}]`)}
                className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900/70 text-amber-300 border border-amber-800/60 font-mono text-[11px] transition-colors"
                title={`Start next dialogue at exact video time ${ts}`}
              >
                +[{ts}]
              </button>
            ))}

            <div className="flex items-center bg-stone-900 rounded border border-stone-700 overflow-hidden ml-1">
              <input
                type="text"
                value={customTimestamp}
                onChange={(e) => setCustomTimestamp(e.target.value)}
                placeholder="00:08"
                className="w-14 px-2 py-1 bg-transparent text-amber-300 font-mono text-[11px] focus:outline-none text-center"
                title="Enter custom video timestamp (MM:SS)"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  const clean = customTimestamp.trim() || '00:05';
                  insertSyncTagAtCursor(`[${clean}]`);
                }}
                className="px-2 py-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-[11px] flex items-center gap-0.5 transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Time</span>
              </button>
            </div>
          </div>

          {/* 4. Pause Insertion Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-stone-400 mr-1 flex items-center gap-1">
              <Timer className="w-3 h-3 text-sky-400" />
              <span>Pause:</span>
            </span>
            {['1s', '2s', '3s'].map((p) => (
              <button
                key={p}
                type="button"
                disabled={disabled}
                onClick={() => insertSyncTagAtCursor(`[pause: ${p}]`)}
                className="px-2 py-1 rounded bg-sky-950/60 hover:bg-sky-900/70 text-sky-300 border border-sky-800/60 font-mono text-[11px] transition-colors"
                title={`Insert ${p} exact silence pause`}
              >
                +{p}
              </button>
            ))}

            <div className="flex items-center bg-stone-900 rounded border border-stone-700 overflow-hidden ml-1">
              <input
                type="number"
                min="0.5"
                max="30"
                step="0.5"
                value={customPauseSec}
                onChange={(e) => setCustomPauseSec(e.target.value)}
                className="w-12 px-1.5 py-1 bg-transparent text-sky-300 font-mono text-[11px] focus:outline-none text-center"
                title="Custom pause in seconds"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  const sec = parseFloat(customPauseSec) || 2;
                  insertSyncTagAtCursor(`[pause: ${sec}s]`);
                }}
                className="px-2 py-1 bg-sky-500 hover:bg-sky-400 text-stone-950 font-semibold text-[11px] flex items-center gap-0.5 transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Pause</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main editable or highlighted presentation */}
      <div className="space-y-4">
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
              ref={textareaRef}
              rows={5}
              disabled={disabled}
              value={romanText}
              onChange={(e) => handleRomanInput(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-serif leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Yahan Hinglish mein kahani likhein... Example: [00:00] Zameen ke andar ek beej tha. [pause: 2s] [00:06] Phir use paani mila."
            />
          </div>
        )}

        {activeScript === 'devanagari' && (
          <div>
            <textarea
              ref={textareaRef}
              rows={5}
              disabled={disabled}
              value={devanagariText}
              onChange={(e) => onDevanagariChange(e.target.value)}
              className="w-full p-4 rounded-xl bg-stone-950/80 border border-stone-800 text-stone-100 text-base md:text-lg font-hindi-accent leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="यहाँ देवनागरी (हिंदी) में कहानी दिखेगी या सीधे यहाँ एडिट करें..."
            />
          </div>
        )}

        {activeScript === 'both' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 bg-stone-950/70 rounded-xl border border-stone-800 flex flex-col gap-2">
              <span className="text-[11px] font-mono text-stone-400 uppercase tracking-wider block">
                Roman Script (Type Hinglish Here)
              </span>
              <textarea
                ref={textareaRef}
                rows={4}
                disabled={disabled}
                value={romanText}
                onChange={(e) => handleRomanInput(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-900/90 border border-stone-800 text-sm md:text-base text-stone-100 leading-relaxed font-serif focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div className="p-3.5 bg-stone-950/70 rounded-xl border border-stone-800 flex flex-col gap-2">
              <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider block">
                देवनागरी (Auto-Synced Hindi Output)
              </span>
              <textarea
                rows={4}
                disabled={disabled}
                value={devanagariText}
                onChange={(e) => onDevanagariChange(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-900/90 border border-stone-800 text-sm md:text-base text-emerald-300 leading-relaxed font-hindi-accent focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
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
