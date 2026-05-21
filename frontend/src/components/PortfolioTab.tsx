import React, { useMemo } from 'react';
import { useAppStore } from '../store/useStore';

export const PortfolioTab: React.FC = () => {
  const { portfolio } = useAppStore();

  const metrics = useMemo(() => {
    let totalInvested = 0;
    let totalCurrent = 0;
    
    portfolio.forEach((item) => {
      totalInvested += item.avgPrice * item.quantity;
      totalCurrent += item.currentPrice * item.quantity;
    });

    const totalPnl = totalCurrent - totalInvested;
    const totalPnlPercent = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;
    
    // Simulate daily P&L based on current portfolio value
    const dailyPnl = totalCurrent * 0.0125 * (Math.random() > 0.4 ? 1 : -1);
    const dailyPnlPercent = totalCurrent > 0 ? (dailyPnl / totalCurrent) * 100 : 0;

    return {
      totalInvested,
      totalCurrent,
      totalPnl,
      totalPnlPercent,
      dailyPnl,
      dailyPnlPercent
    };
  }, [portfolio]);

  return (
    <div className="flex-1 p-6 space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Holdings & Positions</h1>
          <p className="text-xs text-slate-400 mt-1">
            Analyze your asset allocation, overall returns, and active portfolio performance.
          </p>
        </div>
      </div>

      {/* Portfolio overview cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-5 border border-slate-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Total Invested</span>
          <span className="text-xl font-black text-slate-100">
            ₹{metrics.totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Current Value</span>
          <span className="text-xl font-black text-slate-100">
            ₹{metrics.totalCurrent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Overall P&L</span>
          <div className="flex items-baseline space-x-2">
            <span className={`text-xl font-black ${metrics.totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{metrics.totalPnl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs font-semibold ${metrics.totalPnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {metrics.totalPnl >= 0 ? '+' : ''}{metrics.totalPnlPercent.toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800/80">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Daily P&L</span>
          <div className="flex items-baseline space-x-2">
            <span className={`text-xl font-black ${metrics.dailyPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              ₹{metrics.dailyPnl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs font-semibold ${metrics.dailyPnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {metrics.dailyPnl >= 0 ? '+' : ''}{metrics.dailyPnlPercent.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {portfolio.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center text-slate-500 text-sm">
          No holdings found. Select stocks and execute paper trades to populate portfolio.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Holdings table (2/3 width) */}
          <div className="lg:col-span-2 glass-card rounded-xl border border-slate-800/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900/60 text-xs font-bold text-slate-400 border-b border-slate-800">
                    <th className="p-4">Instrument</th>
                    <th className="p-4 text-right">Qty.</th>
                    <th className="p-4 text-right">Avg. Cost</th>
                    <th className="p-4 text-right">LTP</th>
                    <th className="p-4 text-right">Cur. Value</th>
                    <th className="p-4 text-right">P&L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {portfolio.map((item) => (
                    <tr key={item.symbol} className="hover:bg-slate-900/20 transition-colors">
                      <td className="p-4">
                        <span className="font-bold text-slate-200 block">{item.symbol}</span>
                        <span className="text-[10px] text-slate-500 block truncate max-w-[120px]">{item.name}</span>
                      </td>
                      <td className="p-4 text-right font-medium text-slate-300">{item.quantity}</td>
                      <td className="p-4 text-right font-medium text-slate-400">₹{item.avgPrice.toFixed(2)}</td>
                      <td className="p-4 text-right font-medium text-slate-300">₹{item.currentPrice.toFixed(2)}</td>
                      <td className="p-4 text-right font-bold text-slate-200">
                        ₹{(item.currentPrice * item.quantity).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 text-right">
                        <span className={`font-bold ${item.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          ₹{item.pnl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className={`block text-[10px] ${item.pnl >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {item.pnl >= 0 ? '+' : ''}{item.pnlPercent.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Allocation Breakdown list (1/3 width) */}
          <div className="glass-card rounded-xl p-5 border border-slate-800/80 flex flex-col justify-between">
            <div>
              <div className="border-b border-slate-800 pb-2 mb-4">
                <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">Asset Allocation</span>
              </div>
              
              <div className="space-y-4">
                {portfolio.map((item) => {
                  const value = item.currentPrice * item.quantity;
                  const ratio = metrics.totalCurrent > 0 ? (value / metrics.totalCurrent) * 100 : 0;
                  return (
                    <div key={item.symbol} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-300">{item.symbol}</span>
                        <span className="text-slate-400 font-semibold">{ratio.toFixed(1)}%</span>
                      </div>
                      {/* Custom styled progress bars */}
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                        <div 
                          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-1000" 
                          style={{ width: `${ratio}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-[10px] text-slate-500 leading-relaxed mt-6 border-t border-slate-900 pt-3">
              * Allocation statistics reflect live portfolio evaluation with optimistic updates on orders.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
