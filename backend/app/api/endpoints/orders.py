from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from datetime import datetime

from app.db.session import get_db
from app.models.models import Order, Position, User, StockPrice
from app.schemas.schemas import OrderCreate, OrderResponse
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[OrderResponse])
async def get_orders(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    result = await db.execute(
        select(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    return result.scalars().all()

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def place_order(
    order_in: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    # Validate stock exists
    result = await db.execute(select(StockPrice).filter(StockPrice.symbol == order_in.symbol.upper()))
    stock = result.scalars().first()
    if not stock:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stock symbol {order_in.symbol} not found",
        )

    # Determine execution price
    exec_price = stock.price if order_in.order_type.upper() == "MARKET" else order_in.price
    cost = exec_price * order_in.quantity

    if order_in.type.upper() == "BUY":
        # Check if user has sufficient funds
        if current_user.balance < cost:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient virtual balance. Required: ₹{cost:.2f}, Available: ₹{current_user.balance:.2f}",
            )
        
        # Deduct balance (if market order, executes immediately)
        if order_in.order_type.upper() == "MARKET":
            current_user.balance -= cost
            db.add(current_user)
            order_status = "COMPLETE"
        else:
            order_status = "PENDING"
            
    elif order_in.type.upper() == "SELL":
        # Check if user owns the shares
        pos_result = await db.execute(
            select(Position).filter(
                Position.user_id == current_user.id,
                Position.symbol == order_in.symbol.upper()
            )
        )
        pos = pos_result.scalars().first()
        if not pos or pos.quantity < order_in.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient position holdings for {order_in.symbol}. Available shares: {pos.quantity if pos else 0}",
            )
            
        if order_in.order_type.upper() == "MARKET":
            current_user.balance += cost
            db.add(current_user)
            order_status = "COMPLETE"
        else:
            order_status = "PENDING"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order type must be BUY or SELL",
        )

    # Create Order
    new_order = Order(
        user_id=current_user.id,
        symbol=order_in.symbol.upper(),
        type=order_in.type.upper(),
        order_type=order_in.order_type.upper(),
        price=exec_price,
        quantity=order_in.quantity,
        status=order_status
    )
    db.add(new_order)
    await db.flush() # get ID

    # Handle immediate execution portfolio updates
    if order_status == "COMPLETE":
        pos_result = await db.execute(
            select(Position).filter(
                Position.user_id == current_user.id,
                Position.symbol == order_in.symbol.upper()
            )
        )
        pos = pos_result.scalars().first()

        if order_in.type.upper() == "BUY":
            if pos:
                new_qty = pos.quantity + order_in.quantity
                new_avg = ((pos.avg_price * pos.quantity) + cost) / new_qty
                pos.quantity = new_qty
                pos.avg_price = new_avg
            else:
                pos = Position(
                    user_id=current_user.id,
                    symbol=order_in.symbol.upper(),
                    quantity=order_in.quantity,
                    avg_price=exec_price
                )
            db.add(pos)
        else: # SELL
            # We already validated pos.quantity >= order_in.quantity
            pos.quantity -= order_in.quantity
            if pos.quantity == 0:
                await db.delete(pos)
            else:
                db.add(pos)

    await db.commit()
    await db.refresh(new_order)
    return new_order

@router.post("/{order_id}/cancel", response_model=OrderResponse)
async def cancel_order(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(deps.get_current_user)
):
    result = await db.execute(
        select(Order).filter(Order.id == order_id, Order.user_id == current_user.id)
    )
    order = result.scalars().first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found or access denied",
        )
        
    if order.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel order with status {order.status}",
        )
        
    order.status = "CANCELLED"
    db.add(order)
    await db.commit()
    await db.refresh(order)
    return order
