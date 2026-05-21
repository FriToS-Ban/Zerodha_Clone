import { create } from 'zustand';
import { mockStocks, mockPortfolio, mockOrders, StockInstrument, PortfolioItem, OrderItem } from '../mockData';

interface AppState {
  selectedSymbol: string;
  stocks: StockInstrument[];
  watchlist: string[];
  portfolio: PortfolioItem[];
  orders: OrderItem[];
  
  setSelectedSymbol: (symbol: string) => void;
  updateStockPrice: (symbol: string, price: number, change: number, changePercent: number) => void;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  placeOrder: (order: Omit<OrderItem, 'id' | 'status' | 'timestamp'>) => void;
  cancelOrder: (orderId: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedSymbol: "RELIANCE",
  stocks: mockStocks,
  watchlist: ["RELIANCE", "TCS", "INFY", "HDFCBANK", "ICICIBANK", "LT"],
  portfolio: mockPortfolio,
  orders: mockOrders,

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  
  updateStockPrice: (symbol, price, change, changePercent) => set((state) => {
    const updatedStocks = state.stocks.map((stock) => {
      if (stock.symbol === symbol) {
        // Generate mock sparkline evolution
        const newSparkline = [...stock.sparkline.slice(1), price];
        return {
          ...stock,
          price,
          change,
          changePercent,
          sparkline: newSparkline,
        };
      }
      return stock;
    });

    // Update portfolio current prices as well
    const updatedPortfolio = state.portfolio.map((item) => {
      if (item.symbol === symbol) {
        const pnl = (price - item.avgPrice) * item.quantity;
        const pnlPercent = (pnl / (item.avgPrice * item.quantity)) * 100;
        return {
          ...item,
          currentPrice: price,
          pnl,
          pnlPercent,
        };
      }
      return item;
    });

    return {
      stocks: updatedStocks,
      portfolio: updatedPortfolio,
    };
  }),

  addToWatchlist: (symbol) => set((state) => {
    if (state.watchlist.includes(symbol)) return state;
    return { watchlist: [...state.watchlist, symbol] };
  }),

  removeFromWatchlist: (symbol) => set((state) => ({
    watchlist: state.watchlist.filter((s) => s !== symbol)
  })),

  placeOrder: (order) => set((state) => {
    const newOrder: OrderItem = {
      ...order,
      id: `ord_${Math.floor(Math.random() * 1000000)}`,
      status: order.orderType === 'MARKET' ? 'COMPLETE' : 'PENDING',
      timestamp: new Date().toLocaleTimeString(),
    };

    // If order type is BUY and it is a complete order, we update portfolio
    let updatedPortfolio = [...state.portfolio];
    if (newOrder.status === 'COMPLETE') {
      const existingHolding = updatedPortfolio.find((item) => item.symbol === order.symbol);
      const stockInfo = state.stocks.find((s) => s.symbol === order.symbol);
      const currentPrice = stockInfo ? stockInfo.price : order.price;

      if (order.type === 'BUY') {
        if (existingHolding) {
          const totalQty = existingHolding.quantity + order.quantity;
          const avgPrice = ((existingHolding.avgPrice * existingHolding.quantity) + (order.price * order.quantity)) / totalQty;
          const pnl = (currentPrice - avgPrice) * totalQty;
          const pnlPercent = (pnl / (avgPrice * totalQty)) * 100;

          updatedPortfolio = updatedPortfolio.map((item) => 
            item.symbol === order.symbol ? { ...item, quantity: totalQty, avgPrice, pnl, pnlPercent } : item
          );
        } else {
          const pnl = (currentPrice - order.price) * order.quantity;
          const pnlPercent = order.price > 0 ? (pnl / (order.price * order.quantity)) * 100 : 0;
          updatedPortfolio.push({
            symbol: order.symbol,
            name: stockInfo ? stockInfo.name : order.symbol,
            quantity: order.quantity,
            avgPrice: order.price,
            currentPrice,
            pnl,
            pnlPercent,
          });
        }
      } else {
        // SELL order handling
        if (existingHolding) {
          const newQty = existingHolding.quantity - order.quantity;
          if (newQty <= 0) {
            updatedPortfolio = updatedPortfolio.filter((item) => item.symbol !== order.symbol);
          } else {
            const pnl = (currentPrice - existingHolding.avgPrice) * newQty;
            const pnlPercent = (pnl / (existingHolding.avgPrice * newQty)) * 100;
            updatedPortfolio = updatedPortfolio.map((item) =>
              item.symbol === order.symbol ? { ...item, quantity: newQty, pnl, pnlPercent } : item
            );
          }
        }
      }
    }

    return {
      orders: [newOrder, ...state.orders],
      portfolio: updatedPortfolio,
    };
  }),

  cancelOrder: (orderId) => set((state) => ({
    orders: state.orders.map((ord) => 
      ord.id === orderId ? { ...ord, status: 'CANCELLED' } : ord
    )
  })),
}));
