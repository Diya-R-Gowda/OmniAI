"""
WebSocket Connection Manager for Real-Time Communication
"""

from fastapi import WebSocket
from typing import Dict, List, Set
import json
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    """Manages WebSocket connections for real-time updates"""
    
    def __init__(self):
        # Map of client_id -> list of WebSocket connections
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # Set of all active websockets
        self.all_connections: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket, client_id: str):
        """Connect a new WebSocket client"""
        await websocket.accept()
        
        if client_id not in self.active_connections:
            self.active_connections[client_id] = []
        
        self.active_connections[client_id].append(websocket)
        self.all_connections.add(websocket)
        
        logger.info(f"✅ Client {client_id} connected. Total connections: {len(self.all_connections)}")
    
    def disconnect(self, websocket: WebSocket, client_id: str):
        """Disconnect a WebSocket client"""
        if client_id in self.active_connections:
            if websocket in self.active_connections[client_id]:
                self.active_connections[client_id].remove(websocket)
            
            # Clean up empty lists
            if not self.active_connections[client_id]:
                del self.active_connections[client_id]
        
        if websocket in self.all_connections:
            self.all_connections.remove(websocket)
        
        logger.info(f"❌ Client {client_id} disconnected. Total connections: {len(self.all_connections)}")
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """Send message to specific WebSocket connection"""
        try:
            await websocket.send_json(message)
        except Exception as e:
            logger.error(f"Error sending personal message: {e}")
    
    async def broadcast_to_user(self, client_id: str, message: dict):
        """Send message to all connections of a specific user"""
        if client_id in self.active_connections:
            disconnected = []
            
            for connection in self.active_connections[client_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Error broadcasting to user {client_id}: {e}")
                    disconnected.append(connection)
            
            # Clean up disconnected connections
            for conn in disconnected:
                self.disconnect(conn, client_id)
    
    async def broadcast_to_all(self, message: dict):
        """Broadcast message to all connected clients"""
        disconnected = []
        
        for connection in self.all_connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error(f"Error broadcasting to all: {e}")
                disconnected.append(connection)
        
        # Clean up disconnected connections
        for conn in disconnected:
            # Find and remove from active_connections
            for client_id, connections in list(self.active_connections.items()):
                if conn in connections:
                    self.disconnect(conn, client_id)
                    break
    
    def get_user_connection_count(self, client_id: str) -> int:
        """Get number of active connections for a user"""
        return len(self.active_connections.get(client_id, []))
    
    def get_total_connections(self) -> int:
        """Get total number of active connections"""
        return len(self.all_connections)
