import React from 'react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  niftyPrice: number;
  niftyChange: number;
  sensexPrice: number;
  sensexChange: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  niftyPrice,
  niftyChange,
  sensexPrice,
  sensexChange,
}) => {
  const tabs = [
    { id: 'dashboard', name: 'Dashboard' },
    { id: 'orders', name: 'Orders' },
    { id: 'portfolio', name: 'Holdings & Positions' },
    { id: 'ai-insights', name: 'AI Insights' },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-slate-800/80 px-6 py-3 flex items-center justify-between">
      {/* Left side: Logo & Live Indices */}
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-2">
          {/* Logo */}
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <span className="text-white font-extrabold text-sm tracking-wider">K</span>
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
            KITE <span className="text-xs text-orange-500 font-semibold align-super">AI</span>
          </span>
        </div>

        {/* Indices */}
        <div className="hidden md:flex items-center space-x-6 text-xs border-l border-slate-800 pl-8">
          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="text-slate-400 font-medium">NIFTY 50</span>
              <span className={`font-semibold ${niftyChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {niftyPrice.toFixed(2)}
              </span>
            </div>
            <span className={`text-[10px] ${niftyChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {niftyChange >= 0 ? '+' : ''}{niftyChange.toFixed(2)}%
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center space-x-1.5">
              <span className="text-slate-400 font-medium">SENSEX</span>
              <span className={`font-semibold ${sensexChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {sensexPrice.toFixed(2)}
              </span>
            </div>
            <span className={`text-[10px] ${sensexChange >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {sensexChange >= 0 ? '+' : ''}{sensexChange.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Middle: Navigation Tabs */}
      <nav className="flex items-center space-x-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-orange-500/10 text-orange-500 border border-orange-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 border border-transparent'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </nav>

      {/* Right side: User & Settings */}
      <div className="flex items-center space-x-4">
        <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v1.341C7.67 7.165 7 8.388 7 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
        
        {/* User avatar */}
        <div className="flex items-center space-x-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-orange-400 group-hover:border-orange-500/50 transition-colors">
            AI
          </div>
          <span className="hidden sm:inline text-xs text-slate-400 group-hover:text-slate-200 font-medium">Demo User</span>
        </div>
      </div>
    </header>
  );
};
