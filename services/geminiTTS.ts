
import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceConfig } from "../types";
import { decodeBase64, decodeAudioData } from "../utils/audioUtils";

export interface AudioResult {
  buffer: AudioBuffer;
  config: VoiceConfig;
  duration: number;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Adaptive Retry Engine.
 * 500 errors are usually transient. We wait and retry with jitter.
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries: number = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.error?.code || (err?.message?.includes('500') ? 500 : null);
      
      if (status === 500 || status === 503 || !status) {
        // Wait: 1s, 2.5s, 5s... with randomness
        const delay = Math.pow(2, i) * 1000 + Math.random() * 500;
        console.warn(`HL Neural Link: Server Busy (500). Retrying in ${delay.toFixed(0)}ms...`);
        await sleep(delay);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

/**
 * Stripped-down style keywords. 
 * Complex descriptions are "harmful" to preview models and cause 500s.
 */
const GET_STABLE_STYLE = (tone: string): string => {
  const map: Record<string, string> = {
    narrative_poetry: "poetic",
    narrative_qari: "spiritual",
    narrative_sermon: "passionate",
    narrative_audiobook: "narrative",
    narrative_news: "news",
    narrative_explainer: "educational",
    emotional_cheerful: "cheerful",
    emotional_serious: "serious",
    emotional_excited: "excited",
    emotional_calm: "calm",
    emotional_sad: "sad",
    emotional_angry: "angry",
    atmospheric_whisper: "whispering",
    atmospheric_shouting: "shouting",
    atmospheric_asmr: "asmr",
  };
  return map[tone] || "natural";
};

export async function synthesizeSpeech(
  text: string,
  config: VoiceConfig,
  audioContext: AudioContext
): Promise<AudioResult> {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Strict Sanitization: Preserve Unicode but strip structural clutter
    const cleanText = text.replace(/[\[\]\{\}\(\)\<\>]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanText) throw new Error("Script is empty.");

    let voiceName = 'Kore'; 
    if (config.persona === 'male') voiceName = 'Charon';
    if (config.persona === 'child') voiceName = 'Puck';
    
    const style = GET_STABLE_STYLE(config.tone);

    // CRITICAL FIX: The most stable way to call TTS is to put ALL instructions 
    // in a single clear line before the text. 
    const prompt = `Speak this in a ${style} ${voiceName} voice (${config.language}): ${cleanText}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        // Minimal system instruction prevents the model from "overthinking"
        systemInstruction: "Output raw audio only.",
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
    });

    const audioPart = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (!audioPart?.inlineData?.data) {
      throw new Error("Neural Modality Collision: No audio returned.");
    }

    const audioBytes = decodeBase64(audioPart.inlineData.data);
    const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);
    
    return {
      buffer: audioBuffer,
      config,
      duration: audioBuffer.duration
    };
  });
}

export async function transcribeAudio(base64Audio: string, mimeType: string = "audio/webm"): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ inlineData: { data: base64Audio, mimeType } }, { text: "Transcribe exactly." }] }]
  });
  return response.text?.trim() || "";
}

export async function extractTextFromMedia(base64Data: string, mimeType: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [{ parts: [{ inlineData: { data: base64Data, mimeType } }, { text: "Extract text." }] }]
  });
  return response.text?.trim() || "";
}
