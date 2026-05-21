import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Watchlist } from './components/Watchlist';
import { ChartContainer } from './components/ChartContainer';
import { SentimentGauge } from './components/SentimentGauge';
import { AIInsightCard } from './components/AIInsightCard';
import { OrderModal } from './components/OrderModal';
import { OrdersTab } from './components/OrdersTab';
import { PortfolioTab } from './components/PortfolioTab';
import { AIInsightsTab } from './components/AIInsightsTab';
import { useAppStore } from './store/useStore';

export default function App() {
  const { selectedSymbol, stocks, updateStockPrice } = useAppStore();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Modal order state
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [orderModalSymbol, setOrderModalSymbol] = useState('RELIANCE');
  const [orderModalType, setOrderModalType] = useState<'BUY' | 'SELL'>('BUY');

  // Simulated Indices
  const [nifty, setNifty] = useState({ price: 22105.50, change: 0.42 });
  const [sensex, setSensex] = useState({ price: 72680.10, change: 0.38 });

  const activeStock = stocks.find((s) => s.symbol === selectedSymbol) || stocks[0];

  // Helper to open order modal
  const handleOpenOrderModal = (symbol: string, type: 'BUY' | 'SELL') => {
    setOrderModalSymbol(symbol);
    setOrderModalType(type);
    setIsOrderOpen(true);
  };

  // Simulate market prices ticking
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Tick Nifty and Sensex
      setNifty((prev) => {
        const delta = (Math.random() - 0.48) * 4;
        const newPrice = prev.price + delta;
        const pct = (delta / prev.price) * 100 + prev.change;
        return { price: newPrice, change: pct };
      });
      setSensex((prev) => {
        const delta = (Math.random() - 0.48) * 12;
        const newPrice = prev.price + delta;
        const pct = (delta / prev.price) * 100 + prev.change;
        return { price: newPrice, change: pct };
      });

      // 2. Tick a random stock in the list
      const randomIdx = Math.floor(Math.random() * stocks.length);
      const targetStock = stocks[randomIdx];
      if (targetStock) {
        const maxMove = targetStock.price * 0.0015; // max 0.15% change per tick
        const delta = (Math.random() - 0.5) * 2 * maxMove;
        const newPrice = Number((targetStock.price + delta).toFixed(2));
        const newChange = targetStock.change + delta;
        const newChangePct = (newChange / targetStock.close) * 100;
        
        updateStockPrice(targetStock.symbol, newPrice, newChange, newChangePct);
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [stocks, updateStockPrice]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-950 text-slate-100 select-none">
      {/* Top Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        niftyPrice={nifty.price}
        niftyChange={nifty.change}
        sensexPrice={sensex.price}
        sensexChange={sensex.change}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Watchlist Section (Visible on Dashboard Tab) */}
        {activeTab === 'dashboard' && (
          <Watchlist onOpenOrderModal={handleOpenOrderModal} />
        )}

        {/* Dynamic Tab Body Container */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-slate-950/40">
          {activeTab === 'dashboard' ? (
            <div className="p-6 space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
              
              {/* Dashboard Action Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-slate-100">{activeStock.symbol}</h2>
                  <span className="text-[10px] text-slate-400 font-medium block">{activeStock.name}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleOpenOrderModal(activeStock.symbol, 'BUY')}
                    className="px-5 py-2 text-xs font-bold rounded-lg bg-emerald-500 hover:bg-emerald-600 shadow shadow-emerald-950/20 text-white transition-all"
                  >
                    BUY
                  </button>
                  <button
                    onClick={() => handleOpenOrderModal(activeStock.symbol, 'SELL')}
                    className="px-5 py-2 text-xs font-bold rounded-lg bg-rose-500 hover:bg-rose-600 shadow shadow-rose-950/20 text-white transition-all"
                  >
                    SELL
                  </button>
                </div>
              </div>

              {/* Chart Grid */}
              <div className="grid grid-cols-1 gap-6">
                <ChartContainer stock={activeStock} />
              </div>

              {/* AI Analytics & Sentiment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AIInsightCard stock={activeStock} />
                <SentimentGauge score={activeStock.sentiment} symbol={activeStock.symbol} />
              </div>

            </div>
          ) : activeTab === 'orders' ? (
            <OrdersTab />
          ) : activeTab === 'portfolio' ? (
            <PortfolioTab />
          ) : activeTab === 'ai-insights' ? (
            <AIInsightsTab />
          ) : (
            <div className="p-12 text-center text-slate-500">Feature under construction</div>
          )}
        </main>
      </div>

      {/* Floating global order modal */}
      <OrderModal
        isOpen={isOrderOpen}
        onClose={() => setIsOrderOpen(false)}
        initialSymbol={orderModalSymbol}
        initialType={orderModalType}
      />
    </div>
  );
}
