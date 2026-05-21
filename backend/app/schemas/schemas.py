from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# --- Authentication Schemas ---

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    balance: float
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None

# --- Watchlist Schemas ---

class WatchlistCreate(BaseModel):
    symbol: str

class WatchlistResponse(BaseModel):
    id: int
    symbol: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Order Schemas ---

class OrderCreate(BaseModel):
    symbol: str
    type: str  # BUY or SELL
    order_type: str  # MARKET or LIMIT
    price: float
    quantity: int

class OrderResponse(BaseModel):
    id: int
    symbol: str
    type: str
    order_type: str
    price: float
    quantity: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Position Schemas ---

class PositionResponse(BaseModel):
    id: int
    symbol: str
    quantity: int
    avg_price: float

    class Config:
        from_attributes = True

# --- Stock Price Schemas ---

class StockBase(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    change_percent: float
    volume: float
    sentiment: int
    ai_insight: Optional[str] = None

class StockResponse(StockBase):
    id: int
    updated_at: datetime

    class Config:
        from_attributes = True

class StockUpdate(BaseModel):
    price: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None
    volume: Optional[float] = None
    sentiment: Optional[int] = None
    ai_insight: Optional[str] = None
