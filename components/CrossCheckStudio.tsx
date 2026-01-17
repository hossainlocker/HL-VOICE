
import React, { useState } from 'react';
import { VoiceConfig } from '../types';
import ControlPanel from './ControlPanel';

interface CrossCheckStudioProps {
  onClose: () => void;
  baseConfig: VoiceConfig;
}

const CrossCheckStudio: React.FC<CrossCheckStudioProps> = ({ onClose, baseConfig }) => {
  const [configA, setConfigA] = useState<VoiceConfig>({ ...baseConfig, id: 'a' });
  // Fix: 'narrative_presenter' is not a valid ToneType, using 'narrative_news' instead to match types.ts and constants.tsx.
  const [configB, setConfigB] = useState<VoiceConfig>({ ...baseConfig, id: 'b', tone: 'narrative_news' });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
      <header className="h-16 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold tracking-tight">Cross-Check Studio</h2>
          <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded uppercase">A/B Testing Mode</span>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </header>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Comparison Column A */}
        <div className="flex-1 flex border-r border-slate-800">
          <ControlPanel config={configA} onChange={setConfigA} isProcessing={false} />
          <div className="flex-1 bg-slate-900/30 p-8 flex flex-col justify-center items-center">
            <div className="text-xs uppercase tracking-widest text-slate-600 mb-4">Variation A</div>
            <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6">
              <span className="text-2xl">A</span>
            </div>
            <button className="px-6 py-2 bg-blue-600 rounded-full text-sm font-bold uppercase tracking-wider hover:bg-blue-500 transition-colors">Preview A</button>
          </div>
        </div>

        {/* Comparison Column B */}
        <div className="flex-1 flex">
          <ControlPanel config={configB} onChange={setConfigB} isProcessing={false} />
          <div className="flex-1 bg-slate-900/30 p-8 flex flex-col justify-center items-center">
            <div className="text-xs uppercase tracking-widest text-slate-600 mb-4">Variation B</div>
            <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6">
              <span className="text-2xl">B</span>
            </div>
            <button className="px-6 py-2 bg-purple-600 rounded-full text-sm font-bold uppercase tracking-wider hover:bg-purple-500 transition-colors">Preview B</button>
          </div>
        </div>
      </div>

      <footer className="h-16 border-t border-slate-800 bg-slate-900 px-8 flex items-center justify-center text-xs text-slate-500 gap-8">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          Analyze emotional variance
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          Compare prosody and pacing
        </div>
      </footer>
    </div>
  );
};

export default CrossCheckStudio;
