import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useStore';
import { StockInstrument } from '../mockData';

interface WatchlistProps {
  onOpenOrderModal: (symbol: string, type: 'BUY' | 'SELL') => void;
}

export const Watchlist: React.FC<WatchlistProps> = ({ onOpenOrderModal }: WatchlistProps) => {
  const { 
    stocks, 
    watchlist, 
    selectedSymbol, 
    setSelectedSymbol, 
    removeFromWatchlist, 
    addToWatchlist 
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<StockInstrument[]>([]);
  const [previousPrices, setPreviousPrices] = useState<Record<string, number>>({});
  const [flashStates, setFlashStates] = useState<Record<string, 'up' | 'down' | null>>({});

  // Filter stocks that are in the watchlist
  const watchlistStocks = stocks.filter((stock) => watchlist.includes(stock.symbol));

  // Search logic
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = stocks.filter(
      (stock) => 
        (stock.symbol.toLowerCase().includes(query) || stock.name.toLowerCase().includes(query)) &&
        !watchlist.includes(stock.symbol)
    );
    setSearchResults(filtered);
  }, [searchQuery, stocks, watchlist]);

  // Track price flashes
  useEffect(() => {
    const newFlashStates: Record<string, 'up' | 'down' | null> = {};
    let hasChanged = false;

    watchlistStocks.forEach((stock) => {
      const prevPrice = previousPrices[stock.symbol];
      if (prevPrice !== undefined && prevPrice !== stock.price) {
        newFlashStates[stock.symbol] = stock.price > prevPrice ? 'up' : 'down';
        hasChanged = true;
      } else {
        newFlashStates[stock.symbol] = flashStates[stock.symbol] || null;
      }
    });

    if (hasChanged) {
      setFlashStates(newFlashStates);
      // Store current prices as previous for next cycle
      const nextPrices: Record<string, number> = {};
      watchlistStocks.forEach((s) => {
        nextPrices[s.symbol] = s.price;
      });
      setPreviousPrices(nextPrices);

      // Clear flash state after animation ends (800ms)
      const timer = setTimeout(() => {
        setFlashStates({});
      }, 800);
      return () => clearTimeout(timer);
    } else {
      // Just sync initial prices if previousPrices is empty
      if (Object.keys(previousPrices).length === 0 && watchlistStocks.length > 0) {
        const initialPrices: Record<string, number> = {};
        watchlistStocks.forEach((s) => {
          initialPrices[s.symbol] = s.price;
        });
        setPreviousPrices(initialPrices);
      }
    }
  }, [stocks, watchlist]);

  const handleAdd = (symbol: string) => {
    addToWatchlist(symbol);
    setSearchQuery('');
  };

  const getSentimentColor = (sentiment: number) => {
    if (sentiment >= 70) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (sentiment <= 40) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  };

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment >= 70) return 'Bullish';
    if (sentiment <= 40) return 'Bearish';
    return 'Neutral';
  };

  return (
    <aside className="w-full lg:w-96 border-r border-slate-800/80 flex flex-col h-full bg-slate-950">
      {/* Search Input */}
      <div className="p-4 border-b border-slate-800/80 relative">
        <div className="relative">
          <input
            type="text"
            placeholder="Search eg: infy, reliance..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2 pl-9 pr-4 rounded-lg text-sm bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-orange-500/50 transition-colors"
          />
          <span className="absolute left-3 top-2.5 text-slate-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="absolute left-4 right-4 mt-2 max-h-60 overflow-y-auto glass rounded-lg border border-slate-700 shadow-xl z-50">
            {searchResults.map((stock) => (
              <div
                key={stock.symbol}
                className="px-4 py-3 hover:bg-slate-800/40 flex items-center justify-between cursor-pointer border-b border-slate-800 last:border-b-0"
                onClick={() => handleAdd(stock.symbol)}
              >
                <div>
                  <span className="font-semibold text-sm text-slate-100">{stock.symbol}</span>
                  <span className="text-xs text-slate-400 block">{stock.name}</span>
                </div>
                <button className="text-xs font-semibold px-2 py-1 rounded bg-orange-500/10 text-orange-500 border border-orange-500/20 hover:bg-orange-500 hover:text-white transition-colors">
                  + Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Watchlist Table / List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
        {watchlistStocks.map((stock) => {
          const isSelected = selectedSymbol === stock.symbol;
          const flash = flashStates[stock.symbol];
          const priceClass = flash === 'up' 
            ? 'text-emerald-400 flash-up' 
            : flash === 'down' 
            ? 'text-rose-400 flash-down' 
            : 'text-slate-200';

          return (
            <div
              key={stock.symbol}
              onClick={() => setSelectedSymbol(stock.symbol)}
              className={`p-4 flex flex-col cursor-pointer transition-all duration-150 relative group ${
                isSelected ? 'bg-slate-900/60 border-l-2 border-orange-500' : 'hover:bg-slate-900/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div>
                  <span className="font-bold text-sm text-slate-100">{stock.symbol}</span>
                  <span className="text-[10px] text-slate-400 ml-2 truncate max-w-[120px] inline-block align-middle">
                    {stock.name}
                  </span>
                </div>
                <span className={`font-semibold text-sm transition-all duration-300 ${priceClass}`}>
                  {stock.price.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {/* Sentiment & Sparkline */}
                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${getSentimentColor(stock.sentiment)}`}>
                    {getSentimentLabel(stock.sentiment)}
                  </span>
                  
                  {/* Small Sparkline SVG */}
                  <svg className="w-14 h-5 overflow-visible" viewBox="0 0 100 20">
                    <polyline
                      fill="none"
                      stroke={stock.change >= 0 ? '#10b981' : '#f43f5e'}
                      strokeWidth="1.5"
                      points={stock.sparkline
                        .map((val, idx) => {
                          const min = Math.min(...stock.sparkline);
                          const max = Math.max(...stock.sparkline);
                          const range = max - min === 0 ? 1 : max - min;
                          const x = (idx / (stock.sparkline.length - 1)) * 100;
                          const y = 20 - ((val - min) / range) * 16 - 2; // leave padding
                          return `${x},${y}`;
                        })
                        .join(' ')}
                    />
                  </svg>
                </div>

                <span className={`text-xs font-medium ${stock.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                </span>
              </div>

              {/* Hover Actions (Zerodha Style Overlay) */}
              <div className="absolute inset-y-0 right-4 hidden group-hover:flex items-center bg-gradient-to-l from-slate-900 via-slate-900/95 to-transparent pl-8 space-x-2">
                <button
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    onOpenOrderModal(stock.symbol, 'BUY');
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-500 text-white hover:bg-emerald-600 shadow transition-colors"
                >
                  B
                </button>
                <button
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    onOpenOrderModal(stock.symbol, 'SELL');
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-rose-500 text-white hover:bg-rose-600 shadow transition-colors"
                >
                  S
                </button>
                <button
                  onClick={(e: React.MouseEvent) => {
                    e.stopPropagation();
                    removeFromWatchlist(stock.symbol);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title="Remove from watchlist"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}

        {watchlistStocks.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">
            Watchlist is empty. Search and add stocks above.
          </div>
        )}
      </div>
    </aside>
  );
};
