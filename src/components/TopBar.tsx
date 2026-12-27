import React from 'react';
import { Volume2, Sparkles, Loader2 } from 'lucide-react';

interface TopBarProps {
  onGenerateClick: () => void;
  isGenerating: boolean;
  hasAudio: boolean;
  isPlaying: boolean;
  onPlayClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onGenerateClick,
  isGenerating,
  hasAudio,
  isPlaying,
  onPlayClick,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-stone-800 bg-stone-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          className="text-xl font-bold tracking-tight text-stone-100 whitespace-nowrap shrink-0 font-story-display flex items-center gap-2.5 group"
        >
          <span className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-700/60 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-900 transition-colors">
            <Volume2 className="w-4 h-4" />
          </span>
          <span>Text-to-Voice Studio</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-400">
          <a
            href="#narration"
            className="hover:text-stone-100 transition-colors whitespace-nowrap shrink-0"
          >
            Story Editor
          </a>
          <a
            href="#studio-deck"
            className="hover:text-stone-100 transition-colors whitespace-nowrap shrink-0"
          >
            Studio Monitor & History
          </a>
          <a
            href="#voices"
            className="hover:text-stone-100 transition-colors whitespace-nowrap shrink-0"
          >
            Gemini Voices
          </a>
          <a
            href="#presets"
            className="hover:text-stone-100 transition-colors whitespace-nowrap shrink-0"
          >
            Recent Stories
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {hasAudio ? (
            <button
              onClick={onPlayClick}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-all shadow-md shadow-emerald-500/20 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isPlaying ? 'Pause Voice' : 'Play Voice'}</span>
            </button>
          ) : (
            <button
              onClick={onGenerateClick}
              disabled={isGenerating}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 disabled:opacity-60 transition-all shadow-md shadow-emerald-500/20 whitespace-nowrap shrink-0"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate Voice</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
