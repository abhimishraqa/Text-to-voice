import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TopBar } from './components/TopBar';
import { AudioWaveform } from './components/AudioWaveform';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { VoiceSelector } from './components/VoiceSelector';
import { StyleSelector } from './components/StyleSelector';
import { StoryPresets } from './components/StoryPresets';
import { TextEditor } from './components/TextEditor';
import { STORY_PRESETS, STYLE_PRESETS } from './data/storyData';
import { GeminiVoiceName, GeneratedAudio, StoryPreset } from './types/tts';
import {
  generateGeminiSpeech,
  generateBrowserSpeech,
  checkServerHealth,
  downloadWavAudio,
} from './services/ttsService';
import { convertHinglishToDevanagariOffline } from './services/transliterationService';
import {
  Sparkles,
  Volume2,
  AlertCircle,
  Radio,
  CheckCircle2,
  Music2,
  Cpu,
  Mic,
  History,
  Download,
  Play,
  Pause,
  Trash2,
  FileAudio,
} from 'lucide-react';

const RECENT_STORIES_STORAGE_KEY = 'text_to_voice_recent_stories_v1';

export default function App() {
  // Load initial 4 stories from localStorage or fall back to STORY_PRESETS
  const [recentStories, setRecentStories] = useState<StoryPreset[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, 4);
        }
      }
    } catch (e) {
      console.warn('Could not read recent stories from localStorage:', e);
    }
    return STORY_PRESETS.slice(0, 4);
  });

  const initialStory = recentStories[0] || STORY_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string>(initialStory.id);
  const [romanText, setRomanText] = useState<string>(initialStory.romanText);
  const [devanagariText, setDevanagariText] = useState<string>(initialStory.devanagariText);
  const [englishTranslation, setEnglishTranslation] = useState<string>(initialStory.englishTranslation);
  const [activeScript, setActiveScript] = useState<'roman' | 'devanagari' | 'both'>('roman');
  const [preferDevanagariForVoice, setPreferDevanagariForVoice] = useState<boolean>(true);

  const [selectedVoice, setSelectedVoice] = useState<GeminiVoiceName>(
    initialStory.recommendedVoice || 'Kore'
  );
  const [selectedStyle, setSelectedStyle] = useState<string>(() => {
    const matched = STYLE_PRESETS.find((s) => s.id === initialStory.recommendedStyleId);
    return matched ? matched.promptInstruction : STYLE_PRESETS[0].promptInstruction;
  });
  const [selectedModel, setSelectedModel] = useState<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'>(
    'gemini-3.8-flash-lite-tts'
  );

  // Audio Playback & Studio History State
  const [currentAudio, setCurrentAudio] = useState<GeneratedAudio | null>(null);
  const [audioHistory, setAudioHistory] = useState<GeneratedAudio[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasServerKey, setHasServerKey] = useState<boolean>(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const browserSpeechCancelRef = useRef<(() => void) | null>(null);

  // Persist recentStories to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORIES_STORAGE_KEY, JSON.stringify(recentStories));
    } catch (e) {
      console.warn('Could not save recent stories to localStorage:', e);
    }
  }, [recentStories]);

  // Check health on load
  useEffect(() => {
    checkServerHealth().then((health) => {
      setHasServerKey(health.hasGeminiKey);
    });
  }, []);

  // Sync audioRef state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [currentAudio]);

  // Push any newly synthesized story to #1 in the 4-slot queue (1st -> 2nd -> 3rd -> 4th -> Out)
  const pushToRecentStoriesQueue = (rText: string, dText: string) => {
    const cleanRoman = rText.trim();
    const cleanDev = dText.trim() || convertHinglishToDevanagariOffline(cleanRoman);
    if (!cleanRoman && !cleanDev) return;

    const matchedStyleObj = STYLE_PRESETS.find(
      (s) => s.promptInstruction === selectedStyle
    );
    const styleId = matchedStyleObj ? matchedStyleObj.id : STYLE_PRESETS[0].id;

    setRecentStories((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          (cleanRoman && item.romanText.trim().toLowerCase() === cleanRoman.toLowerCase()) ||
          (cleanDev && item.devanagariText.trim() === cleanDev)
      );

      let topEntry: StoryPreset;

      if (existingIndex !== -1) {
        const existing = prev[existingIndex];
        topEntry = {
          ...existing,
          romanText: cleanRoman || existing.romanText,
          devanagariText: cleanDev || existing.devanagariText,
          recommendedVoice: selectedVoice,
          recommendedStyleId: styleId,
        };
      } else {
        const baseForTitle = (cleanRoman || cleanDev).replace(
          /\[\s*(?:\d{1,2}:\d{2}(?:\.\d+)?|pause\s*:\s*\d+(?:\.\d+)?s?)\s*\]/gi,
          ''
        ).trim();
        const words = baseForTitle.split(/\s+/).filter(Boolean);
        const shortSnippet = words.slice(0, 5).join(' ') + (words.length > 5 ? '...' : '');

        topEntry = {
          id: `story-${Date.now()}`,
          title: shortSnippet || 'Custom Voice Story',
          hindiTitle: cleanDev.slice(0, 42) + (cleanDev.length > 42 ? '...' : ''),
          romanText: cleanRoman || cleanDev,
          devanagariText: cleanDev || cleanRoman,
          englishTranslation: `Voice: ${selectedVoice} · ${
            matchedStyleObj ? matchedStyleObj.name : 'Custom Tone'
          }`,
          recommendedVoice: selectedVoice,
          recommendedStyleId: styleId,
        };
      }

      setActivePresetId(topEntry.id);

      const remaining = prev.filter((_, idx) => idx !== existingIndex);
      return [topEntry, ...remaining].slice(0, 4);
    });
  };

  // Restore default 4 sample stories
  const handleRestoreDefaultStories = () => {
    const defaults = STORY_PRESETS.slice(0, 4);
    setRecentStories(defaults);
    const first = defaults[0];
    setActivePresetId(first.id);
    setRomanText(first.romanText);
    setDevanagariText(first.devanagariText);
    setEnglishTranslation(first.englishTranslation);
    setSelectedVoice(first.recommendedVoice);
  };

  // Compute playback ratio (0 to 1) for dynamic teleprompter
  const playbackRatio = duration > 0 ? currentTime / duration : 0;

  // Current active story text for teleprompter display
  const activeStoryText = useMemo(() => {
    if (currentAudio?.text) return currentAudio.text;
    return activeScript === 'devanagari' ? devanagariText : romanText;
  }, [currentAudio, activeScript, devanagariText, romanText]);

  const teleprompterClauses = useMemo(() => {
    const raw = activeStoryText.trim();
    if (!raw) return [];
    const parts = raw
      .split(/(?<=[.।?!…\n])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.length > 0 ? parts : [raw];
  }, [activeStoryText]);

  const activeClauseIdx = useMemo(() => {
    if (teleprompterClauses.length <= 1) return 0;
    const totalChars = teleprompterClauses.reduce((sum, c) => sum + c.length, 0) || 1;
    let accumulated = 0;
    for (let i = 0; i < teleprompterClauses.length; i++) {
      accumulated += teleprompterClauses[i].length;
      if (playbackRatio <= accumulated / totalChars) {
        return i;
      }
    }
    return teleprompterClauses.length - 1;
  }, [teleprompterClauses, playbackRatio]);

  // Decide which script text to send to speech synthesizer
  const getTextForSynthesis = () => {
    if (activeScript === 'devanagari') {
      return devanagariText.trim() || convertHinglishToDevanagariOffline(romanText);
    }
    if (preferDevanagariForVoice) {
      const syncedDev = devanagariText.trim() || convertHinglishToDevanagariOffline(romanText);
      return syncedDev || romanText.trim();
    }
    return romanText.trim() || devanagariText.trim();
  };

  // Handle Voice Generation via Gemini API
  const handleGenerateVoice = async () => {
    const textToSynthesize = getTextForSynthesis();

    if (!textToSynthesize) {
      setErrorMessage('Kripya pehle koi kahani ya text likhein.');
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMessage(null);

      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (browserSpeechCancelRef.current) {
        browserSpeechCancelRef.current();
      }

      const generated = await generateGeminiSpeech({
        text: textToSynthesize,
        voiceName: selectedVoice,
        style: selectedStyle,
        model: selectedModel,
      });

      setCurrentAudio(generated);
      setAudioHistory((prev) => [generated, ...prev]);
      setCurrentTime(0);

      // Update the 4-slot Recent Stories Queue (1st -> 2nd -> 3rd -> 4th -> Out)
      pushToRecentStoriesQueue(romanText, devanagariText);

      // Setup audio element and auto-play
      if (!audioRef.current) {
        audioRef.current = new Audio(generated.audioUrl);
      } else {
        audioRef.current.src = generated.audioUrl;
      }

      audioRef.current.playbackRate = playbackRate;
      audioRef.current.volume = volume;

      audioRef.current.play().catch((err) => {
        console.warn('Auto-play blocked by browser, user can click play:', err);
      });
    } catch (err: any) {
      console.error('TTS Generation Error:', err);
      setErrorMessage(
        err.message || 'Could not generate speech with Gemini TTS.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Play an item from Studio Takes History
  const handleSelectHistoryTake = (take: GeneratedAudio) => {
    if (browserSpeechCancelRef.current) {
      browserSpeechCancelRef.current();
    }
    if (currentAudio?.id === take.id && audioRef.current) {
      handlePlayPause();
      return;
    }

    setCurrentAudio(take);
    setCurrentTime(0);

    if (take.audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(take.audioUrl);
      } else {
        audioRef.current.src = take.audioUrl;
      }
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.volume = volume;
      audioRef.current.play().catch(console.error);
    }
  };

  const handleDeleteHistoryTake = (id: string) => {
    setAudioHistory((prev) => prev.filter((item) => item.id !== id));
  };

  // Browser Speech Fallback Handler (Always uses Devanagari if enabled for pure Hindi pronunciation!)
  const handleBrowserFallback = () => {
    try {
      setErrorMessage(null);
      if (audioRef.current) audioRef.current.pause();

      const textToSynthesize = getTextForSynthesis();

      if (!textToSynthesize) {
        setErrorMessage('Kripya pehle koi kahani ya text likhein.');
        return;
      }

      const controller = generateBrowserSpeech(
        textToSynthesize,
        () => {
          setIsPlaying(true);
          setCurrentTime(0);
          setDuration(8);
        },
        () => {
          setIsPlaying(false);
          setCurrentTime(0);
        },
        (err) => {
          console.error(err);
          setIsPlaying(false);
        }
      );

      browserSpeechCancelRef.current = controller.stop;

      // Also push to the 4-slot recent queue when testing via browser voice
      pushToRecentStoriesQueue(romanText, devanagariText);

      setCurrentAudio({
        id: `browser-${Date.now()}`,
        text: textToSynthesize,
        voiceName: selectedVoice,
        style: 'Browser Speech Synthesis (Local)',
        model: 'Web Speech API',
        audioUrl: '',
        mimeType: 'audio/speech',
        createdAt: Date.now(),
        duration: 8,
        engine: 'browser',
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Browser speech synthesis failed.');
    }
  };

  // Transport Handlers
  const handlePlayPause = () => {
    if (currentAudio?.engine === 'browser') {
      if (isPlaying && browserSpeechCancelRef.current) {
        browserSpeechCancelRef.current();
        setIsPlaying(false);
      } else {
        handleBrowserFallback();
      }
      return;
    }

    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
  };

  const handleSeek = (time: number) => {
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleRateChange = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const handleResetAudio = () => {
    handleSeek(0);
  };

  const handleSelectPreset = (preset: StoryPreset) => {
    setActivePresetId(preset.id);
    setRomanText(preset.romanText);
    setDevanagariText(preset.devanagariText);
    setEnglishTranslation(preset.englishTranslation);
    setSelectedVoice(preset.recommendedVoice);
    const matchedStyle = STYLE_PRESETS.find((s) => s.id === preset.recommendedStyleId);
    if (matchedStyle) {
      setSelectedStyle(matchedStyle.promptInstruction);
    }
    if (audioRef.current) {
      audioRef.current.pause();
      setCurrentTime(0);
    }
    setIsPlaying(false);
  };

  const handleResetOriginalText = () => {
    const matchedPreset =
      recentStories.find((p) => p.id === activePresetId) ||
      recentStories[0] ||
      STORY_PRESETS[0];
    setRomanText(matchedPreset.romanText);
    setDevanagariText(matchedPreset.devanagariText);
    setEnglishTranslation(matchedPreset.englishTranslation);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans">
      {/* Top Bar */}
      <TopBar
        onGenerateClick={handleGenerateVoice}
        isGenerating={isGenerating}
        hasAudio={Boolean(currentAudio)}
        isPlaying={isPlaying}
        onPlayClick={handlePlayPause}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Hero Intro */}
        <section id="narration" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span className="text-emerald-400 font-semibold uppercase tracking-wider">
              Gemini 3.8 Flash TTS
            </span>
            <span>·</span>
            <span>Offline & Online Devanagari Sync</span>
            <span>·</span>
            <span>Video Timestamp & Pause Engine</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-100 font-story-display">
            Text-to-Voice Studio · AI Voice & Video Sync
          </h1>
          <p className="text-sm sm:text-base text-stone-300 max-w-3xl leading-relaxed">
            Type in Hinglish on your laptop, convert to Devanagari (Offline or Online) for
            authentic Hindi pronunciation, and insert exact <code className="text-amber-300">[00:05]</code> video timestamps or <code className="text-sky-300">[pause: 2s]</code> gaps.
          </p>
        </section>

        {/* Error / Fallback Banner if encountered */}
        {errorMessage && (
          <div className="rounded-xl border border-amber-800/80 bg-amber-950/40 p-4 text-amber-200 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-100">Speech Generation Notice</p>
                <p className="text-amber-300/80 mt-0.5">{errorMessage}</p>
              </div>
            </div>
            <button
              onClick={handleBrowserFallback}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs whitespace-nowrap shrink-0 transition-colors"
            >
              Play via Browser Voice
            </button>
          </div>
        )}

        {/* Two-Column Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Story Editor, Engine & Cadence Controls (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <TextEditor
              romanText={romanText}
              devanagariText={devanagariText}
              englishTranslation={englishTranslation}
              activeScript={activeScript}
              onScriptChange={setActiveScript}
              onRomanChange={(val) => {
                setEnglishTranslation('');
                setRomanText(val);
              }}
              onDevanagariChange={(val) => {
                setEnglishTranslation('');
                setDevanagariText(val);
              }}
              onResetOriginal={handleResetOriginalText}
              playbackProgress={playbackRatio}
              isPlaying={isPlaying}
              disabled={isGenerating}
            />

            {/* Primary Action Button & Model Selector Row */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-7 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateVoice}
                    disabled={isGenerating}
                    className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-base shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2.5 active:scale-[0.99] disabled:opacity-60"
                  >
                    {isGenerating ? (
                      <>
                        <Radio className="w-5 h-5 animate-spin" />
                        <span>Synthesizing & Syncing ({selectedVoice})...</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-5 h-5 fill-stone-950" />
                        <span>Generate Voice ({selectedVoice})</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Gemini Model Selector */}
                <div className="sm:col-span-5 p-2.5 bg-stone-900/80 rounded-xl border border-stone-800 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 pl-1">
                    <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-medium text-stone-300">Engine:</span>
                  </div>
                  <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-lg border border-stone-800">
                    <button
                      type="button"
                      onClick={() => setSelectedModel('gemini-3.8-flash-lite-tts')}
                      className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                        selectedModel === 'gemini-3.8-flash-lite-tts'
                          ? 'bg-emerald-500 text-stone-950 font-semibold'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      Lite (Fast)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedModel('gemini-3.8-flash-tts')}
                      className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                        selectedModel === 'gemini-3.8-flash-tts'
                          ? 'bg-emerald-500 text-stone-950 font-semibold'
                          : 'text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      Flash (Rich)
                    </button>
                  </div>
                </div>
              </div>

              {/* Pronunciation Script Preference Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-stone-400">
                <label className="flex items-center gap-2 cursor-pointer select-none text-stone-300">
                  <input
                    type="checkbox"
                    checked={preferDevanagariForVoice}
                    onChange={(e) => setPreferDevanagariForVoice(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <span>
                    Always use <strong>Devanagari (हिंदी) script</strong> for Voice Pronunciation (Recommended for Offline & AI Voice)
                  </span>
                </label>

                <button
                  type="button"
                  onClick={handleBrowserFallback}
                  className="text-emerald-400 hover:text-emerald-300 font-medium underline"
                >
                  Play Offline Browser Voice
                </button>
              </div>
            </div>

            {/* Storytelling Cadence & Emotion */}
            <StyleSelector
              selectedStyleInstruction={selectedStyle}
              onChangeStyle={setSelectedStyle}
              disabled={isGenerating}
            />
          </div>

          {/* Right Column: Clean Studio Monitor, Teleprompter, Player & Session History (5 cols) */}
          <div id="studio-deck" className="lg:col-span-5 flex flex-col gap-6">
            {/* Clean Acoustic Studio Deck */}
            <div className="rounded-2xl border border-stone-800 bg-gradient-to-b from-stone-900/90 to-stone-950 p-5 shadow-2xl flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-stone-800/80 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                      isPlaying
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                        : 'bg-stone-900 border-stone-800 text-stone-400'
                    }`}
                  >
                    <Mic className={`w-4 h-4 ${isPlaying ? 'animate-pulse' : ''}`} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-stone-100">
                      Studio Voice Monitor & Teleprompter
                    </h3>
                    <p className="text-[11px] text-stone-400">
                      Voice: <span className="text-emerald-400 font-medium">{selectedVoice}</span> · 24kHz Mono PCM WAV
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider border ${
                    isPlaying
                      ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700/70'
                      : isGenerating
                      ? 'bg-amber-950/90 text-amber-300 border-amber-700/70'
                      : 'bg-stone-900 text-stone-400 border-stone-800'
                  }`}
                >
                  {isPlaying ? '● On Air' : isGenerating ? '● Synthesizing' : 'Standby'}
                </span>
              </div>

              {/* Dynamic Story Teleprompter Box */}
              <div className="rounded-xl bg-stone-950/90 border border-stone-800/90 p-4 min-h-[120px] max-h-[220px] overflow-y-auto flex flex-col justify-center">
                {teleprompterClauses.length > 0 ? (
                  <p className="text-sm sm:text-base leading-relaxed font-story-display text-stone-300">
                    {teleprompterClauses.map((clause, index) => {
                      const isCurrent = isPlaying && index === activeClauseIdx;
                      return (
                        <span
                          key={index}
                          className={`transition-all duration-300 ${
                            isCurrent
                              ? 'text-emerald-300 font-bold bg-emerald-950/70 px-1.5 py-0.5 rounded underline decoration-emerald-400/60'
                              : isPlaying && index < activeClauseIdx
                              ? 'text-stone-500'
                              : 'text-stone-300'
                          }`}
                        >
                          {clause}{' '}
                        </span>
                      );
                    })}
                  </p>
                ) : (
                  <p className="text-xs text-stone-500 italic text-center">
                    Story text will appear here for live narration tracking...
                  </p>
                )}
              </div>

              {/* Acoustic Waveform */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-stone-400 px-1">
                  <span className="flex items-center gap-1.5 font-medium text-stone-300">
                    <Music2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Acoustic Waveform</span>
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">
                    {duration > 0 ? `Total Length: ${duration.toFixed(1)}s` : 'Ready'}
                  </span>
                </div>
                <AudioWaveform isPlaying={isPlaying} />
              </div>
            </div>

            {/* Audio Player Bar (when audio is generated) */}
            {currentAudio && (
              <AudioPlayerBar
                currentAudio={currentAudio}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                playbackRate={playbackRate}
                volume={volume}
                onPlayPause={handlePlayPause}
                onSeek={handleSeek}
                onRateChange={handleRateChange}
                onVolumeChange={handleVolumeChange}
                onReset={handleResetAudio}
              />
            )}

            {/* Generated Takes History (Compare & Download Previous Takes) */}
            <div className="rounded-2xl border border-stone-800 bg-stone-900/70 p-5 shadow-xl flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-200">
                    Session Voice Takes ({audioHistory.length})
                  </h3>
                </div>
                <span className="text-[11px] text-stone-400">
                  Compare & Download WAV
                </span>
              </div>

              {audioHistory.length === 0 ? (
                <div className="py-6 px-4 text-center rounded-xl border border-dashed border-stone-800 text-xs text-stone-500 flex flex-col items-center gap-2">
                  <FileAudio className="w-6 h-6 text-stone-600" />
                  <p>
                    Abhi tak koi audio generate nahi hua hai. Jab aap alag-alag voices generate karenge, toh saare takes yahan save rahenge.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {audioHistory.map((take, idx) => {
                    const isSelected = currentAudio?.id === take.id;
                    const isTakePlaying = isSelected && isPlaying;
                    return (
                      <div
                        key={take.id}
                        className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-stone-950 border-emerald-700/70 shadow-md'
                            : 'bg-stone-950/60 border-stone-800/80 hover:border-stone-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => handleSelectHistoryTake(take)}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isTakePlaying
                                ? 'bg-emerald-500 text-stone-950'
                                : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
                            }`}
                            title={isTakePlaying ? 'Pause' : 'Play this take'}
                          >
                            {isTakePlaying ? (
                              <Pause className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-semibold text-emerald-400">
                                Take #{audioHistory.length - idx} · {take.voiceName}
                              </span>
                              <span className="text-[10px] font-mono text-stone-500">
                                {take.duration ? `${take.duration.toFixed(1)}s` : ''}
                              </span>
                            </div>
                            <p className="text-xs text-stone-400 truncate mt-0.5">
                              "{take.text}"
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {take.audioUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadWavAudio(
                                  take.audioUrl,
                                  `text-to-voice-${take.voiceName.toLowerCase()}-take-${audioHistory.length - idx}.wav`
                                )
                              }
                              className="p-2 rounded-lg bg-stone-800 hover:bg-emerald-500 hover:text-stone-950 text-stone-300 transition-colors"
                              title="Download WAV"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteHistoryTake(take.id)}
                            className="p-2 rounded-lg bg-stone-900 hover:bg-rose-950/80 text-stone-500 hover:text-rose-300 transition-colors"
                            title="Remove from list"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Voice Library Section */}
        <section id="voices" className="pt-6 border-t border-stone-800/80">
          <VoiceSelector
            selectedVoice={selectedVoice}
            onSelectVoice={setSelectedVoice}
            disabled={isGenerating}
          />
        </section>

        {/* Dynamic Recent Stories Queue (Last 4 Stories) */}
        <section id="presets" className="pt-6 border-t border-stone-800/80">
          <StoryPresets
            stories={recentStories}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onRestoreDefaults={handleRestoreDefaultStories}
            disabled={isGenerating}
          />
        </section>

        {/* Technical & Studio Footnote */}
        <section className="pt-6 border-t border-stone-800/80 text-xs text-stone-400 leading-relaxed grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <Mic className="w-3.5 h-3.5 text-emerald-400" />
              <span>Offline + Online Devanagari</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Type effortlessly in Roman Hinglish on your laptop while our built-in
              offline phonetic engine and online smart transliterator convert to
              pure Devanagari for natural Hindi pronunciation.
            </p>
          </div>

          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Sample-Accurate Video Sync</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Insert <code className="text-amber-300">[00:06]</code> timestamps or{' '}
              <code className="text-sky-300">[pause: 2s]</code> tags anywhere. The audio
              engine calculates exact PCM digital silence so your voice-over aligns
              with video cues.
            </p>
          </div>

          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Multi-Take WAV Export</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Every generated voice take stays in your session history so you can
              compare different voices and download 24kHz WAV files anytime.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-800/80 py-6 px-6 text-center text-xs text-stone-500">
        <p>Text-to-Voice Studio · Hindustani Storytelling · Powered by Google Gemini 3.8</p>
      </footer>
    </div>
  );
}
