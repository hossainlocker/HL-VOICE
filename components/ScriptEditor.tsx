
import React, { useState, useEffect, useRef } from 'react';
import { transcribeAudio, extractTextFromMedia } from '../services/geminiTTS';
import { blobToBase64 } from '../utils/audioUtils';

interface ScriptEditorProps {
  text: string;
  onChange: (text: string) => void;
  isProcessing: boolean;
}

const ScriptEditor: React.FC<ScriptEditorProps> = ({ text, onChange, isProcessing }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    // We use innerText to get the clean text content from the contentEditable
    onChange(e.currentTarget.innerText);
  };

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerText !== text) {
      // Sync text to editor, but maintain cursor position if possible
      // For simple apps, direct replacement is standard unless focusing on complex rich text
      editorRef.current.innerText = text;
    }
  }, [text]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setIsBusy(true);
        try {
          const base64 = await blobToBase64(audioBlob);
          const transcription = await transcribeAudio(base64);
          if (transcription) onChange(text + (text ? ' ' : '') + transcription);
        } catch (err) {
          console.error("Transcription failed", err);
        } finally { 
          setIsBusy(false); 
        }
        stream.getTracks().forEach(track => track.stop());
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) { alert("Microphone access denied."); }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsBusy(true);
    try {
      const base64 = await blobToBase64(file);
      const extracted = await extractTextFromMedia(base64, file.type);
      if (extracted) onChange(text + (text ? '\n\n' : '') + extracted);
    } catch (err) { 
      console.error("Media extraction failed", err);
      alert("Neural extraction failed. The file might be too large or the format is unsupported."); 
    }
    finally { 
      setIsBusy(false); 
      if (fileInputRef.current) fileInputRef.current.value = ''; 
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-4 md:p-8 overflow-hidden relative w-full h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div className="flex flex-col">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Polyglot Workspace
            <span className="text-[9px] font-black text-slate-500 bg-slate-900 px-2 py-0.5 rounded uppercase tracking-[0.2em] shrink-0 border border-slate-800">Active</span>
          </h2>
          <p className="text-xs text-slate-500">Supports English, Bangla, Hindi, Urdu & others.</p>
        </div>
        <div className="flex items-center gap-2">
           <input type="file" ref={fileInputRef} onChange={handleMediaUpload} accept="audio/*,video/*" className="hidden" />
           <button
             onClick={() => fileInputRef.current?.click()}
             disabled={isBusy || isProcessing}
             className="flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-slate-700 bg-slate-900 text-slate-400 hover:border-blue-500 hover:text-blue-400 transition-all active:scale-95 disabled:opacity-50"
           >
             <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
             <span className="text-[10px] font-bold uppercase tracking-widest">Extract Media</span>
           </button>
           <button
             onClick={isRecording ? () => mediaRecorderRef.current?.stop() : startRecording}
             disabled={isBusy || isProcessing}
             className={`px-4 py-2 rounded-full border transition-all ${isRecording ? 'bg-red-500/10 border-red-500 text-red-400 animate-pulse' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-cyan-500 hover:text-cyan-400'}`}
           >
             <span className="text-[10px] font-bold uppercase tracking-widest">{isRecording ? 'Stop Recording' : 'Dictate Script'}</span>
           </button>
        </div>
      </div>

      <div className="relative flex-1 flex flex-col min-h-0 bg-slate-900/30 rounded-3xl border border-slate-800 p-6 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]">
        {isBusy && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-sm rounded-3xl">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(34,211,238,0.4)]"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-cyan-400 animate-pulse">Neural Text Extraction in Progress</p>
          </div>
        )}

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          className="relative z-10 w-full flex-1 text-lg md:text-xl leading-relaxed text-slate-200 outline-none mono custom-scrollbar overflow-y-auto whitespace-pre-wrap px-1"
          spellCheck="false"
        ></div>

        {text.length === 0 && !isRecording && !isBusy && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-700 pointer-events-none italic text-sm text-center px-12 leading-relaxed">
            Compose your script here... <br/>
            (Supports Multilingual Scripts & Emotional Tagging)
          </div>
        )}
      </div>
      
      <div className="mt-4 flex items-center justify-end gap-6 text-[10px] text-slate-600 uppercase font-black tracking-widest">
         <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-slate-700"></span> {text.split(/\s+/).filter(Boolean).length} Words</span>
         <span className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-slate-700"></span> {text.length} Characters</span>
      </div>
    </div>
  );
};

export default ScriptEditor;
