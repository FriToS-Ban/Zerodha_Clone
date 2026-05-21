from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.db.session import get_db
from app.models.models import Position, User, StockPrice
from app.schemas.schemas import PositionResponse
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[PositionResponse])
async def get_portfolio(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    result = await db.execute(
        select(Position).filter(Position.user_id == current_user.id)
    )
    return result.scalars().all()

@router.get("/summary")
async def get_portfolio_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    # Fetch user positions
    pos_result = await db.execute(
        select(Position).filter(Position.user_id == current_user.id)
    )
    positions = pos_result.scalars().all()
    
    total_invested = 0.0
    total_current = 0.0
    
    positions_detailed = []
    
    for pos in positions:
        # Fetch current live price
        stock_result = await db.execute(
            select(StockPrice).filter(StockPrice.symbol == pos.symbol)
        )
        stock = stock_result.scalars().first()
        current_price = stock.price if stock else pos.avg_price
        
        invested = pos.avg_price * pos.quantity
        current = current_price * pos.quantity
        pnl = current - invested
        pnl_pct = (pnl / invested * 100) if invested > 0 else 0.0
        
        total_invested += invested
        total_current += current
        
        positions_detailed.append({
            "symbol": pos.symbol,
            "quantity": pos.quantity,
            "avg_price": pos.avg_price,
            "current_price": current_price,
            "invested_value": invested,
            "current_value": current,
            "pnl": pnl,
            "pnl_percent": pnl_pct
        })
        
    overall_pnl = total_current - total_invested
    overall_pnl_pct = (overall_pnl / total_invested * 100) if total_invested > 0 else 0.0
    
    return {
        "virtual_balance": current_user.balance,
        "total_invested": total_invested,
        "total_current_value": total_current,
        "overall_pnl": overall_pnl,
        "overall_pnl_percent": overall_pnl_pct,
        "positions": positions_detailed
    }
