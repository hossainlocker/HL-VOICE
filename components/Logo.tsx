
import React from 'react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10" }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Background Glow/Waveform Pulse */}
      <div className="absolute inset-0 flex items-center justify-center opacity-60">
        <div className="w-full h-[2px] bg-blue-500 absolute blur-[1px]"></div>
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="w-[2px] bg-blue-400 mx-[1px] animate-pulse"
            style={{
              height: `${Math.random() * 80 + 20}%`,
              animationDelay: `${i * 0.1}s`,
              boxShadow: '0 0 8px #3b82f6'
            }}
          ></div>
        ))}
      </div>
      
      {/* Metallic HL Mark */}
      <svg viewBox="0 0 100 100" className="relative z-10 w-full h-full drop-shadow-2xl">
        <defs>
          <linearGradient id="chrome" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#ffffff', stopOpacity: 1 }} />
            <stop offset="45%" style={{ stopColor: '#94a3b8', stopOpacity: 1 }} />
            <stop offset="55%" style={{ stopColor: '#f1f5f9', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#475569', stopOpacity: 1 }} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        {/* Stylized H */}
        <path 
          d="M25 20 L25 80 M25 50 L55 50 M55 20 L55 80" 
          stroke="url(#chrome)" 
          strokeWidth="12" 
          strokeLinecap="round"
          fill="none"
          filter="url(#glow)"
        />
        {/* Stylized L Intersecting */}
        <path 
          d="M55 45 L55 80 L85 80" 
          stroke="url(#chrome)" 
          strokeWidth="12" 
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          filter="url(#glow)"
        />
        {/* Highlight flare */}
        <circle cx="55" cy="45" r="2" fill="white" className="animate-pulse" />
      </svg>
    </div>
  );
};

export default Logo;
