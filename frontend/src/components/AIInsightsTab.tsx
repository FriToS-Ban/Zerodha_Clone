import React, { useState } from 'react';
import { useAppStore } from '../store/useStore';
import { mockNews } from '../mockData';

export const AIInsightsTab: React.FC = () => {
  const { stocks } = useAppStore();
  const [selectedStock, setSelectedStock] = useState(stocks[0]?.symbol || '');
  const [chatbotQuery, setChatbotQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{role: 'user' | 'assistant', text: string}>>([
    { role: 'assistant', text: 'Welcome to Kite AI assistant! Ask me any questions about portfolio positions, risk analysis, or market insights.' }
  ]);

  const currentStock = stocks.find((s) => s.symbol === selectedStock) || stocks[0];

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatbotQuery.trim()) return;

    const userMsg = chatbotQuery;
    setChatbotQuery('');
    setChatHistory((prev) => [...prev, { role: 'user', text: userMsg }]);

    // Simple reactive simulated chatbot response
    setTimeout(() => {
      let reply = "I am processing that request. Currently, Reliance and L&T show strong bullish parameters with high confidence.";
      const queryLower = userMsg.toLowerCase();
      
      if (queryLower.includes('stop') || queryLower.includes('loss')) {
        reply = `The ML Stop‑Loss Suggester recommends setting a stop‑loss at 2.8% below the current market price for ${currentStock.symbol} based on its ATR of 1.4% and recent volatility.`;
      } else if (queryLower.includes('sentiment') || queryLower.includes('feel')) {
        reply = `FinBERT reports that sentiment on the street for ${currentStock.symbol} is running at ${currentStock.sentiment}% bullish. Social traffic has spiked on technical breakouts.`;
      } else if (queryLower.includes('buy') || queryLower.includes('sell')) {
        reply = `Looking at indicators for ${currentStock.symbol}, the RSI is currently in balanced territory, while the MACD signals a bullish continuation pattern. A scale-in approach is advised.`;
      }
      
      setChatHistory((prev) => [...prev, { role: 'assistant', text: reply }]);
    }, 800);
  };

  return (
    <div className="flex-1 p-6 space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">AI Intelligence Hub</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse news explanations, locally computed stop-loss suggestions, and chat with your trading copilot.
          </p>
        </div>
        <div>
          <select
            value={selectedStock}
            onChange={(e) => setSelectedStock(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-orange-500/50"
          >
            {stocks.map((s) => (
              <option key={s.symbol} value={s.symbol}>
                Target: {s.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: News Summaries & Stop Loss */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section: ML Stop Loss Table */}
          <div className="glass-card rounded-xl p-5 border border-slate-800/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">ML Stop‑Loss Recommendations</span>
              <span className="text-[10px] text-slate-500">Based on ATR & Volatility Model</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800/60 font-semibold">
                    <th className="pb-2">Symbol</th>
                    <th className="pb-2">Current Price</th>
                    <th className="pb-2 text-right">Conservative (-1.5%)</th>
                    <th className="pb-2 text-right">Balanced (-3%)</th>
                    <th className="pb-2 text-right">Aggressive (-5%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {stocks.slice(0, 5).map((s) => {
                    const price = s.price;
                    return (
                      <tr key={s.symbol} className="hover:bg-slate-900/10">
                        <td className="py-2.5 font-bold text-slate-200">{s.symbol}</td>
                        <td className="py-2.5">₹{price.toFixed(2)}</td>
                        <td className="py-2.5 text-right font-medium text-emerald-400">₹{(price * 0.985).toFixed(2)}</td>
                        <td className="py-2.5 text-right font-medium text-amber-400">₹{(price * 0.97).toFixed(2)}</td>
                        <td className="py-2.5 text-right font-medium text-rose-400">₹{(price * 0.95).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: News & AI Insights */}
          <div className="glass-card rounded-xl p-5 border border-slate-800/80 space-y-4">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block border-b border-slate-800 pb-2">
              Sentiment Signals & Summaries
            </span>

            <div className="space-y-3">
              {mockNews.map((news) => (
                <div key={news.id} className="p-3 bg-slate-900/40 border border-slate-800 rounded-lg flex items-start justify-between">
                  <div className="space-y-1 pr-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {news.symbol}
                      </span>
                      <span className="text-[10px] text-slate-500">{news.source} • {news.time}</span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-200 leading-snug">{news.title}</h4>
                  </div>
                  
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                    news.sentiment === 'positive' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    {news.sentiment.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Chatbot trading copilot */}
        <div className="glass-card rounded-xl p-5 border border-slate-800/80 flex flex-col h-[480px]">
          <div className="border-b border-slate-800 pb-2 mb-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">AI Trading Copilot</span>
            <span className="text-[9px] text-slate-500 block mt-0.5">Real-time LLM Assistant</span>
          </div>

          {/* Messages window */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs mb-3">
            {chatHistory.map((msg, index) => (
              <div key={index} className={`p-2.5 rounded-lg max-w-[85%] leading-relaxed ${
                msg.role === 'assistant' 
                  ? 'bg-slate-900 text-slate-200 self-start border border-slate-800' 
                  : 'bg-orange-500/10 text-orange-200 border border-orange-500/20 ml-auto'
              }`}>
                {msg.text}
              </div>
            ))}
          </div>

          {/* Input field */}
          <form onSubmit={handleChatSubmit} className="flex space-x-2">
            <input
              type="text"
              placeholder="Ask eg: Should I sell INFY?..."
              value={chatbotQuery}
              onChange={(e) => setChatbotQuery(e.target.value)}
              className="flex-1 px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-orange-500/50"
            />
            <button 
              type="submit"
              className="px-3 py-2 bg-orange-500 hover:bg-orange-600 font-bold rounded-lg text-xs text-white shadow-lg transition-colors"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
