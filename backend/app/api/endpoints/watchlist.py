from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.db.session import get_db
from app.models.models import WatchlistItem, User, StockPrice
from app.schemas.schemas import WatchlistResponse, WatchlistCreate
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[WatchlistResponse])
async def get_watchlist(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    result = await db.execute(
        select(WatchlistItem).filter(WatchlistItem.user_id == current_user.id)
    )
    return result.scalars().all()

@router.post("/", response_model=WatchlistResponse, status_code=status.HTTP_201_CREATED)
async def add_to_watchlist(
    item_in: WatchlistCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    symbol = item_in.symbol.upper()
    
    # Verify stock exists in master list
    stock_res = await db.execute(select(StockPrice).filter(StockPrice.symbol == symbol))
    if not stock_res.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stock symbol {symbol} not found",
        )

    # Check if already added
    result = await db.execute(
        select(WatchlistItem).filter(
            WatchlistItem.user_id == current_user.id,
            WatchlistItem.symbol == symbol
        )
    )
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{symbol} is already in your watchlist",
        )

    new_item = WatchlistItem(
        user_id=current_user.id,
        symbol=symbol
    )
    db.add(new_item)
    await db.commit()
    await db.refresh(new_item)
    return new_item

@router.delete("/{symbol}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_from_watchlist(
    symbol: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    result = await db.execute(
        select(WatchlistItem).filter(
            WatchlistItem.user_id == current_user.id,
            WatchlistItem.symbol == symbol.upper()
        )
    )
    item = result.scalars().first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{symbol} not found in your watchlist",
        )
        
    await db.delete(item)
    await db.commit()
    return None
