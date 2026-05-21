import React from 'react';

interface SentimentGaugeProps {
  score: number; // 0 to 100
  symbol: string;
}

export const SentimentGauge: React.FC<SentimentGaugeProps> = ({ score, symbol }: SentimentGaugeProps) => {
  // Convert score (0-100) to gauge rotation degree (-90 to 90)
  const rotation = ((score / 100) * 180) - 90;

  const getSentimentDetails = (val: number) => {
    if (val >= 70) return { label: 'Strong Bullish', color: 'text-emerald-400', stroke: '#10b981', desc: 'Positive sentiment dominates Reddit & financial news feeds.' };
    if (val <= 40) return { label: 'Bearish Outflow', color: 'text-rose-400', stroke: '#f43f5e', desc: 'Slight negative trend in community boards and short-term discussions.' };
    return { label: 'Neutral Balance', color: 'text-amber-400', stroke: '#f59e0b', desc: 'Balanced community views and range-bound trading outlook.' };
  };

  const { label, color, stroke, desc } = getSentimentDetails(score);

  return (
    <div className="glass-card rounded-xl p-5 border border-slate-800/80 flex flex-col items-center text-center justify-between h-[250px]">
      <div className="w-full flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">AI Sentiment Engine</span>
        <span className="text-[10px] text-slate-500 font-medium">Model: FinBERT ({symbol})</span>
      </div>

      {/* Semi-circular gauge */}
      <div className="relative w-40 h-20 overflow-hidden flex items-end justify-center mt-2">
        {/* Arc Background */}
        <div className="absolute inset-0 rounded-t-full border-8 border-slate-800"></div>
        {/* Filled Arc (Simulated using clip-path) */}
        <div 
          className="absolute inset-0 rounded-t-full border-8 transition-all duration-1000 ease-out" 
          style={{ 
            borderColor: stroke,
            clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%)`,
            transform: `rotate(${rotation}deg)`,
            transformOrigin: 'bottom center',
          }}
        ></div>
        
        {/* Dial Center Info */}
        <div className="absolute bottom-0 text-center bg-slate-950 px-4 pt-1 rounded-t-lg z-10">
          <span className="text-2xl font-black text-slate-100">{score}%</span>
          <span className="block text-[9px] uppercase tracking-widest text-slate-500 font-bold">Bullish</span>
        </div>
      </div>

      {/* Description */}
      <div className="mt-4 space-y-1">
        <span className={`text-xs font-extrabold tracking-wide uppercase ${color}`}>
          {label}
        </span>
        <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed">
          {desc}
        </p>
      </div>
    </div>
  );
};
