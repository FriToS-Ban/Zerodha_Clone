import React, { useState } from 'react';
import { StockInstrument } from '../mockData';

interface AIInsightCardProps {
  stock: StockInstrument;
}

export const AIInsightCard: React.FC<AIInsightCardProps> = ({ stock }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Simulated metrics
  const newsSource = "Financial Times & NewsAPI";
  const confidence = stock.sentiment > 50 ? stock.sentiment + 10 : stock.sentiment - 5;
  const confidenceScore = Math.min(Math.max(confidence, 65), 98); // clamp between 65% and 98%

  return (
    <div className="glass-card rounded-xl p-5 border border-slate-800/80 flex flex-col justify-between h-[250px] relative overflow-hidden group">
      {/* Sparkles decorative background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-orange-500/10 transition-colors"></div>

      <div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            <span className="text-xs font-bold text-slate-300 tracking-wider uppercase">AI Trade Explainer</span>
          </div>
          <span className="text-[10px] bg-orange-500/10 text-orange-400 font-semibold px-2 py-0.5 rounded border border-orange-500/20">
            Confidence {confidenceScore}%
          </span>
        </div>

        <p className={`text-xs text-slate-300 leading-relaxed ${isExpanded ? '' : 'line-clamp-4'}`}>
          {stock.aiInsight}
        </p>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-900 text-[10px] text-slate-400 space-y-1 animate-in fade-in duration-200">
            <div className="flex justify-between">
              <span>Primary Source:</span>
              <span className="text-slate-200 font-medium">{newsSource}</span>
            </div>
            <div className="flex justify-between">
              <span>Trigger Indicator:</span>
              <span className="text-slate-200 font-medium">Volume Spike & price move ({stock.changePercent.toFixed(2)}%)</span>
            </div>
            <div className="flex justify-between">
              <span>Analysis Timestamp:</span>
              <span className="text-slate-200 font-medium">Just now</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 pt-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full py-1 text-center text-xs font-bold text-orange-400 hover:text-orange-300 transition-colors border border-dashed border-orange-500/20 rounded hover:border-orange-500/40"
        >
          {isExpanded ? 'Show Less' : 'Explain Trade Background'}
        </button>
      </div>
    </div>
  );
};
