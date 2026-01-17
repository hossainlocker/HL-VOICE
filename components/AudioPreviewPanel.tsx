
import React, { useRef, useEffect, useState } from 'react';
import { audioBufferToWav } from '../utils/audioUtils';

interface AudioPreviewPanelProps {
  audioBuffer: AudioBuffer | null;
  isProcessing: boolean;
  onSynthesize: () => void;
  onExport: (format: string) => void;
}

const AudioPreviewPanel: React.FC<AudioPreviewPanelProps> = ({ 
  audioBuffer, 
  isProcessing, 
  onSynthesize,
  onExport
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportFormat, setExportFormat] = useState('wav');
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (audioBuffer && canvasRef.current) {
      drawWaveform(audioBuffer);
    }
  }, [audioBuffer]);

  const drawWaveform = (buffer: AudioBuffer) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / canvas.width);
    const amp = canvas.height / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1;

    for (let i = 0; i < canvas.width; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.moveTo(i, (1 + min) * amp);
      ctx.lineTo(i, (1 + max) * amp);
    }
    ctx.stroke();
  };

  const handlePlay = () => {
    if (!audioBuffer) return;
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioContextRef.current;

    if (isPlaying) {
      sourceRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.onended = () => setIsPlaying(false);
    source.start(0);
    sourceRef.current = source;
    setIsPlaying(true);
  };

  const handleDownload = () => {
    if (!audioBuffer) return;
    onExport(exportFormat);
    const wavBlob = audioBufferToWav(audioBuffer);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hl-voice-${Date.now()}.${exportFormat}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-auto md:h-32 bg-slate-900 border-t border-slate-800 flex flex-col md:flex-row items-center p-4 md:px-8 gap-4 md:gap-8 shadow-[0_-1px_15px_rgba(0,0,0,0.5)] z-20">
      <button
        onClick={onSynthesize}
        disabled={isProcessing}
        className={`w-full md:w-auto px-6 md:px-8 py-3 md:py-4 rounded-full font-bold uppercase tracking-widest text-xs md:text-sm transition-all flex items-center justify-center gap-3 ${
          isProcessing 
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-500 text-white active:scale-95 shadow-lg shadow-blue-500/10'
        }`}
      >
        {isProcessing ? (
          <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg>
        )}
        {isProcessing ? 'Thinking...' : 'Generate'}
      </button>

      <div className="flex-1 w-full h-16 md:h-20 bg-slate-950/50 rounded-xl border border-slate-800 relative overflow-hidden flex items-center group">
        <canvas ref={canvasRef} width={800} height={80} className="w-full h-full opacity-60" />
        {audioBuffer && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <button 
              onClick={handlePlay}
              className="p-3 bg-blue-500 rounded-full text-white hover:scale-110 transition-transform shadow-xl"
            >
              {isPlaying ? (
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"></path></svg>
              ) : (
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"></path></svg>
              )}
            </button>
          </div>
        )}
        {!audioBuffer && !isProcessing && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-700 text-[9px] md:text-xs uppercase tracking-widest font-bold">
            Neural Ready
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
        <select 
          value={exportFormat}
          onChange={(e) => setExportFormat(e.target.value)}
          disabled={isProcessing}
          className="bg-slate-800 text-[10px] text-blue-400 font-mono rounded px-3 py-2 border border-slate-700 outline-none"
        >
          <option value="wav">WAV</option>
          <option value="mp3">MP3</option>
          <option value="m4a">M4A</option>
        </select>
        
        <button 
          disabled={!audioBuffer || isProcessing}
          onClick={handleDownload}
          className="p-3 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-30"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default AudioPreviewPanel;
