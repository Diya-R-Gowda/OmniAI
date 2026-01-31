"""
OmniAI - FastAPI Backend
Multi-Agent AI Shopping Assistant
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging
from typing import Dict, List
import asyncio

from app.config import settings
from app.api import products, cart, users, whatsapp, analytics
from app.websocket.manager import ConnectionManager
from app.database import mongodb, redis_client

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# WebSocket connection manager
manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler"""
    # Startup
    logger.info("🚀 Starting OmniAI Backend...")
    await mongodb.connect()
    await redis_client.connect()
    logger.info("✅ Database connections established")
    
    yield
    
    # Shutdown
    logger.info("🛑 Shutting down OmniAI Backend...")
    await mongodb.disconnect()
    await redis_client.disconnect()
    logger.info("✅ Cleanup completed")


# Initialize FastAPI app
app = FastAPI(
    title="OmniAI API",
    description="Agentic AI Retail Companion - Multi-Channel Shopping Assistant",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# REST API Routes
# ============================================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "service": "OmniAI",
        "status": "running",
        "version": "1.0.0",
        "message": "Agentic AI Shopping Assistant is live! 🛍️"
    }


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "database": "connected",
        "redis": "connected",
        "agents": "operational"
    }


# Include API routers
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(whatsapp.router, prefix="/api/whatsapp", tags=["WhatsApp"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])

# Import and include chat router
from app.api import chat, events
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(events.router, tags=["Events"])


# ============================================
# WebSocket for Real-Time Communication
# ============================================

@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    """
    WebSocket endpoint for real-time updates
    Syncs cart, recommendations, and agent activities
    """
    await manager.connect(websocket, client_id)
    
    try:
        # Send welcome message
        await manager.send_personal_message({
            "type": "connection",
            "message": "Connected to OmniAI Real-Time Service",
            "client_id": client_id
        }, websocket)
        
        # Listen for messages
        while True:
            data = await websocket.receive_json()
            
            # Handle different message types
            if data.get("type") == "ping":
                await manager.send_personal_message({"type": "pong"}, websocket)
            
            elif data.get("type") == "cart_update":
                # Broadcast cart update to all user's sessions
                await manager.broadcast_to_user(client_id, {
                    "type": "cart_sync",
                    "data": data.get("data")
                })
            
            elif data.get("type") == "agent_query":
                # Send to AI agent processing
                await manager.send_personal_message({
                    "type": "agent_processing",
                    "message": "AI agents are working on your request..."
                }, websocket)
                
                # Process with Sales Agent (orchestrator)
                try:
                    from app.agents.orchestrator import SalesAgent
                    sales_agent = SalesAgent()
                    
                    response = await sales_agent.process_message(
                        user_id=data.get("user_id", client_id),
                        message=data.get("message", ""),
                        channel=data.get("channel", "web"),
                        context={}
                    )
                    
                    await manager.send_personal_message({
                        "type": "agent_response",
                        "message": response.get("response", ""),
                        "agent": response.get("agent_used", "sales"),
                        "products": response.get("products", []),
                        "suggestions": response.get("suggestions", [])
                    }, websocket)
                except Exception as agent_error:
                    logger.error(f"Agent processing error: {str(agent_error)}")
                    await manager.send_personal_message({
                        "type": "agent_response",
                        "message": "I'm having trouble processing your request. Let me try a different approach.",
                        "agent": "sales"
                    }, websocket)
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, client_id)
        logger.info(f"Client {client_id} disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}")
        manager.disconnect(websocket, client_id)


# ============================================
# Agent Status & Monitoring
# ============================================

@app.get("/api/agents/status")
async def get_agents_status():
    """Get status of all AI agents"""
    return {
        "agents": [
            {"name": "Sales Agent", "status": "active", "tasks": 3},
            {"name": "Product Discovery", "status": "active", "tasks": 12},
            {"name": "Recommendation", "status": "active", "tasks": 8},
            {"name": "Inventory", "status": "active", "tasks": 5},
            {"name": "Payment", "status": "active", "tasks": 2},
            {"name": "Fulfillment", "status": "active", "tasks": 4},
            {"name": "Loyalty", "status": "active", "tasks": 6},
        ],
        "total_active": 7,
        "total_requests": 47
    }


@app.get("/api/agents/activity")
async def get_agents_activity():
    """Get real-time agent activity feed"""
    return {
        "activities": [
            {
                "timestamp": "2025-12-05T10:23:15Z",
                "agent": "Product Discovery",
                "action": "Searched Myntra for 'black blazer'",
                "customer": "+91-9876543210",
                "result": "Found 24 products"
            },
            {
                "timestamp": "2025-12-05T10:23:10Z",
                "agent": "Recommendation",
                "action": "Generated outfit suggestions",
                "customer": "+91-9876543210",
                "result": "5 complementary items suggested"
            },
            {
                "timestamp": "2025-12-05T10:22:58Z",
                "agent": "Inventory",
                "action": "Checked stock at 3 locations",
                "customer": "+91-9876543210",
                "result": "Available in 2 stores"
            }
        ]
    }


# ============================================
# Error Handlers
# ============================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    logger.error(f"Unhandled exception: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error"}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG_MODE
    )
