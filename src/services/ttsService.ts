import { GeminiVoiceName, GeneratedAudio } from '../types/tts';

export interface TTSRequestParams {
  text: string;
  voiceName: GeminiVoiceName;
  style: string;
  model?: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';
}

export interface TimelineToken {
  type: 'speech' | 'pause' | 'timestamp';
  text?: string;
  seconds?: number;
  rawTag?: string;
}

/**
 * Parses story text containing optional [00:06] timestamps and [pause: 2.5s] tags
 * into an ordered sequence of speech and timing instructions.
 */
export function parseVideoSyncScript(input: string): {
  hasSyncTags: boolean;
  tokens: TimelineToken[];
} {
  const tagRegex = /(\[\s*(?:(\d{1,2}:\d{2}(?:\.\d+)?)|pause\s*:\s*(\d+(?:\.\d+)?)s?)\s*\])/gi;
  const tokens: TimelineToken[] = [];
  let hasSyncTags = false;
  let lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(input)) !== null) {
    hasSyncTags = true;
    const precedingText = input.slice(lastIndex, match.index).trim();
    if (precedingText) {
      tokens.push({ type: 'speech', text: precedingText });
    }

    const rawTag = match[1];
    const timestampStr = match[2];
    const pauseSecStr = match[3];

    if (timestampStr) {
      const parts = timestampStr.split(':');
      const mins = parseFloat(parts[0]) || 0;
      const secs = parseFloat(parts[1]) || 0;
      tokens.push({
        type: 'timestamp',
        seconds: mins * 60 + secs,
        rawTag,
      });
    } else if (pauseSecStr) {
      tokens.push({
        type: 'pause',
        seconds: Math.max(0, parseFloat(pauseSecStr) || 0),
        rawTag,
      });
    }

    lastIndex = tagRegex.lastIndex;
  }

  const remainingText = input.slice(lastIndex).trim();
  if (remainingText) {
    tokens.push({ type: 'speech', text: remainingText });
  }

  return { hasSyncTags, tokens };
}

export async function checkServerHealth(): Promise<{ status: string; hasGeminiKey: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch {
    return { status: 'error', hasGeminiKey: false };
  }
}

