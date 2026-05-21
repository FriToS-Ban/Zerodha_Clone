import json
from typing import List, Dict
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        # Mapping symbol subscriptions
        self.subscriptions: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            
        # Clean subscriptions
        for symbol, connections in self.subscriptions.items():
            if websocket in connections:
                connections.remove(websocket)

    async def subscribe(self, websocket: WebSocket, symbol: str):
        symbol_upper = symbol.upper()
        if symbol_upper not in self.subscriptions:
            self.subscriptions[symbol_upper] = []
        if websocket not in self.subscriptions[symbol_upper]:
            self.subscriptions[symbol_upper].append(websocket)

    def unsubscribe(self, websocket: WebSocket, symbol: str):
        symbol_upper = symbol.upper()
        if symbol_upper in self.subscriptions and websocket in self.subscriptions[symbol_upper]:
            self.subscriptions[symbol_upper].remove(websocket)

    async def broadcast_stock_update(self, symbol: str, data: dict):
        symbol_upper = symbol.upper()
        if symbol_upper in self.subscriptions:
            message = json.dumps({
                "type": "STOCK_UPDATE",
                "symbol": symbol_upper,
                "data": data
            })
            dead_connections = []
            for connection in self.subscriptions[symbol_upper]:
                try:
                    await connection.send_text(message)
                except Exception:
                    dead_connections.append(connection)
            
            # Clean up dead connections
            for conn in dead_connections:
                self.disconnect(conn)

    async def broadcast_global(self, message: dict):
        dead_connections = []
        msg_str = json.dumps(message)
        for connection in self.active_connections:
            try:
                await connection.send_text(msg_str)
            except Exception:
                dead_connections.append(connection)
        
        for conn in dead_connections:
            self.disconnect(conn)

manager = ConnectionManager()
