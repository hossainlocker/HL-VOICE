
import React, { useState, useEffect, useRef } from 'react';
import { VoiceConfig, PersonaType, ToneType, LanguageType } from '../types';
import { PERSONAS, PERSONA_VARIANTS, TONES, LANGUAGES, ACCENTS } from '../constants';

interface ControlPanelProps {
  config: VoiceConfig;
  onChange: (config: VoiceConfig) => void;
  isProcessing: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ config, onChange, isProcessing }) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateConfig = (updates: Partial<VoiceConfig>) => {
    onChange({ ...config, ...updates });
  };

  const [mins, setMins] = useState(0);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (config.targetDuration !== undefined) {
      setMins(Math.floor(config.targetDuration / 60));
      setSecs(config.targetDuration % 60);
    } else {
      setMins(0);
      setSecs(0);
    }
  }, [config.targetDuration]);

  const handleTimeChange = (m: number, s: number) => {
    const total = Math.max(0, m) * 60 + Math.max(0, Math.min(59, s));
    updateConfig({ targetDuration: total > 0 ? total : undefined });
  };

  const handlePersonaSelect = (pId: PersonaType) => {
    const variants = PERSONA_VARIANTS[pId];
    const defaultVariant = variants ? variants[0].id : 'default';
    updateConfig({ persona: pId, variant: defaultVariant });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setTimeout(() => {
      updateConfig({ voiceSample: { name: file.name, size: file.size } });
      setIsUploading(false);
    }, 1800);
  };

  return (
    <div className="flex flex-col gap-8 h-full w-full overflow-y-auto custom-scrollbar p-6 bg-[#0f172a] border-r border-white/5 shadow-2xl">
      
      {/* SECTION 1: CORE VOICE ARCHITECTURE */}
      <section className="space-y-6">
        <header className="flex items-center justify-between border-b border-white/5 pb-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Persona Engine</h3>
          <div className="flex gap-1">
            <span className="w-1 h-1 rounded-full bg-blue-500"></span>
            <span className="w-1 h-1 rounded-full bg-blue-500/50"></span>
          </div>
        </header>

        <div className="space-y-3">
          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block px-1">1. Primary Profile</label>
          <div className="grid grid-cols-2 gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                disabled={isProcessing}
                onClick={() => handlePersonaSelect(p.id as PersonaType)}
                className={`p-4 rounded-2xl border transition-all active:scale-95 text-left relative group ${
                  config.persona === p.id 
                    ? 'border-blue-500 bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.15)]' 
                    : 'border-slate-800 bg-slate-800/40 text-slate-500 hover:border-slate-700'
                }`}
              >
                <div className="text-2xl mb-2 group-hover:scale-110 transition-transform">{p.icon}</div>
                <div className="text-[10px] font-black uppercase tracking-tight">{p.label}</div>
              </button>
            ))}
          </div>
        </div>

        {config.persona === 'custom' && (
          <div className="space-y-3 p-4 bg-black/20 rounded-2xl border border-dashed border-slate-800">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">2. Clone Lab</label>
            {!config.voiceSample && !isUploading ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-6 border border-slate-800 bg-slate-900/40 rounded-xl cursor-pointer hover:border-blue-500/50 transition-all group"
              >
                <svg className="w-6 h-6 text-slate-700 mb-2 group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest text-center">Neural Signature Upload</span>
              </div>
            ) : isUploading ? (
              <div className="p-4 flex flex-col items-center">
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden mb-2">
                  <div className="bg-blue-500 h-full animate-progress-fast"></div>
                </div>
                <span className="text-[8px] text-blue-400 animate-pulse font-bold uppercase tracking-widest">Profiling Voice...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400 shrink-0">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a2 2 0 012-2h6a2 2 0 012 2v12a2 2 0 01-2 2H9a2 2 0 01-2-2V4z"></path></svg>
                </div>
                <p className="flex-1 text-[9px] text-blue-400 font-black uppercase truncate">{config.voiceSample?.name}</p>
                <button onClick={() => updateConfig({ voiceSample: undefined })} className="text-slate-600 hover:text-red-400 transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
          </div>
        )}

        {config.persona !== 'custom' && PERSONA_VARIANTS[config.persona] && (
          <div className="space-y-3 p-4 bg-black/10 rounded-2xl border border-slate-800/40">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block px-1">2. Neural Variant</label>
            <div className="flex flex-col gap-1">
              {PERSONA_VARIANTS[config.persona].map((v) => (
                <button
                  key={v.id}
                  disabled={isProcessing}
                  onClick={() => updateConfig({ variant: v.id })}
                  className={`px-4 py-3 text-left rounded-xl transition-all flex flex-col border ${
                    config.variant === v.id
                      ? 'bg-blue-600/10 text-blue-300 border-blue-500/40'
                      : 'text-slate-500 border-transparent hover:bg-slate-800/40'
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-tight">{v.label}</span>
                  <span className="text-[8px] opacity-40 font-medium mt-0.5 uppercase tracking-tighter">{v.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: TONE MATRIX */}
      <section className="space-y-4">
        <header className="flex items-center justify-between border-b border-white/5 pb-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400">Tone Matrix</h3>
          <div className="flex gap-1">
            <span className="w-1 h-1 rounded-full bg-cyan-500"></span>
            <span className="w-1 h-1 rounded-full bg-cyan-500/50"></span>
          </div>
        </header>
        <div className="space-y-6">
          {Object.entries(TONES).map(([group, options]) => (
            <div key={group} className="space-y-2">
              <label className="text-[8px] font-bold text-slate-700 uppercase tracking-[0.25em] px-1">{group}</label>
              <div className="flex flex-col gap-1">
                {options.map((t) => (
                  <button
                    key={t.id}
                    disabled={isProcessing}
                    onClick={() => updateConfig({ tone: t.id as ToneType })}
                    className={`px-4 py-3 text-left rounded-xl transition-all flex justify-between items-center border ${
                      config.tone === t.id
                        ? 'bg-cyan-600 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'text-slate-400 bg-slate-800/20 border-slate-800/40 hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: CONSTRAINTS */}
      <section className="space-y-6 pb-12">
        <header className="flex items-center justify-between border-b border-white/5 pb-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400">Timing & Lang</h3>
          <div className="flex gap-1">
            <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
            <span className="w-1 h-1 rounded-full bg-emerald-500/50"></span>
          </div>
        </header>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2">
            <select
              value={config.language}
              onChange={(e) => updateConfig({ language: e.target.value as LanguageType, accent: ACCENTS[e.target.value as LanguageType][0] })}
              className="w-full bg-[#020617] border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 font-bold outline-none focus:border-blue-500 transition-colors"
            >
              {LANGUAGES.map(lang => (
                <option key={lang.id} value={lang.id}>{lang.flag} {lang.label}</option>
              ))}
            </select>
            <select
              value={config.accent}
              onChange={(e) => updateConfig({ accent: e.target.value })}
              className="w-full bg-[#020617] border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 font-bold outline-none focus:border-blue-500 transition-colors"
            >
              {ACCENTS[config.language].map(accent => (
                <option key={accent} value={accent}>{accent}</option>
              ))}
            </select>
          </div>

          <div className="p-5 bg-black/40 border border-slate-800 rounded-3xl flex flex-col items-center">
            <label className="text-[8px] text-slate-600 uppercase mb-3 font-black tracking-widest">Target Duration</label>
            <div className="flex items-center gap-3 mb-4">
              <input
                type="text"
                value={mins.toString().padStart(2, '0')}
                onChange={(e) => handleTimeChange(parseInt(e.target.value) || 0, secs)}
                className="w-14 bg-[#0f172a] border border-slate-800 rounded-2xl py-3 text-2xl font-mono text-emerald-400 text-center focus:border-emerald-500 outline-none"
              />
              <span className="text-xl text-slate-800 font-mono">:</span>
              <input
                type="text"
                value={secs.toString().padStart(2, '0')}
                onChange={(e) => handleTimeChange(mins, parseInt(e.target.value) || 0)}
                className="w-14 bg-[#0f172a] border border-slate-800 rounded-2xl py-3 text-2xl font-mono text-emerald-400 text-center focus:border-emerald-500 outline-none"
              />
            </div>
            <button onClick={() => updateConfig({ targetDuration: undefined })} className="text-[9px] text-slate-500 hover:text-white transition-colors uppercase font-black tracking-widest">
              {config.targetDuration ? 'Disable Timing' : 'Auto Duration'}
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes progress-fast { 0% { width: 0%; } 100% { width: 100%; } }
        .animate-progress-fast { animation: progress-fast 1.8s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
      `}</style>
    </div>
  );
};

export default ControlPanel;
