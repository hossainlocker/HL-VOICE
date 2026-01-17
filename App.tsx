
import React, { useState, useCallback, useRef } from 'react';
import ControlPanel from './components/ControlPanel';
import ScriptEditor from './components/ScriptEditor';
import AudioPreviewPanel from './components/AudioPreviewPanel';
import HistoryPanel from './components/HistoryPanel';
import CrossCheckStudio from './components/CrossCheckStudio';
import Logo from './components/Logo';
import { VoiceConfig, HistoryItem } from './types';
import { synthesizeSpeech } from './services/geminiTTS';

type ViewMode = 'engine' | 'workspace' | 'history';

const INITIAL_CONFIG: VoiceConfig = {
  id: 'master',
  persona: 'female',
  variant: 'bold',
  tone: 'narrative_audiobook',
  language: 'en',
  accent: 'Standard American',
  pitch: 0,
  speed: 1.0,
};

const App: React.FC = () => {
  const [config, setConfig] = useState<VoiceConfig>(INITIAL_CONFIG);
  const [script, setScript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioResult, setAudioResult] = useState<AudioBuffer | null>(null);
  const [showCrossCheck, setShowCrossCheck] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeView, setActiveView] = useState<ViewMode>('workspace');
  const [isHistoryPinned, setIsHistoryPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const saveToHistory = useCallback((text: string, buffer: AudioBuffer, currentConfig: VoiceConfig) => {
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      text,
      audioBuffer: buffer,
      config: JSON.parse(JSON.stringify(currentConfig)),
      timestamp: Date.now()
    };
    setHistory(prev => [newItem, ...prev]);
  }, []);

  const resetEngine = () => {
    setError(null);
    setIsProcessing(false);
    audioContextRef.current = null;
    console.debug("HL Voice: Neural Link Re-initialized.");
  };

  const handleSynthesize = useCallback(async () => {
    if (!script.trim()) {
      setError("Please compose a script first.");
      return;
    }
    
    setIsProcessing(true);
    setError(null);
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
          sampleRate: 24000
        });
      }
      
      const result = await synthesizeSpeech(script, config, audioContextRef.current);
      setAudioResult(result.buffer);
      saveToHistory(script, result.buffer, config);
    } catch (err: any) {
      console.error("HL Engine Exception:", err);
      const msg = err?.message || "Transient connectivity error.";
      setError(msg.includes('500') ? "Backend Busy (500). Retrying might help." : msg);
    } finally {
      setIsProcessing(false);
    }
  }, [script, config, saveToHistory]);

  const loadFromHistory = (item: HistoryItem) => {
    setConfig(item.config);
    setScript(item.text);
    setAudioResult(item.audioBuffer);
    if (window.innerWidth < 768) setActiveView('workspace');
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020617] text-slate-200">
      <header className="h-16 md:h-20 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-slate-900/40 backdrop-blur-xl relative z-30 shadow-lg shrink-0">
        <div className="flex items-center gap-4 group cursor-default">
          <Logo className="w-8 h-8 md:w-12 md:h-12" />
          <div className="flex flex-col">
            <h1 className="text-lg md:text-xl font-black tracking-tighter leading-none flex items-center gap-1 italic">
              <span className="text-white">HL</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">VOICE</span>
            </h1>
            <span className="hidden md:inline text-[9px] uppercase tracking-[0.3em] font-bold text-slate-500 mt-1">Neural AI Hub</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setShowCrossCheck(true)}
            className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all bg-white/5 px-4 py-2 rounded-full border border-white/10 hover:border-blue-500/50"
          >
            Studio
          </button>
          
          <button 
            onClick={() => setIsHistoryPinned(!isHistoryPinned)}
            className={`hidden md:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full border transition-all ${isHistoryPinned ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'}`}
          >
            History
          </button>
          
          <div className="flex flex-col items-end cursor-pointer group" onClick={resetEngine} title="Force Neural Link Reset">
            <span className="text-[7px] text-slate-500 uppercase font-black tracking-widest group-hover:text-blue-400 transition-colors">Neural Link</span>
            <span className={`text-[9px] font-mono flex items-center gap-1 ${error ? 'text-red-400' : 'text-cyan-400'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${error ? 'bg-red-500 animate-pulse' : 'bg-cyan-500 animate-pulse'}`}></span>
              {error ? 'ERROR' : 'SYNCED'}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <div className="md:hidden flex border-b border-slate-800 bg-slate-900/50 backdrop-blur-md shrink-0">
          {['engine', 'workspace', 'history'].map((v) => (
            <button 
              key={v}
              onClick={() => setActiveView(v as ViewMode)}
              className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest border-b-2 transition-all ${activeView === v ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500'}`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-row overflow-hidden w-full h-full relative">
          <div className={`${activeView === 'engine' ? 'flex' : 'hidden'} md:flex h-full w-full md:w-72 lg:w-80 shrink-0 z-10`}>
            <ControlPanel config={config} onChange={setConfig} isProcessing={isProcessing} />
          </div>
          
          <div className={`${activeView === 'workspace' ? 'flex' : 'hidden'} md:flex flex-1 h-full min-w-0 z-0`}>
            <ScriptEditor text={script} onChange={setScript} isProcessing={isProcessing} />
          </div>

          <div className={`
            ${activeView === 'history' ? 'flex' : 'hidden'} 
            md:flex 
            fixed md:relative 
            top-0 right-0 
            h-full 
            w-full md:w-72 lg:w-80 
            shrink-0 
            transition-transform duration-300 ease-in-out z-20 md:z-10
            ${!isHistoryPinned && 'md:absolute md:translate-x-full'}
            ${isHistoryPinned && 'md:translate-x-0'}
            bg-[#020617]
          `}>
             <HistoryPanel 
               history={history} 
               onSelect={loadFromHistory} 
               onClear={() => setHistory([])} 
               onClose={!isHistoryPinned ? () => setIsHistoryPinned(false) : undefined}
             />
          </div>
        </div>
      </main>

      {error && (
        <div className="bg-red-500/10 border-t border-red-500/20 py-2 px-8 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest">{error}</span>
          <div className="flex gap-4">
            <button onClick={resetEngine} className="text-[9px] text-blue-400 uppercase font-black hover:underline">Reset Link</button>
            <button onClick={() => setError(null)} className="text-[9px] text-red-400/50 hover:text-red-400 uppercase font-black">Dismiss</button>
          </div>
        </div>
      )}

      <AudioPreviewPanel 
        audioBuffer={audioResult} 
        isProcessing={isProcessing}
        onSynthesize={handleSynthesize}
        onExport={() => {}}
      />

      {showCrossCheck && (
        <CrossCheckStudio 
          baseConfig={config} 
          onClose={() => setShowCrossCheck(false)} 
        />
      )}
    </div>
  );
};

export default App;