async function fetchSingleSegmentAudio(
  text: string,
  voiceName: GeminiVoiceName,
  style: string,
  model: string
): Promise<{ blob: Blob; mimeType: string }> {
  const response = await fetch('/api/tts/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      voiceName,
      style,
      model,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.success || !data.audioBase64) {
    const msg = data.error || 'Server could not synthesize audio';
    throw new Error(msg);
  }

  const byteCharacters = atob(data.audioBase64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const mimeType = data.mimeType || 'audio/wav';
  const blob = new Blob([byteArray], { type: mimeType });

  return { blob, mimeType };
}

/**
 * Decodes a WAV/audio Blob into Web Audio API AudioBuffer for sample-accurate stitching.
 */
async function decodeAudioBlob(
  audioCtx: AudioContext,
  blob: Blob
): Promise<AudioBuffer> {
  const arrayBuffer = await blob.arrayBuffer();
  return await audioCtx.decodeAudioData(arrayBuffer);
}

/**
 * Encodes a Float32Array of mono PCM samples into a standard 16-bit RIFF WAV Blob.
 */
function encodeMonoWavFromFloat32(samples: Float32Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // BitsPerSample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Generates Gemini Speech.
 * - If no [00:05] or [pause: 2s] tags exist, makes a single fast request.
 * - If video sync tags exist, synthesizes each speech segment and stitches them with
 *   sample-accurate digital silence so timestamps and pauses match the video to the millisecond!
 */
export async function generateGeminiSpeech(params: TTSRequestParams): Promise<GeneratedAudio> {
  const { text, voiceName, style, model = 'gemini-3.8-flash-lite-tts' } = params;
  const { hasSyncTags, tokens } = parseVideoSyncScript(text);

  // Fast path: no timestamps or pause tags
  if (!hasSyncTags) {
    const { blob, mimeType } = await fetchSingleSegmentAudio(
      text,
      voiceName,
      style,
      model
    );
    const audioUrl = URL.createObjectURL(blob);
    const duration = await getAudioBlobDuration(audioUrl);

    return {
      id: `gemini-${Date.now()}`,
      text,
      voiceName,
      style,
      model,
      audioUrl,
      blob,
      mimeType,
      createdAt: Date.now(),
      duration,
      engine: 'gemini',
    };
  }

  // Video Sync Path: synthesize speech segments & stitch with exact digital silence
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  const audioCtx = new AudioCtx({ sampleRate: 24000 });
  const sampleRate = audioCtx.sampleRate || 24000;

  try {
    const chunks: Float32Array[] = [];
    let currentSamplesCount = 0;

    for (const token of tokens) {
      if (token.type === 'pause' && token.seconds && token.seconds > 0) {
        const silenceSamples = Math.round(token.seconds * sampleRate);
        chunks.push(new Float32Array(silenceSamples));
        currentSamplesCount += silenceSamples;
      } else if (token.type === 'timestamp' && typeof token.seconds === 'number') {
        const targetSamples = Math.round(token.seconds * sampleRate);
        if (targetSamples > currentSamplesCount) {
          const neededSilence = targetSamples - currentSamplesCount;
          chunks.push(new Float32Array(neededSilence));
          currentSamplesCount += neededSilence;
        }
      } else if (token.type === 'speech' && token.text) {
        const { blob } = await fetchSingleSegmentAudio(
          token.text,
          voiceName,
          style,
          model
        );
        const decodedBuffer = await decodeAudioBlob(audioCtx, blob);
        const channelData = decodedBuffer.getChannelData(0);
        const copy = new Float32Array(channelData.length);
        copy.set(channelData);
        chunks.push(copy);
        currentSamplesCount += copy.length;
      }
    }

    // Merge all PCM chunks into a single Float32Array
    const mergedSamples = new Float32Array(currentSamplesCount);
    let writeOffset = 0;
    for (const chunk of chunks) {
      mergedSamples.set(chunk, writeOffset);
      writeOffset += chunk.length;
    }

    const finalWavBlob = encodeMonoWavFromFloat32(mergedSamples, sampleRate);
    const audioUrl = URL.createObjectURL(finalWavBlob);
    const duration = currentSamplesCount / sampleRate;

    return {
      id: `gemini-sync-${Date.now()}`,
      text,
      voiceName,
      style,
      model,
      audioUrl,
      blob: finalWavBlob,
      mimeType: 'audio/wav',
      createdAt: Date.now(),
      duration,
      engine: 'gemini',
    };
  } finally {
    audioCtx.close().catch(() => {});
  }
}

/**
 * Offline Browser Speech Synthesis with full support for [00:05] timestamps and [pause: 2s] tags!
 */
export function generateBrowserSpeech(
  text: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: any) => void
): { stop: () => void } {
  if (!('speechSynthesis' in window)) {
    throw new Error('Web Speech API is not supported in this browser.');
  }

  window.speechSynthesis.cancel();

  const { hasSyncTags, tokens } = parseVideoSyncScript(text);
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang.startsWith('hi') || v.lang.startsWith('ur')) ||
    voices.find((v) => v.lang.includes('IN')) ||
    voices[0];

  let cancelled = false;
  const activeTimers: number[] = [];

  const cleanup = () => {
    cancelled = true;
    activeTimers.forEach((id) => window.clearTimeout(id));
    window.speechSynthesis.cancel();
  };

  if (!hasSyncTags) {
    const utterance = new SpeechSynthesisUtterance(text);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang;
    }
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    if (onStart) utterance.onstart = onStart;
    if (onEnd) utterance.onend = onEnd;
    if (onError) utterance.onerror = onError;

    window.speechSynthesis.speak(utterance);
    return { stop: cleanup };
  }

  // Sequential execution with exact pause & timestamp waits for Browser Voice
  const startTimeMs = performance.now();
  if (onStart) onStart();

  const runTokensSequentially = async () => {
    try {
      for (const token of tokens) {
        if (cancelled) return;

        if (token.type === 'pause' && token.seconds && token.seconds > 0) {
          await new Promise<void>((resolve) => {
            const tId = window.setTimeout(resolve, token.seconds! * 1000);
            activeTimers.push(tId);
          });
        } else if (token.type === 'timestamp' && typeof token.seconds === 'number') {
          const elapsedSec = (performance.now() - startTimeMs) / 1000;
          const waitSec = token.seconds - elapsedSec;
          if (waitSec > 0) {
            await new Promise<void>((resolve) => {
              const tId = window.setTimeout(resolve, waitSec * 1000);
              activeTimers.push(tId);
            });
          }
        } else if (token.type === 'speech' && token.text) {
          await new Promise<void>((resolve, reject) => {
            if (cancelled) return resolve();
            const u = new SpeechSynthesisUtterance(token.text!);
            if (preferredVoice) {
              u.voice = preferredVoice;
              u.lang = preferredVoice.lang;
            }
            u.rate = 0.9;
            u.pitch = 1.0;
            u.onend = () => resolve();
            u.onerror = (e) => reject(e);
            window.speechSynthesis.speak(u);
          });
        }
      }
      if (!cancelled && onEnd) onEnd();
    } catch (err) {
      if (!cancelled && onError) onError(err);
    }
  };

  runTokensSequentially();

  return {
    stop: cleanup,
  };
}

export function downloadWavAudio(audioUrl: string, filename: string = 'story-voice.wav') {
  const a = document.createElement('a');
  a.href = audioUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function getAudioBlobDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      resolve(audio.duration || 0);
    };
    audio.onerror = () => resolve(0);
  });
}
