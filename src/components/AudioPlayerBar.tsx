import React from 'react';
import { Play, Pause, RotateCcw, Download, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { GeneratedAudio } from '../types/tts';
import { downloadWavAudio } from '../services/ttsService';

interface AudioPlayerBarProps {
  currentAudio: GeneratedAudio | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onRateChange: (rate: number) => void;
  onVolumeChange: (vol: number) => void;
  onReset: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentAudio,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  volume,
  onPlayPause,
  onSeek,
  onRateChange,
  onVolumeChange,
  onReset,
}) => {
  if (!currentAudio) return null;

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const handleDownload = () => {
    if (currentAudio.audioUrl) {
      downloadWavAudio(
        currentAudio.audioUrl,
        `text-to-voice-seed-story-${currentAudio.voiceName.toLowerCase()}.wav`
      );
    }
  };

  return (
    <div className="w-full rounded-2xl border border-stone-800 bg-stone-900/90 p-5 shadow-2xl backdrop-blur-xl">
      <div className="flex flex-col gap-4">
        {/* Top Info Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Voice: {currentAudio.voiceName}</span>
            </span>
            <span className="text-stone-400">·</span>
            <span className="text-stone-300">
              {currentAudio.engine === 'gemini' ? 'Gemini 3.8 Flash TTS (24kHz WAV)' : 'Browser Speech Synthesis'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed Selector */}
            <div className="flex items-center gap-1 bg-stone-950 rounded-lg p-0.5 border border-stone-800 text-stone-400">
              {[0.75, 1, 1.25].map((rate) => (
                <button
                  key={rate}
                  onClick={() => onRateChange(rate)}
                  className={`px-2 py-0.5 text-[11px] rounded font-mono transition-colors ${
                    playbackRate === rate
                      ? 'bg-emerald-500 text-stone-950 font-bold'
                      : 'hover:text-stone-200'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Download WAV button */}
            {currentAudio.audioUrl && (
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-colors"
                title="Download standard 24kHz WAV audio file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save WAV</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrubber Range */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono tabular-nums text-stone-400 w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min="0"
              max={duration || 10}
              step="0.05"
              value={currentTime}
              onChange={(e) => onSeek(parseFloat(e.target.value))}
              className="w-full h-2 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              aria-label="Audio timeline"
            />
          </div>
          <span className="text-xs font-mono tabular-nums text-stone-400 w-10">
            {formatTime(duration)}
          </span>
        </div>

        {/* Main Transport Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onReset}
              className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
              title="Rewind to start"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onPlayPause}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-semibold shadow-lg shadow-emerald-500/25 transition-all active:scale-95"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-stone-950" />
                  <span className="text-sm">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-stone-950" />
                  <span className="text-sm">Play Story</span>
                </>
              )}
            </button>
          </div>

          {/* Volume slider */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onVolumeChange(volume === 0 ? 1 : 0)}
              className="text-stone-400 hover:text-stone-200 transition-colors"
              title={volume === 0 ? 'Unmute' : 'Mute'}
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-20 h-1.5 bg-stone-800 rounded-lg appearance-none cursor-pointer accent-stone-300"
              aria-label="Volume control"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
