export interface StockInstrument {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  close: number;
  sentiment: number; // 0 to 100
  aiInsight: string;
  sparkline: number[];
}

export interface PortfolioItem {
  symbol: string;
  name: string;
  quantity: number;
  avgPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
}

export interface OrderItem {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT';
  price: number;
  quantity: number;
  status: 'COMPLETE' | 'PENDING' | 'CANCELLED';
  timestamp: string;
}

export const mockStocks: StockInstrument[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    price: 2452.35,
    change: 45.30,
    changePercent: 1.88,
    volume: 5823900,
    high: 2465.00,
    low: 2402.10,
    open: 2410.00,
    close: 2407.05,
    sentiment: 78,
    aiInsight: "Reliance Industries surged 1.88% after strong retail/telecom quarterly earnings and reports of green energy partnerships.",
    sparkline: [2407, 2415, 2412, 2428, 2420, 2435, 2442, 2438, 2452]
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    price: 3820.10,
    change: -12.45,
    changePercent: -0.32,
    volume: 2102000,
    high: 3855.00,
    low: 3801.00,
    open: 3845.00,
    close: 3832.55,
    sentiment: 48,
    aiInsight: "TCS trading slightly down post Q4 margins review, but strong multi-year deal pipeline limits downside.",
    sparkline: [3832, 3848, 3840, 3815, 3825, 3805, 3810, 3818, 3820]
  },
  {
    symbol: "INFY",
    name: "Infosys Limited",
    price: 1420.50,
    change: -48.20,
    changePercent: -3.28,
    volume: 9540000,
    high: 1475.00,
    low: 1410.00,
    open: 1468.00,
    close: 1468.70,
    sentiment: 22,
    aiInsight: "Infosys declined 3.28% on news of a large European client pausing a multi-million dollar cloud migration contract.",
    sparkline: [1468, 1460, 1450, 1435, 1430, 1412, 1418, 1425, 1420]
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Limited",
    price: 1510.80,
    change: 8.90,
    changePercent: 0.59,
    volume: 12040000,
    high: 1522.00,
    low: 1498.00,
    open: 1502.00,
    close: 1501.90,
    sentiment: 61,
    aiInsight: "HDFC Bank is consolidating post-merger. Strong credit growth numbers for the quarter support long-term bullish outlook.",
    sparkline: [1501, 1505, 1499, 1508, 1512, 1502, 1515, 1508, 1510]
  },
  {
    symbol: "ICICIBANK",
    name: "ICICI Bank Limited",
    price: 980.45,
    change: 14.20,
    changePercent: 1.47,
    volume: 7800000,
    high: 985.00,
    low: 963.20,
    open: 966.00,
    close: 966.25,
    sentiment: 82,
    aiInsight: "ICICI Bank hits fresh highs following broker upgrades and excellent asset quality indicators in recent filings.",
    sparkline: [966, 968, 972, 970, 975, 978, 973, 979, 980]
  },
  {
    symbol: "SBIN",
    name: "State Bank of India",
    price: 642.10,
    change: 3.85,
    changePercent: 0.60,
    volume: 15200000,
    high: 648.00,
    low: 635.00,
    open: 638.00,
    close: 638.25,
    sentiment: 59,
    aiInsight: "SBI stable on expectations of infrastructure loan expansions. Net interest margins stable.",
    sparkline: [638, 640, 636, 642, 645, 639, 641, 640, 642]
  },
  {
    symbol: "BHARTIARTL",
    name: "Bharti Airtel Limited",
    price: 1120.30,
    change: 22.40,
    changePercent: 2.04,
    volume: 4500000,
    high: 1128.00,
    low: 1095.00,
    open: 1098.00,
    close: 1097.90,
    sentiment: 88,
    aiInsight: "Airtel gains 2.04% amid subscriber expansion and reports of potential tariff hikes in early Q3.",
    sparkline: [1097, 1102, 1105, 1112, 1108, 1115, 1119, 1118, 1120]
  },
  {
    symbol: "LT",
    name: "Larsen & Toubro Limited",
    price: 3450.00,
    change: 120.50,
    changePercent: 3.62,
    volume: 3100000,
    high: 3470.00,
    low: 3320.00,
    open: 3330.00,
    close: 3329.50,
    sentiment: 92,
    aiInsight: "L&T surges 3.62% after securing a mega order from the Middle East for power grid expansions valued at $2.5B.",
    sparkline: [3329, 3350, 3370, 3365, 3390, 3420, 3415, 3438, 3450]
  }
];

export const mockPortfolio: PortfolioItem[] = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries Ltd.",
    quantity: 15,
    avgPrice: 2250.00,
    currentPrice: 2452.35,
    pnl: 3035.25,
    pnlPercent: 9.00
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank Limited",
    quantity: 30,
    avgPrice: 1450.00,
    currentPrice: 1510.80,
    pnl: 1824.00,
    pnlPercent: 4.19
  },
  {
    symbol: "INFY",
    name: "Infosys Limited",
    quantity: 25,
    avgPrice: 1520.00,
    currentPrice: 1420.50,
    pnl: -2487.50,
    pnlPercent: -6.55
  }
];

export const mockOrders: OrderItem[] = [
  {
    id: "ord_101",
    symbol: "RELIANCE",
    type: "BUY",
    orderType: "MARKET",
    price: 2415.50,
    quantity: 5,
    status: "COMPLETE",
    timestamp: "10:14:23 AM"
  },
  {
    id: "ord_102",
    symbol: "LT",
    type: "BUY",
    orderType: "LIMIT",
    price: 3440.00,
    quantity: 10,
    status: "COMPLETE",
    timestamp: "11:32:05 AM"
  },
  {
    id: "ord_103",
    symbol: "TCS",
    type: "SELL",
    orderType: "MARKET",
    price: 3825.00,
    quantity: 2,
    status: "COMPLETE",
    timestamp: "01:45:12 PM"
  },
  {
    id: "ord_104",
    symbol: "INFY",
    type: "BUY",
    orderType: "LIMIT",
    price: 1410.00,
    quantity: 15,
    status: "PENDING",
    timestamp: "02:10:00 PM"
  }
];

export const mockNews = [
  {
    id: "news_1",
    title: "Larsen & Toubro secures major transmission grid project",
    source: "Economic Times",
    time: "2h ago",
    sentiment: "positive",
    symbol: "LT"
  },
  {
    id: "news_2",
    title: "Infosys guidance concern triggers market consolidation",
    source: "BloombergQuint",
    time: "4h ago",
    sentiment: "negative",
    symbol: "INFY"
  },
  {
    id: "news_3",
    title: "Reliance Retail footprints expand into tier 2 and tier 3 cities",
    source: "Mint",
    time: "5h ago",
    sentiment: "positive",
    symbol: "RELIANCE"
  },
  {
    id: "news_4",
    title: "Tariff adjustments expected for Indian Telecom Providers by Q3",
    source: "Financial Express",
    time: "6h ago",
    sentiment: "positive",
    symbol: "BHARTIARTL"
  }
];
