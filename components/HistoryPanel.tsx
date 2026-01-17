
import React from 'react';
import { HistoryItem } from '../types';
import { PERSONAS } from '../constants';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onClose?: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear, onClose }) => {
  return (
    <div className="w-full h-full bg-slate-900 md:border-l border-slate-800 flex flex-col shadow-2xl">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {onClose && (
            <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            </button>
          )}
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Project History</h3>
        </div>
        <button 
          onClick={onClear}
          className="text-[10px] text-slate-600 hover:text-red-400 uppercase tracking-widest transition-colors font-bold"
        >
          Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3 bg-slate-950/20">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center p-8">
            <svg className="w-12 h-12 mb-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p className="text-[10px] font-black uppercase tracking-[0.2em]">Archive Empty</p>
          </div>
        ) : (
          history.map((item) => {
            const persona = PERSONAS.find(p => p.id === item.config.persona);
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className="w-full text-left p-4 bg-slate-800/40 rounded-xl border border-slate-700/30 hover:border-blue-500/50 hover:bg-slate-800 transition-all group active:scale-[0.98]"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg filter drop-shadow-md">{persona?.icon || '🎙️'}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{persona?.label}</span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-600 bg-black/20 px-1.5 py-0.5 rounded">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-slate-300 line-clamp-1 mb-2.5 font-medium leading-relaxed">
                  {item.text}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] px-2 py-0.5 rounded-full bg-slate-900 text-slate-500 uppercase font-black border border-slate-800 tracking-widest">
                    {item.config.language}
                  </span>
                  <div className="flex-1 border-b border-dashed border-slate-800 mx-1"></div>
                  <span className="text-[9px] text-cyan-500 font-mono font-bold">
                    {item.audioBuffer.duration.toFixed(1)}s
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
      
      {/* Visual indicator for tablet scrolling */}
      <div className="h-4 bg-gradient-to-t from-slate-950/40 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default HistoryPanel;
