import asyncio
import json
import random
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.core.config import settings
from app.api.api import api_router
from app.db.session import engine, Base, SessionLocal
from app.models.models import StockPrice
from app.websocket.connection import manager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    # Start the simulated market ticks in a background asyncio task
    tick_task = asyncio.create_task(simulate_market_feed())
    yield
    # Shutdown actions
    tick_task.cancel()
    try:
        await tick_task
    except asyncio.CancelledError:
        pass
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {"message": "Welcome to Zerodha Kite AI Clone API"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Wait for messages from the client
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                action = message.get("action")
                symbol = message.get("symbol")
                
                if action == "subscribe" and symbol:
                    await manager.subscribe(websocket, symbol)
                elif action == "unsubscribe" and symbol:
                    manager.unsubscribe(websocket, symbol)
            except Exception:
                pass
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def simulate_market_feed():
    """Background simulator that randomly ticks prices for all stock prices in database."""
    await asyncio.sleep(2) # wait for tables to initialize and seed
    while True:
        try:
            async with SessionLocal() as db:
                from sqlalchemy.future import select
                result = await db.execute(select(StockPrice))
                stocks = result.scalars().all()
                
                if stocks:
                    # Choose a random stock to tick
                    stock = random.choice(stocks)
                    max_move = stock.price * 0.0012
                    delta = (random.random() - 0.49) * 2 * max_move
                    
                    stock.price = round(stock.price + delta, 2)
                    stock.change = round(stock.change + delta, 2)
                    # percentage of change from starting close
                    stock.change_percent = round((stock.change / (stock.price - stock.change)) * 100, 2)
                    db.add(stock)
                    await db.commit()
                    
                    # Broadcast update to subscribed clients
                    await manager.broadcast_stock_update(stock.symbol, {
                        "price": stock.price,
                        "change": stock.change,
                        "change_percent": stock.change_percent,
                        "sentiment": stock.sentiment,
                    })
        except Exception as e:
            print(f"Error ticking market simulation: {e}")
            
        await asyncio.sleep(1.0)
