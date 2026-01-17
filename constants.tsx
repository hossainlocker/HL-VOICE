
import React from 'react';

export const PERSONAS = [
  { id: 'male', label: 'Male Profile', description: 'Deep, authoritative tone', icon: '👨' },
  { id: 'female', label: 'Female Profile', description: 'Clear, expressive signature', icon: '👩' },
  { id: 'child', label: 'Child Profile', description: 'Playful, high-pitched energy', icon: '🧒' },
  { id: 'custom', label: 'Neural Clone', description: 'Custom feature extraction', icon: '🧬' },
];

export const PERSONA_VARIANTS: Record<string, { id: string, label: string, desc: string }[]> = {
  male: [
    { id: 'deep', label: 'Mature Resonant', desc: 'Authoritative, deep resonance' },
    { id: 'young', label: 'Contemporary Adult', desc: 'Crisp, modern, high energy' },
    { id: 'senior', label: 'Senior Orator', desc: 'Warm, experienced, paced' },
  ],
  female: [
    { id: 'bold', label: 'High Fidelity Pro', desc: 'Sharp, assertive, professional' },
    { id: 'soft', label: 'Silk & Gentle', desc: 'Melodic, kind, comforting' },
    { id: 'youthful', label: 'Bright & Bright', desc: 'Optimistic, energetic, clear' },
  ],
  child: [
    { id: 'toddler', label: 'Early Toddler', desc: 'Age range: 3-5 years' },
    { id: 'kid', label: 'Student Kid', desc: 'Age range: 7-10 years' },
    { id: 'teen', label: 'Modern Teen', desc: 'Age range: 13-16 years' },
  ]
};

export const TONES = {
  Narrative: [
    { id: 'narrative_poetry', label: 'Poetry Reciter', desc: 'Rhythmic and artistic flow' },
    { id: 'narrative_qari', label: 'Al-Quran Qari', desc: 'Tajweed logic, spiritual hall reverb' },
    { id: 'narrative_sermon', label: 'Religious Sermon', desc: 'Passionate orator, high authority' },
    { id: 'narrative_audiobook', label: 'Master Storyteller', desc: 'Immersive audiobook pacing' },
    { id: 'narrative_news', label: 'News Anchor', desc: 'Rapid, clear, downward inflections' },
    { id: 'narrative_explainer', label: 'Neural Explainer', desc: 'Neutral, educational clarity' },
  ],
  Emotional: [
    { id: 'emotional_cheerful', label: 'Cheerful', desc: 'Positive energy' },
    { id: 'emotional_serious', label: 'Serious', desc: 'Focus and gravity' },
    { id: 'emotional_excited', label: 'Excited', desc: 'Peak energy delivery' },
    { id: 'emotional_calm', label: 'Calm', desc: 'Low energy, serene' },
    { id: 'emotional_sad', label: 'Sad', desc: 'Melancholic prosody' },
    { id: 'emotional_angry', label: 'Angry', desc: 'Assertive, aggressive' },
  ],
  Atmospheric: [
    { id: 'atmospheric_whisper', label: 'Intimate Whisper', desc: 'Very quiet, breathy' },
    { id: 'atmospheric_shouting', label: 'Vocal Projection', desc: 'Loud, distance-based energy' },
    { id: 'atmospheric_asmr', label: 'ASMR Texture', desc: 'Intimate, close-mic effect' },
  ],
};

export const LANGUAGES = [
  { id: 'en', label: 'English', flag: '🇺🇸' },
  { id: 'bn', label: 'Bangla', flag: '🇧🇩' },
  { id: 'hi', label: 'Hindi', flag: '🇮🇳' },
  { id: 'ur', label: 'Urdu', flag: '🇵🇰' },
  { id: 'ar', label: 'Arabic', flag: '🇸🇦' },
  { id: 'es', label: 'Spanish', flag: '🇪🇸' },
  { id: 'ru', label: 'Russian', flag: '🇷🇺' },
  { id: 'zh', label: 'Chinese', flag: '🇨🇳' },
  { id: 'ja', label: 'Japanese', flag: '🇯🇵' },
];

export const ACCENTS: Record<string, string[]> = {
  en: ['Standard American', 'British RP', 'Australian', 'Indian English', 'Canadian'],
  bn: ['Standard Dhaka', 'West Bengal Kolkata', 'Chittagonian'],
  hi: ['Standard Hindi', 'Bhojpuri Influence', 'Mumbai Tapori'],
  ur: ['Standard Karachi', 'Lucknowi', 'Lahori'],
  ar: ['Modern Standard (MSA)', 'Egyptian', 'Gulf (Khaliji)'],
  es: ['Castilian', 'Mexican', 'Rioplatense'],
  ru: ['Moscow', 'St. Petersburg'],
  zh: ['Mandarin Mainland', 'Cantonese'],
  ja: ['Tokyo Standard', 'Kansai'],
};
