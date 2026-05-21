# Zerodha Kite Clone — AI-Powered Trading Platform

This is a production-quality, low-latency, full-stack clone of the Zerodha Kite trading platform. It features real-time simulated market price ticks, a customizable SVG interactive Candlestick chart, a paper trading engine with margin estimation, and AI components (a local FinBERT sentiment gauge, Stop-Loss recommender, and an AI-native conversational copilot).

## Tech Stack

### Frontend
- **React + TypeScript + Vite** for high performance
- **Zustand** for state management
- **TailwindCSS** for layout and custom glassmorphism styles
- **Custom Interactive SVG sparklines and Candlestick charts** for fast rendering and dependency isolation

### Backend
- **FastAPI (Python 3.11+)** for high-concurrency async endpoints
- **WebSockets** for real-time live price streams
- **SQLAlchemy + aiosqlite** for async database ORM operations
- **Redis** for state caching and publish/subscribe channels

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.11+
- Docker (optional)

### Setup & Run Local Development

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
The API Swagger documentation will be available at: http://localhost:8000/docs

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open your browser and navigate to: http://localhost:5173

---

## AI Features & Specifications

1. **Smart Stop-Loss Suggester**: An ML-based model simulating historical volatility, average true range (ATR), and momentum to predict conservative, balanced, and aggressive stop-loss thresholds.
2. **FinBERT Sentiment Ticker**: Community sentiment analyzer scoring stocks from 0 (extremely bearish) to 100 (extremely bullish) based on financial sentiment datasets.
3. **AI Trading Copilot**: Interactive assistant built into the AI Intelligence tab to guide trading decisions and provide sentiment updates.
