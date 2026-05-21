from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.db.session import get_db
from app.models.models import StockPrice
from app.schemas.schemas import StockResponse, StockUpdate

router = APIRouter()

# Default mock stocks to seed
MOCK_STOCKS = [
    {
        "symbol": "RELIANCE",
        "name": "Reliance Industries Ltd.",
        "price": 2450.75,
        "change": 12.50,
        "change_percent": 0.51,
        "volume": 1200000,
        "sentiment": 78,
        "ai_insight": "Reliance Industries is showing high strength following a 1.2x volume surge. Social media forums and local news suggest institutional support on bullish options contracts ahead of quarterly dividends."
    },
    {
        "symbol": "TCS",
        "name": "Tata Consultancy Services",
        "price": 3820.40,
        "change": -45.10,
        "change_percent": -1.17,
        "volume": 850000,
        "sentiment": 48,
        "ai_insight": "TCS experienced a minor selloff in afternoon trading due to profit booking in the IT sector. Option volumes indicate strong resistance at ₹3900 with short-term support forming near ₹3780."
    },
    {
        "symbol": "INFY",
        "name": "Infosys Limited",
        "price": 1425.10,
        "change": 8.40,
        "change_percent": 0.59,
        "volume": 1950000,
        "sentiment": 65,
        "ai_insight": "Infosys shows solid technical consolidation with a neutral-to-bullish FinBERT sentiment indicator. Aggressive traders are accumulating options around the ₹1400 support strike."
    },
    {
        "symbol": "HDFCBANK",
        "name": "HDFC Bank Limited",
        "price": 1650.30,
        "change": 32.20,
        "change_percent": 1.99,
        "volume": 2500000,
        "sentiment": 82,
        "ai_insight": "HDFC Bank is leading banking index gains today on rumors of increased weights in foreign index baskets. High-confidence buy setups suggest stop-loss settings of 2.1% under ₹1640."
    },
    {
        "symbol": "LT",
        "name": "Larsen & Toubro Ltd.",
        "price": 3410.80,
        "change": -12.40,
        "change_percent": -0.36,
        "volume": 600000,
        "sentiment": 55,
        "ai_insight": "L&T trading volume remains stable. Short-term charts reflect low-volatility range bounds, suggesting conservative trade set-ups with 1.4% stop levels."
    }
]

@router.get("/", response_model=List[StockResponse])
async def get_stocks(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StockPrice))
    stocks = result.scalars().all()
    
    # Auto-seed if database is empty
    if not stocks:
        for stock_data in MOCK_STOCKS:
            stock = StockPrice(**stock_data)
            db.add(stock)
        await db.commit()
        result = await db.execute(select(StockPrice))
        stocks = result.scalars().all()
        
    return stocks

@router.get("/{symbol}", response_model=StockResponse)
async def get_stock(symbol: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StockPrice).filter(StockPrice.symbol == symbol.upper()))
    stock = result.scalars().first()
    if not stock:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stock with symbol {symbol} not found",
        )
    return stock

@router.post("/seed", status_code=status.HTTP_201_CREATED)
async def seed_stocks(db: AsyncSession = Depends(get_db)):
    # Clear existing stocks to re-seed cleanly
    await db.execute(select(StockPrice))
    result = await db.execute(select(StockPrice))
    existing = result.scalars().all()
    for item in existing:
        await db.delete(item)
        
    for stock_data in MOCK_STOCKS:
        stock = StockPrice(**stock_data)
        db.add(stock)
    await db.commit()
    return {"message": "Database stocks seeded successfully"}
