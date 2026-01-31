from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/events", tags=["events"])

# Store events in memory (in production, use database)
cart_events = []
wishlist_events = []

class CartAdditionEvent(BaseModel):
    user_id: str
    event_type: str
    product: Dict[str, Any]
    channel: str
    timestamp: Optional[str] = None

class WhatsAppTrigger(BaseModel):
    product: Dict[str, Any]
    message_type: str

@router.post("/cart-addition")
async def handle_cart_addition(event: CartAdditionEvent):
    """
    Handle cart addition events from Chrome extension
    """
    try:
        # Add timestamp if not provided
        if not event.timestamp:
            event.timestamp = datetime.now().isoformat()
        
        # Store event
        cart_events.append(event.dict())
        
        logger.info(f"📦 Cart addition from {event.channel}: {event.product.get('name', 'Unknown')}")
        
        # Trigger AI recommendation agent
        from app.agents.orchestrator import SalesAgent
        agent = SalesAgent()
        
        # Get AI recommendations for this product
        product_name = event.product.get('name', '')
        ai_response = await agent.process_message(
            user_id=event.user_id,
            message=f"I just added {product_name} to my cart. Suggest complementary items.",
            channel=event.channel,
            context={"cart_event": True, "product": event.product}
        )
        
        # Broadcast to all connected WebSocket clients (WhatsApp UI)
        from app.main import manager
        notification = {
            "type": "cart_notification",
            "product": event.product,
            "recommendations": ai_response.get("products", [])[:3],
            "message": ai_response.get("message", ""),
            "timestamp": event.timestamp
        }
        await manager.broadcast_to_all(notification)
        
        return {
            "success": True,
            "event_id": len(cart_events),
            "recommendations": ai_response.get("products", [])[:3],
            "message": "Event received and AI recommendations generated"
        }
    
    except Exception as e:
        logger.error(f"Error handling cart addition: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/trigger-whatsapp")
async def trigger_whatsapp_notification(trigger: WhatsAppTrigger):
    """
    Trigger WhatsApp-style notification in UI
    """
    try:
        from app.main import manager
        
        notification = {
            "type": "whatsapp_notification",
            "product": trigger.product,
            "message_type": trigger.message_type,
            "timestamp": datetime.now().isoformat()
        }
        
        await manager.broadcast_to_all(notification)
        
        return {"success": True, "message": "WhatsApp notification triggered"}
    
    except Exception as e:
        logger.error(f"Error triggering WhatsApp: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/cart-history/{user_id}")
async def get_cart_history(user_id: str):
    """
    Get cart addition history for a user
    """
    user_events = [e for e in cart_events if e.get("user_id") == user_id]
    return {"events": user_events, "count": len(user_events)}

@router.get("/all-events")
async def get_all_events():
    """
    Get all tracked events (for analytics)
    """
    return {
        "cart_events": len(cart_events),
        "wishlist_events": len(wishlist_events),
        "recent_cart": cart_events[-10:] if cart_events else [],
        "recent_wishlist": wishlist_events[-10:] if wishlist_events else []
    }
