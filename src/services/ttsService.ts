import { GeminiVoiceName, GeneratedAudio } from '../types/tts';

export interface TTSRequestParams {
  text: string;
  voiceName: GeminiVoiceName;
  style: string;
  model?: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts';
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

export async function generateGeminiSpeech(params: TTSRequestParams): Promise<GeneratedAudio> {
  const { text, voiceName, style, model = 'gemini-3.8-flash-lite-tts' } = params;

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

  // Convert base64 to Blob
  const byteCharacters = atob(data.audioBase64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: data.mimeType || 'audio/wav' });
  const audioUrl = URL.createObjectURL(blob);

  // Estimate duration
  const duration = await getAudioBlobDuration(audioUrl);

  return {
    id: `gemini-${Date.now()}`,
    text,
    voiceName,
    style,
    model,
    audioUrl,
    blob,
    mimeType: data.mimeType || 'audio/wav',
    createdAt: Date.now(),
    duration,
    engine: 'gemini',
  };
}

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
  const utterance = new SpeechSynthesisUtterance(text);

  // Find preferred voice (Hindi / Urdu / Indian English)
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang.startsWith('hi') || v.lang.startsWith('ur')) ||
    voices.find((v) => v.lang.includes('IN')) ||
    voices[0];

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

  return {
    stop: () => window.speechSynthesis.cancel(),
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
