"""
Chat API endpoints for AI agent interactions
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, List
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class ChatMessage(BaseModel):
    user_id: str
    message: str
    channel: str = "web"
    context: Optional[Dict] = {}


class ChatResponse(BaseModel):
    response: str
    agent: str
    products: Optional[List[Dict]] = []
    suggestions: Optional[List[str]] = []


@router.post("/message", response_model=ChatResponse)
async def send_chat_message(chat: ChatMessage):
    """
    Send a message to the AI agent orchestrator
    Returns agent response with products/recommendations
    """
    try:
        logger.info(f"Received chat message: {chat.message} from user: {chat.user_id}")
        
        # Mock product data for quick responses
        mock_products = [
            {
                "id": "shop_001",
                "name": "Classic Black Formal Blazer",
                "brand": "Raymond",
                "price": 4999,
                "originalPrice": 7999,
                "image": "https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=400&h=500&fit=crop",
                "category": "Blazers",
                "rating": 4.5,
                "inStock": True
            },
            {
                "id": "shop_002",
                "name": "Slim Fit Business Blazer",
                "brand": "Peter England",
                "price": 3499,
                "originalPrice": 5999,
                "image": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=500&fit=crop",
                "category": "Blazers",
                "rating": 4.3,
                "inStock": True
            },
            {
                "id": "shop_003",
                "name": "Premium Cotton White Shirt",
                "brand": "Van Heusen",
                "price": 1999,
                "originalPrice": 3499,
                "image": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=500&fit=crop",
                "category": "Shirts",
                "rating": 4.6,
                "inStock": True
            }
        ]
        
        # Add more product variety
        all_products = [
            {
                "id": "shop_001",
                "name": "Classic Black Formal Blazer",
                "brand": "Raymond",
                "price": 4999,
                "originalPrice": 7999,
                "image": "https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=400&h=500&fit=crop",
                "category": "Blazers",
                "rating": 4.5
            },
            {
                "id": "shop_002",
                "name": "Slim Fit Business Blazer",
                "brand": "Peter England",
                "price": 3499,
                "originalPrice": 5999,
                "image": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=500&fit=crop",
                "category": "Blazers",
                "rating": 4.3
            },
            {
                "id": "shop_003",
                "name": "Premium Cotton White Shirt",
                "brand": "Van Heusen",
                "price": 1999,
                "originalPrice": 3499,
                "image": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=500&fit=crop",
                "category": "Shirts",
                "rating": 4.6
            },
            {
                "id": "shop_004",
                "name": "Formal Black Trousers",
                "brand": "Allen Solly",
                "price": 1799,
                "originalPrice": 2999,
                "image": "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=500&fit=crop",
                "category": "Trousers",
                "rating": 4.4
            },
            {
                "id": "shop_006",
                "name": "Leather Oxford Shoes",
                "brand": "Clarks",
                "price": 5999,
                "originalPrice": 8999,
                "image": "https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=400&h=500&fit=crop",
                "category": "Shoes",
                "rating": 4.7
            },
            {
                "id": "shop_007",
                "name": "Silk Tie Collection",
                "brand": "TieHub",
                "price": 799,
                "originalPrice": 1499,
                "image": "https://images.unsplash.com/photo-1589756823695-278bc8356c63?w=400&h=500&fit=crop",
                "category": "Accessories",
                "rating": 4.5
            }
        ]
        
        message_lower = chat.message.lower()
        
        # Blazer queries
        if any(word in message_lower for word in ['blazer', 'jacket', 'coat']):
            products = [p for p in all_products if p['category'] == 'Blazers']
            response_text = f"🎩 I found {len(products)} premium blazers for you! These are perfect for formal occasions, business meetings, and weddings. Would you like to see them?"
            agent_name = "Discovery Agent"
            suggestions_list = ["Show me shirts to match", "What about trousers?", "Show formal shoes"]
        
        # Shirt queries
        elif any(word in message_lower for word in ['shirt', 'formal wear', 'office wear']):
            products = [p for p in all_products if p['category'] == 'Shirts']
            response_text = "👔 Here are our premium cotton shirts! Perfect for office wear and formal events. High quality fabric with excellent comfort."
            agent_name = "Discovery Agent"
            suggestions_list = ["Show matching blazers", "Show ties", "Check sizes available"]
        
        # Trouser/pants queries
        elif any(word in message_lower for word in ['trouser', 'pant', 'bottom']):
            products = [p for p in all_products if p['category'] == 'Trousers']
            response_text = "👖 Check out these elegant formal trousers! Slim fit design with premium fabric. Perfect for completing your professional look."
            agent_name = "Discovery Agent"
            suggestions_list = ["Show matching shirts", "Show complete outfit", "Add to cart"]
        
        # Shoe queries
        elif any(word in message_lower for word in ['shoe', 'footwear', 'oxford', 'leather']):
            products = [p for p in all_products if p['category'] == 'Shoes']
            response_text = "👞 These elegant leather Oxford shoes are perfect! Handcrafted quality with exceptional comfort. A must-have for your formal wardrobe."
            agent_name = "Discovery Agent"
            suggestions_list = ["Show accessories", "Size guide", "Add to wishlist"]
        
        # Accessory queries
        elif any(word in message_lower for word in ['tie', 'accessory', 'accessories', 'silk']):
            products = [p for p in all_products if p['category'] == 'Accessories']
            response_text = "🎀 Here are our premium accessories! The perfect finishing touch for your outfit. Silk ties that add elegance to any formal look."
            agent_name = "Discovery Agent"
            suggestions_list = ["Show complete outfit", "Check cart", "More accessories"]
        
        # Price/discount queries
        elif any(word in message_lower for word in ['price', 'cost', 'discount', 'offer', 'cheap', 'affordable']):
            products = sorted(all_products, key=lambda x: x['originalPrice'] - x['price'], reverse=True)[:3]
            response_text = "💰 Amazing deals right now! Up to 47% OFF on selected items. These products have the biggest savings today!"
            agent_name = "Sales Agent"
            suggestions_list = ["Show all offers", "Sort by price", "Apply coupon code"]
        
        # Trending/popular queries
        elif any(word in message_lower for word in ['trending', 'popular', 'best seller', 'top rated']):
            products = sorted(all_products, key=lambda x: x['rating'], reverse=True)[:4]
            response_text = "⭐ These are our top-rated products this week! Customer favorites with excellent reviews. High quality and great value!"
            agent_name = "Recommendation Agent"
            suggestions_list = ["Show more", "Filter by category", "Check reviews"]
        
        # Recommendation queries
        elif any(word in message_lower for word in ['recommend', 'suggest', 'help me choose', 'what should']):
            products = all_products[:4]
            response_text = "✨ Based on popular choices, I recommend these items! They're highly rated, in stock, and perfect for formal occasions."
            agent_name = "Recommendation Agent"
            suggestions_list = ["Show formal sets", "Filter by price", "View similar items"]
        
        # Complete outfit queries
        elif any(word in message_lower for word in ['complete outfit', 'full set', 'entire look', 'everything']):
            products = [all_products[0], all_products[2], all_products[3], all_products[4]]  # Blazer, shirt, trouser, shoes
            response_text = "👔 Here's a complete formal outfit for you! Blazer + Shirt + Trousers + Shoes. Everything you need for a perfect professional look!"
            agent_name = "Style Agent"
            suggestions_list = ["Add all to cart", "Customize colors", "Check total price"]
        
        # Cart queries
        elif any(word in message_lower for word in ['cart', 'checkout', 'buy', 'purchase']):
            products = []
            response_text = "🛒 Your cart is ready! You can view items, apply discount codes, and proceed to checkout anytime. Need help with anything?"
            agent_name = "Sales Agent"
            suggestions_list = ["View cart", "Apply coupon", "Continue shopping"]
        
        # Inventory/stock queries
        elif any(word in message_lower for word in ['stock', 'available', 'inventory', 'in stock']):
            products = all_products[:3]
            response_text = "✅ Great news! All these items are in stock and ready to ship. We have multiple sizes available. Order now for fast delivery!"
            agent_name = "Inventory Agent"
            suggestions_list = ["Check specific size", "Reserve item", "Add to cart"]
        
        # Size queries
        elif any(word in message_lower for word in ['size', 'fit', 'measurement', 'xl', 'large', 'medium', 'small']):
            products = all_products[:2]
            response_text = "📏 We have all sizes available: S, M, L, XL, XXL. Check the size guide for exact measurements. Need help finding your perfect fit?"
            agent_name = "Customer Service Agent"
            suggestions_list = ["View size guide", "Check availability", "Contact support"]
        
        # Generic/default
        else:
            products = all_products[:3]
            response_text = "👋 Hi! I'm your AI shopping assistant. I can help you find products, check availability, get style recommendations, or assist with orders. What would you like to explore today?"
            agent_name = "Assistant"
            suggestions_list = ["Show trending products", "Find blazers", "Complete formal outfit", "Check cart"]
        
        logger.info(f"Returning {len(products)} products")
        
        return ChatResponse(
            response=response_text,
            agent=agent_name,
            products=products,
            suggestions=suggestions_list
        )
        
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error processing message: {str(e)}"
        )


@router.get("/history/{user_id}")
async def get_chat_history(user_id: str, limit: int = 50):
    """
    Get chat history for a user
    """
    try:
        from app.agents.orchestrator import SalesAgent
        
        sales_agent = SalesAgent()
        history = sales_agent.conversation_history.get(user_id, [])
        
        return {
            "user_id": user_id,
            "messages": history[-limit:],
            "total": len(history)
        }
        
    except Exception as e:
        logger.error(f"Error fetching history: {str(e)}")
        return {
            "user_id": user_id,
            "messages": [],
            "total": 0
        }


@router.delete("/history/{user_id}")
async def clear_chat_history(user_id: str):
    """
    Clear chat history for a user
    """
    try:
        from app.agents.orchestrator import SalesAgent
        
        sales_agent = SalesAgent()
        if user_id in sales_agent.conversation_history:
            del sales_agent.conversation_history[user_id]
        
        return {
            "success": True,
            "message": "Chat history cleared"
        }
        
    except Exception as e:
        logger.error(f"Error clearing history: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to clear history"
        )
