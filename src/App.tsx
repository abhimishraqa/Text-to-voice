import React, { useState, useEffect, useRef } from 'react';
import { TopBar } from './components/TopBar';
import { BotanicalVisualizer } from './components/BotanicalVisualizer';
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
} from './services/ttsService';
import {
  Sparkles,
  Volume2,
  AlertCircle,
  Radio,
  Sprout,
  CheckCircle2,
  Music2,
  Cpu,
} from 'lucide-react';

export default function App() {
  const defaultStory = STORY_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState<string>(defaultStory.id);
  const [romanText, setRomanText] = useState<string>(defaultStory.romanText);
  const [devanagariText, setDevanagariText] = useState<string>(defaultStory.devanagariText);
  const [englishTranslation, setEnglishTranslation] = useState<string>(defaultStory.englishTranslation);
  const [activeScript, setActiveScript] = useState<'roman' | 'devanagari' | 'both'>('roman');

  const [selectedVoice, setSelectedVoice] = useState<GeminiVoiceName>('Kore');
  const [selectedStyle, setSelectedStyle] = useState<string>(STYLE_PRESETS[0].promptInstruction);
  const [selectedModel, setSelectedModel] = useState<'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts'>(
    'gemini-3.8-flash-lite-tts'
  );

  // Audio Playback State
  const [currentAudio, setCurrentAudio] = useState<GeneratedAudio | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(1.0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasServerKey, setHasServerKey] = useState<boolean>(true);

  // Botanical Interactive State
  const [manualProgress, setManualProgress] = useState<number>(0);
  const [waterActive, setWaterActive] = useState<boolean>(false);
  const [sunActive, setSunActive] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const browserSpeechCancelRef = useRef<(() => void) | null>(null);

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

  // Compute playback ratio for botanical visualizer
  const playbackRatio =
    duration > 0 ? currentTime / duration : manualProgress;

  // Handle Voice Generation via Gemini API
  const handleGenerateVoice = async () => {
    try {
      setIsGenerating(true);
      setErrorMessage(null);

      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (browserSpeechCancelRef.current) {
        browserSpeechCancelRef.current();
      }

      // Pick text to send (Roman or Devanagari based on what's active or current text)
      const textToSynthesize =
        activeScript === 'devanagari' ? devanagariText : romanText;

      const generated = await generateGeminiSpeech({
        text: textToSynthesize,
        voiceName: selectedVoice,
        style: selectedStyle,
        model: selectedModel,
      });

      setCurrentAudio(generated);
      setCurrentTime(0);
      setManualProgress(0);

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

  // Browser Speech Fallback Handler
  const handleBrowserFallback = () => {
    try {
      setErrorMessage(null);
      if (audioRef.current) audioRef.current.pause();

      const textToSynthesize =
        activeScript === 'devanagari' ? devanagariText : romanText;

      const controller = generateBrowserSpeech(
        textToSynthesize,
        () => {
          setIsPlaying(true);
          setCurrentTime(0);
          setDuration(8); // estimated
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

      // Mock GeneratedAudio object for browser playback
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

  const handleVisualizerSeek = (ratio: number) => {
    setManualProgress(ratio);
    if (duration > 0 && audioRef.current) {
      const targetTime = ratio * duration;
      handleSeek(targetTime);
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
    setManualProgress(0);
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
    // Pause any playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      setCurrentTime(0);
    }
    setIsPlaying(false);
    setCurrentAudio(null);
  };

  const handleResetOriginalText = () => {
    setRomanText(defaultStory.romanText);
    setDevanagariText(defaultStory.devanagariText);
    setEnglishTranslation(defaultStory.englishTranslation);
    setActivePresetId(defaultStory.id);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans">
      {/* Top Bar Contract (3 Zones) */}
      <TopBar
        onGenerateClick={handleGenerateVoice}
        isGenerating={isGenerating}
        hasAudio={Boolean(currentAudio)}
        isPlaying={isPlaying}
        onPlayClick={handlePlayPause}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Hero Narrative Intro */}
        <section id="narration" className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span className="text-emerald-400 font-semibold uppercase tracking-wider">
              Gemini 3.8 Flash TTS
            </span>
            <span>·</span>
            <span>Hindustani Story Studio</span>
            <span>·</span>
            <span>Roman & Devanagari Scripts</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-100 font-story-display text-wrap-balance">
            Voice Generation for Hindi & Urdu Storytelling
          </h1>
          <p className="text-sm sm:text-base text-stone-300 max-w-3xl leading-relaxed">
            Listen to the requested nature fable rendered in warm, poetic voice
            synthesis, synchronized with an interactive botanical growth
            visualizer from resting seed to blossoming sprout.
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
          {/* Left Column: Botanical Visualizer & Audio Waveform (7 cols) */}
          <div id="visualizer" className="lg:col-span-7 flex flex-col gap-6">
            <BotanicalVisualizer
              progress={playbackRatio}
              isPlaying={isPlaying}
              onSeek={handleVisualizerSeek}
              onTriggerWater={() => {
                setWaterActive(true);
                setTimeout(() => setWaterActive(false), 2400);
              }}
              onTriggerSun={() => {
                setSunActive(true);
                setTimeout(() => setSunActive(false), 2400);
              }}
              waterActive={waterActive}
              sunActive={sunActive}
            />

            {/* Audio Waveform */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-stone-400 px-1">
                <span className="flex items-center gap-1.5 font-medium text-stone-300">
                  <Music2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Acoustic Waveform Analysis</span>
                </span>
                <span className="font-mono text-stone-400">
                  {isPlaying ? 'Audio Transmitting' : 'Ready'}
                </span>
              </div>
              <AudioWaveform isPlaying={isPlaying} />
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
          </div>

          {/* Right Column: Text Editor, Voice Selector, Cadence & Generation CTA (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Story Text Box with Script Switcher */}
            <TextEditor
              romanText={romanText}
              devanagariText={devanagariText}
              englishTranslation={englishTranslation}
              activeScript={activeScript}
              onScriptChange={setActiveScript}
              onTextChange={(val) => {
                if (activeScript === 'devanagari') {
                  setDevanagariText(val);
                } else {
                  setRomanText(val);
                }
              }}
              onResetOriginal={handleResetOriginalText}
              playbackProgress={playbackRatio}
              isPlaying={isPlaying}
              disabled={isGenerating}
            />

            {/* Primary Action Button */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleGenerateVoice}
                disabled={isGenerating}
                className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-base shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2.5 active:scale-[0.99] disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Radio className="w-5 h-5 animate-spin" />
                    <span>Synthesizing Voice ({selectedVoice})...</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5 fill-stone-950" />
                    <span>Generate Voice with Gemini 3.8</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] text-stone-500 px-1">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>24kHz Studio Audio (.wav)</span>
                </span>
                <button
                  type="button"
                  onClick={handleBrowserFallback}
                  className="text-stone-400 hover:text-stone-200 underline"
                >
                  Or test with Browser Voice
                </button>
              </div>
            </div>

            {/* Gemini Model Selector */}
            <div className="p-3.5 bg-stone-900/60 rounded-xl border border-stone-800 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span className="font-medium text-stone-300">Gemini TTS Engine:</span>
              </div>
              <div className="flex items-center gap-1 bg-stone-950 p-1 rounded-lg border border-stone-800">
                <button
                  type="button"
                  onClick={() => setSelectedModel('gemini-3.8-flash-lite-tts')}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    selectedModel === 'gemini-3.8-flash-lite-tts'
                      ? 'bg-emerald-500 text-stone-950 font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Flash Lite (Fast)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedModel('gemini-3.8-flash-tts')}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    selectedModel === 'gemini-3.8-flash-tts'
                      ? 'bg-emerald-500 text-stone-950 font-semibold'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  Flash (Nuanced)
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
        </div>

        {/* Voice Library Section */}
        <section id="voices" className="pt-6 border-t border-stone-800/80">
          <VoiceSelector
            selectedVoice={selectedVoice}
            onSelectVoice={setSelectedVoice}
            disabled={isGenerating}
          />
        </section>

        {/* Story Presets Section */}
        <section id="presets" className="pt-6 border-t border-stone-800/80">
          <StoryPresets
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            disabled={isGenerating}
          />
        </section>

        {/* Technical & Storytelling Footnote */}
        <section className="pt-6 border-t border-stone-800/80 text-xs text-stone-400 leading-relaxed grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <Sprout className="w-3.5 h-3.5 text-emerald-400" />
              <span>The Botanical Fable</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              The fable of the quiet seed illustrates resilience: resting
              silently in the earth until water and sunlight spark transformation
              into a living sprout.
            </p>
          </div>

          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Gemini 3.8 Speech Design</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Uses server-side <code className="text-stone-300">speechMetadata.style</code> prompting
              to articulate nuanced pauses and affectionate Hindustani cadence.
            </p>
          </div>

          <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-800/60">
            <h4 className="font-semibold text-stone-200 mb-1 flex items-center gap-1.5 font-story-display">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Standard WAV Export</span>
            </h4>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Outputs 24kHz mono 16-bit uncompressed WAV files with standard RIFF
              headers, ready to play in any player or download locally.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-800/80 py-6 px-6 text-center text-xs text-stone-500">
        <p>Aawaz-e-Kahaani · Hindustani Storytelling Voice Studio · Powered by Google Gemini 3.8</p>
      </footer>
    </div>
  );
}
