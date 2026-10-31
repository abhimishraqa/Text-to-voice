export type GeminiVoiceName = 'Kore' | 'Puck' | 'Fenrir' | 'Zephyr' | 'Charon';

export interface VoiceOption {
  id: GeminiVoiceName;
  name: string;
  tone: string;
  gender: string;
  description: string;
  tag: string;
}

export interface StylePreset {
  id: string;
  name: string;
  hindiName: string;
  description: string;
  promptInstruction: string;
}

export interface StoryPreset {
  id: string;
  title: string;
  hindiTitle: string;
  romanText: string;
  devanagariText: string;
  englishTranslation: string;
  recommendedVoice: GeminiVoiceName;
  recommendedStyleId: string;
}

export interface GeneratedAudio {
  id: string;
  text: string;
  voiceName: GeminiVoiceName;
  style: string;
  model: string;
  audioUrl: string;
  blob?: Blob;
  mimeType: string;
  createdAt: number;
  duration?: number;
  engine: 'gemini' | 'browser';
}
