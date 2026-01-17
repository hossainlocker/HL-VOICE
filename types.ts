
export type PersonaType = 'male' | 'female' | 'child' | 'custom';

export type ToneType = 
  | 'narrative_poetry' | 'narrative_qari' | 'narrative_sermon' | 'narrative_audiobook' | 'narrative_news' | 'narrative_explainer'
  | 'emotional_cheerful' | 'emotional_serious' | 'emotional_excited' | 'emotional_calm' | 'emotional_sad' | 'emotional_angry'
  | 'atmospheric_whisper' | 'atmospheric_shouting' | 'atmospheric_asmr';

export type LanguageType = 'en' | 'bn' | 'hi' | 'ur' | 'ar' | 'es' | 'ru' | 'zh' | 'ja';

export interface VoiceConfig {
  id: string;
  persona: PersonaType;
  variant: string; // e.g., 'deep', 'young', 'senior'
  tone: ToneType;
  language: LanguageType;
  accent: string;
  targetDuration?: number; // in seconds
  pitch: number; // -100 to 100
  speed: number; // 0.5 to 2.0
  voiceSample?: {
    name: string;
    size: number;
    data?: string; // base64
  };
}

export interface HistoryItem {
  id: string;
  text: string;
  audioBuffer: AudioBuffer;
  config: VoiceConfig;
  timestamp: number;
}

export interface AudioResult {
  buffer: AudioBuffer;
  config: VoiceConfig;
  duration: number;
}
