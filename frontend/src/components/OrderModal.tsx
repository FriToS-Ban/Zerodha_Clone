import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useStore';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSymbol: string;
  initialType: 'BUY' | 'SELL';
}

export const OrderModal: React.FC<OrderModalProps> = ({
  isOpen,
  onClose,
  initialSymbol,
  initialType,
}) => {
  const { stocks, placeOrder } = useAppStore();
  
  const [symbol, setSymbol] = useState(initialSymbol);
  const [type, setType] = useState<'BUY' | 'SELL'>(initialType);
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [quantity, setQuantity] = useState<number>(1);
  const [price, setPrice] = useState<number>(0);
  
  // Smart stop-loss levels state
  const [stopLossLevel, setStopLossLevel] = useState<'conservative' | 'balanced' | 'aggressive' | 'none'>('none');
  const [stopLossPrice, setStopLossPrice] = useState<number | null>(null);

  const stock = stocks.find((s) => s.symbol === symbol);

  // Sync state with props
  useEffect(() => {
    setSymbol(initialSymbol);
    setType(initialType);
    setStopLossLevel('none');
    setStopLossPrice(null);
  }, [initialSymbol, initialType, isOpen]);

  // Set initial price to match current market price when stock or order type updates
  useEffect(() => {
    if (stock) {
      setPrice(Number(stock.price.toFixed(2)));
    }
  }, [stock, isOpen]);

  // Calculate stop-loss prices on the fly based on selected level
  useEffect(() => {
    if (!stock || stopLossLevel === 'none') {
      setStopLossPrice(null);
      return;
    }

    // Volatility coefficient simulation
    const volatilityFactor = Math.abs(stock.changePercent) / 100 + 0.015; // base 1.5%
    let percentage = 0;

    switch (stopLossLevel) {
      case 'conservative':
        percentage = volatilityFactor * 0.8 * 100; // tighter stop-loss
        break;
      case 'balanced':
        percentage = volatilityFactor * 1.5 * 100; // balanced volatility
        break;
      case 'aggressive':
        percentage = volatilityFactor * 2.5 * 100; // wider stop-loss for swings
        break;
    }

    // Round to 2 decimal places
    const pctVal = Number(percentage.toFixed(2));
    const delta = (price * pctVal) / 100;
    
    // If BUY, stop loss is below price. If SELL, stop loss is above price.
    const slPrice = type === 'BUY' ? price - delta : price + delta;
    setStopLossPrice(Number(slPrice.toFixed(2)));
  }, [stopLossLevel, price, type, stock]);

  if (!isOpen || !stock) return null;

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) return;

    placeOrder({
      symbol,
      type,
      orderType,
      price: orderType === 'MARKET' ? stock.price : price,
      quantity,
    });

    onClose();
  };

  const totalCost = (orderType === 'MARKET' ? stock.price : price) * quantity;
  
  // Calculate simulated ML risk metric values
  const volatilitySim = Number((Math.abs(stock.changePercent) * 1.2 + 1.1).toFixed(2));

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Container */}
      <div className="relative w-full max-w-lg glass border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${
          type === 'BUY' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'
        }`}>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-xs font-bold px-2 py-0.5 rounded text-white ${
                type === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'
              }`}>
                {type}
              </span>
              <span className="font-bold text-lg text-slate-100">{stock.symbol}</span>
              <span className="text-xs text-slate-400">{stock.name}</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              LTP: <span className="font-semibold text-slate-200">{stock.price.toFixed(2)}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleOrderSubmit} className="p-6 space-y-5">
          {/* Order Type Toggle */}
          <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setOrderType('MARKET')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                orderType === 'MARKET'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Market
            </button>
            <button
              type="button"
              onClick={() => setOrderType('LIMIT')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${
                orderType === 'LIMIT'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Limit
            </button>
          </div>

          {/* Inputs grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Qty</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-orange-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Price</label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                required
                disabled={orderType === 'MARKET'}
                value={orderType === 'MARKET' ? stock.price.toFixed(2) : price}
                onChange={(e) => setPrice(Math.max(0.05, parseFloat(e.target.value) || 0))}
                className={`w-full px-3 py-2 text-sm bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-orange-500/50 ${
                  orderType === 'MARKET' ? 'opacity-55 cursor-not-allowed' : ''
                }`}
              />
            </div>
          </div>

          {/* Smart Stop-Loss Recommender (AI Differentiator) */}
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
                <span className="text-xs font-bold tracking-wide text-orange-400 uppercase">AI Stop‑Loss Suggester</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Confidence: 94%</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStopLossLevel(stopLossLevel === 'conservative' ? 'none' : 'conservative')}
                className={`p-2 rounded text-center border text-[11px] font-medium transition-all ${
                  stopLossLevel === 'conservative'
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-slate-900/30 text-slate-400 hover:text-slate-300'
                }`}
              >
                Conservative
                <span className="block text-[9px] text-slate-500 mt-0.5">-{volatilitySim}%</span>
              </button>

              <button
                type="button"
                onClick={() => setStopLossLevel(stopLossLevel === 'balanced' ? 'none' : 'balanced')}
                className={`p-2 rounded text-center border text-[11px] font-medium transition-all ${
                  stopLossLevel === 'balanced'
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-400'
                    : 'border-slate-800 bg-slate-900/30 text-slate-400 hover:text-slate-300'
                }`}
              >
                Balanced
                <span className="block text-[9px] text-slate-500 mt-0.5">-{(volatilitySim * 1.5).toFixed(2)}%</span>
              </button>

              <button
                type="button"
                onClick={() => setStopLossLevel(stopLossLevel === 'aggressive' ? 'none' : 'aggressive')}
                className={`p-2 rounded text-center border text-[11px] font-medium transition-all ${
                  stopLossLevel === 'aggressive'
                    ? 'border-rose-500/50 bg-rose-500/10 text-rose-400'
                    : 'border-slate-800 bg-slate-900/30 text-slate-400 hover:text-slate-300'
                }`}
              >
                Aggressive
                <span className="block text-[9px] text-slate-500 mt-0.5">-{(volatilitySim * 2.5).toFixed(2)}%</span>
              </button>
            </div>

            {stopLossPrice && (
              <div className="flex items-center justify-between text-xs border-t border-slate-800/80 pt-2 text-slate-400">
                <span>Suggested Stop-Loss target price:</span>
                <span className="font-bold text-orange-400">{stopLossPrice.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Total Breakdown and Submission */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Approx. Margin Required:</span>
              <span className="font-semibold text-slate-200">₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <button
              type="submit"
              className={`w-full py-3 rounded-lg text-sm font-bold text-white shadow-lg transition-all ${
                type === 'BUY' 
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-950/20' 
                  : 'bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-rose-950/20'
              }`}
            >
              {type === 'BUY' ? 'PLACE BUY ORDER' : 'PLACE SELL ORDER'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
