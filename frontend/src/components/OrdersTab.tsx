import React from 'react';
import { useAppStore } from '../store/useStore';

export const OrdersTab: React.FC = () => {
  const { orders, cancelOrder } = useAppStore();

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'COMPLETE':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'PENDING':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'CANCELLED':
        return 'bg-slate-800 text-slate-500 border border-slate-700';
      default:
        return 'bg-slate-800 text-slate-200';
    }
  };

  return (
    <div className="flex-1 p-6 space-y-6 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Order Book</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track and manage your live paper orders and executions.
          </p>
        </div>
        <span className="text-xs bg-slate-900 px-3 py-1 rounded border border-slate-800 text-slate-400">
          Total Orders: <span className="font-semibold text-slate-200">{orders.length}</span>
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center text-slate-500 text-sm">
          No orders placed yet. Select a stock from the watchlist to trade.
        </div>
      ) : (
        <div className="glass-card rounded-xl border border-slate-800/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/60 text-xs font-bold text-slate-400 border-b border-slate-800">
                  <th className="p-4">Time</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Instrument</th>
                  <th className="p-4">Product</th>
                  <th className="p-4 text-right">Qty</th>
                  <th className="p-4 text-right">LTP/Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4 text-slate-400">{order.timestamp}</td>
                    <td className="p-4">
                      <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                        order.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                      }`}>
                        {order.type}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-slate-200">{order.symbol}</td>
                    <td className="p-4 text-slate-400">{order.orderType}</td>
                    <td className="p-4 text-right font-medium text-slate-300">{order.quantity}</td>
                    <td className="p-4 text-right font-medium text-slate-300">₹{order.price.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {order.status === 'PENDING' ? (
                        <button
                          onClick={() => cancelOrder(order.id)}
                          className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-400 font-bold rounded transition-colors text-[10px]"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
