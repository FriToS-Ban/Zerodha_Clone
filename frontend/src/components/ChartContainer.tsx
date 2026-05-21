import React, { useState, useMemo } from 'react';
import { StockInstrument } from '../mockData';

interface ChartContainerProps {
  stock: StockInstrument;
}

export const ChartContainer: React.FC<ChartContainerProps> = ({ stock }) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1D');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Generate realistic historical candle data based on the current stock price
  const candleData = useMemo(() => {
    const seed = stock.price;
    const size = timeframe === '1D' ? 24 : timeframe === '1W' ? 35 : timeframe === '1M' ? 30 : 50;
    const changeFactor = Math.abs(stock.changePercent) / 100 + 0.005;
    
    let current = seed - seed * stock.changePercent / 100;
    const list = [];
    
    for (let i = 0; i < size; i++) {
      const direction = Math.random() > 0.45 ? 1 : -1;
      const o = current;
      const change = current * changeFactor * (Math.random() * 0.8 + 0.2) * direction;
      const c = current + change;
      const maxVal = Math.max(o, c);
      const minVal = Math.min(o, c);
      const h = maxVal + current * changeFactor * Math.random() * 0.3;
      const l = minVal - current * changeFactor * Math.random() * 0.3;
      
      list.push({
        open: Number(o.toFixed(2)),
        close: Number(c.toFixed(2)),
        high: Number(h.toFixed(2)),
        low: Number(l.toFixed(2)),
        volume: Math.floor(stock.volume / size * (Math.random() * 0.6 + 0.7)),
        time: timeframe === '1D' ? `${i}:00` : `Day ${i + 1}`,
      });
      
      current = c;
    }

    // Replace the last element's close with the live price
    if (list.length > 0) {
      const last = list[list.length - 1];
      last.close = stock.price;
      last.high = Math.max(last.high, stock.price);
      last.low = Math.min(last.low, stock.price);
    }
    
    return list;
  }, [stock.price, timeframe, stock.changePercent]);

  // Compute boundaries for drawing
  const { minPrice, maxPrice, maxVolume } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    let maxVol = 0;

    candleData.forEach((d) => {
      if (d.low < min) min = d.low;
      if (d.high > max) max = d.high;
      if (d.volume > maxVol) maxVol = d.volume;
    });

    // Add padding
    const padding = (max - min) * 0.05 || 1;
    return {
      minPrice: min - padding,
      maxPrice: max + padding,
      maxVolume: maxVol || 1,
    };
  }, [candleData]);

  const activeCandle = hoverIndex !== null ? candleData[hoverIndex] : candleData[candleData.length - 1];

  return (
    <div className="glass-card rounded-xl p-5 border border-slate-800/80 flex flex-col h-[420px] relative">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-4">
          <span className="font-bold text-lg text-slate-100">{stock.symbol}</span>
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400">O: <span className="font-semibold text-slate-200">{activeCandle?.open.toFixed(2)}</span></span>
            <span className="text-slate-400">H: <span className="font-semibold text-slate-200">{activeCandle?.high.toFixed(2)}</span></span>
            <span className="text-slate-400">L: <span className="font-semibold text-slate-200">{activeCandle?.low.toFixed(2)}</span></span>
            <span className="text-slate-400">C: <span className={`font-semibold ${activeCandle?.close >= activeCandle?.open ? 'text-emerald-400' : 'text-rose-400'}`}>{activeCandle?.close.toFixed(2)}</span></span>
            <span className="text-slate-400">V: <span className="font-semibold text-slate-200">{(activeCandle?.volume / 1000).toFixed(1)}k</span></span>
          </div>
        </div>

        {/* Timeframe selector */}
        <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
          {(['1D', '1W', '1M', '1Y'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => {
                setTimeframe(tf);
                setHoverIndex(null);
              }}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                timeframe === tf
                  ? 'bg-slate-800 text-orange-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Chart Drawing */}
      <div className="flex-1 relative min-h-0">
        <svg 
          className="w-full h-full select-none overflow-visible"
          onMouseLeave={() => setHoverIndex(null)}
        >
          {/* Horizontal Grid lines */}
          {[0.25, 0.5, 0.75].map((ratio, idx) => {
            const y = ratio * 100 + '%';
            const price = maxPrice - ratio * (maxPrice - minPrice);
            return (
              <g key={idx}>
                <line
                  x1="0"
                  y1={y}
                  x2="100%"
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.03)"
                  strokeDasharray="4 4"
                />
                <text
                  x="98%"
                  y={y}
                  alignmentBaseline="middle"
                  textAnchor="end"
                  className="fill-slate-600 text-[10px] font-medium"
                >
                  {price.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Candle items */}
          {candleData.map((candle, idx) => {
            const count = candleData.length;
            const widthPct = 100 / count;
            const x = (idx + 0.1) * widthPct + '%';
            const w = widthPct * 0.8 + '%';
            
            // Map prices to Y percentages
            const range = maxPrice - minPrice;
            const topY = ((maxPrice - Math.max(candle.open, candle.close)) / range) * 100 + '%';
            const bottomY = ((maxPrice - Math.min(candle.open, candle.close)) / range) * 100 + '%';
            const highY = ((maxPrice - candle.high) / range) * 100 + '%';
            const lowY = ((maxPrice - candle.low) / range) * 100 + '%';
            
            // Volume representation at bottom (up to 20% height)
            const volH = (candle.volume / maxVolume) * 20 + '%';
            
            const isGreen = candle.close >= candle.open;
            const strokeColor = isGreen ? '#10b981' : '#f43f5e';
            const fillColor = isGreen ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)';

            return (
              <g key={idx}>
                {/* Hover trigger box */}
                <rect
                  x={idx * widthPct + '%'}
                  y="0"
                  width={widthPct + '%'}
                  height="100%"
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverIndex(idx)}
                />

                {/* Wick line */}
                <line
                  x1={(idx + 0.5) * widthPct + '%'}
                  y1={highY}
                  x2={(idx + 0.5) * widthPct + '%'}
                  y2={lowY}
                  stroke={strokeColor}
                  strokeWidth="1.5"
                />

                {/* Candle body */}
                <rect
                  x={x}
                  y={topY}
                  width={w}
                  height={`calc(${bottomY} - ${topY})`}
                  fill={isGreen ? '#10b981' : '#f43f5e'}
                  rx="1"
                />

                {/* Volume bar */}
                <rect
                  x={x}
                  y={`calc(100% - ${volH})`}
                  width={w}
                  height={volH}
                  fill={fillColor}
                  opacity="0.3"
                  rx="1"
                />
              </g>
            );
          })}

          {/* Hover Crosshair Guide */}
          {hoverIndex !== null && (
            <line
              x1={(hoverIndex + 0.5) * (100 / candleData.length) + '%'}
              y1="0"
              x2={(hoverIndex + 0.5) * (100 / candleData.length) + '%'}
              y2="100%"
              stroke="rgba(249, 115, 22, 0.3)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          )}
        </svg>
      </div>

      {/* Floating timeframe overlay message */}
      <span className="absolute bottom-4 left-4 text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center space-x-1">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
        <span>Real-time Interactive SVG Feed</span>
      </span>
    </div>
  );
};
