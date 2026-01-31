"""
Sales Agent (Orchestrator)
Main agent that coordinates all worker agents and manages conversation flow
"""

from typing import Dict, List, Optional, Any
from datetime import datetime
import logging
from openai import AsyncOpenAI

from app.config import settings
from app.agents.discovery import ProductDiscoveryAgent
from app.agents.recommendation import RecommendationAgent
from app.agents.inventory import InventoryAgent
from app.agents.payment import PaymentAgent
from app.agents.fulfillment import FulfillmentAgent
from app.agents.loyalty import LoyaltyAgent

logger = logging.getLogger(__name__)


class SalesAgent:
    """
    Orchestrator Agent - Manages multi-channel conversation flow
    and coordinates all worker agents
    """
    
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        
        # Initialize worker agents
        self.discovery_agent = ProductDiscoveryAgent()
        self.recommendation_agent = RecommendationAgent()
        self.inventory_agent = InventoryAgent()
        self.payment_agent = PaymentAgent()
        self.fulfillment_agent = FulfillmentAgent()
        self.loyalty_agent = LoyaltyAgent()
        
        # Conversation context storage
        self.conversation_history: Dict[str, List[Dict]] = {}
        
        logger.info("🤖 Sales Agent (Orchestrator) initialized")
    
    async def process_message(
        self,
        user_id: str,
        message: str,
        channel: str = "whatsapp",
        context: Optional[Dict] = None
    ) -> Dict[str, Any]:
        """
        Main entry point for processing customer messages
        
        Args:
            user_id: Unique customer identifier
            message: Customer's message
            channel: Communication channel (whatsapp, web, telegram, etc.)
            context: Additional context (location, device, session data)
        
        Returns:
            Response with message, actions, and agent activities
        """
        
        logger.info(f"📩 Processing message from {user_id} on {channel}: {message}")
        
        # Initialize conversation history if new user
        if user_id not in self.conversation_history:
            self.conversation_history[user_id] = []
        
        # Add user message to history
        self.conversation_history[user_id].append({
            "role": "user",
            "content": message,
            "timestamp": datetime.now().isoformat(),
            "channel": channel
        })
        
        # Extract intent and entities from message
        intent_data = await self._extract_intent(message, user_id)
        
        # Route to appropriate worker agents based on intent
        response = await self._orchestrate_agents(
            user_id=user_id,
            intent_data=intent_data,
            context=context or {}
        )
        
        # Add assistant response to history
        self.conversation_history[user_id].append({
            "role": "assistant",
            "content": response["message"],
            "timestamp": datetime.now().isoformat(),
            "agents_used": response.get("agents_used", [])
        })
        
        return response
    
    async def _extract_intent(self, message: str, user_id: str) -> Dict:
        """
        Use LLM to extract customer intent and entities
        """
        
        system_prompt = """You are an AI shopping assistant analyzing customer messages.
Extract the following information:
- intent: (browse, search, add_to_cart, checkout, inquire, compare, complaint, etc.)
- product_type: Type of product mentioned
- attributes: Color, size, brand, price range, occasion, style
- urgency: (low, medium, high)
- sentiment: (positive, neutral, negative)
- budget_mentioned: true/false
- budget_range: if mentioned

Return as JSON."""
        
        try:
            response = await self.client.chat.completions.create(
                model="gpt-3.5-turbo",  # Faster for intent extraction
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message}
                ],
                temperature=0.3,
                response_format={"type": "json_object"}
            )
            
            import json
            intent_data = json.loads(response.choices[0].message.content)
            logger.info(f"🎯 Intent extracted: {intent_data}")
            return intent_data
            
        except Exception as e:
            logger.error(f"Intent extraction failed: {e}")
            # Fallback to keyword-based detection
            return self._fallback_intent_detection(message)
    
    def _fallback_intent_detection(self, message: str) -> Dict:
        """Simple keyword-based intent detection as fallback"""
        message_lower = message.lower()
        
        intent = "browse"
        if any(word in message_lower for word in ["buy", "purchase", "add to cart", "add 1"]):
            intent = "add_to_cart"
        elif any(word in message_lower for word in ["checkout", "pay", "payment"]):
            intent = "checkout"
        elif any(word in message_lower for word in ["show", "find", "looking for", "need"]):
            intent = "search"
        elif any(word in message_lower for word in ["recommend", "suggest", "what should"]):
            intent = "recommendation"
        
        # Extract product type from message (use the whole message as search query)
        product_type = message_lower
        
        # Extract attributes
        attributes = {}
        if "black" in message_lower:
            attributes["color"] = "black"
        if "under" in message_lower or "below" in message_lower:
            # Extract price
            import re
            price_match = re.search(r'under\s+(\d+)|below\s+(\d+)', message_lower)
            if price_match:
                price = int(price_match.group(1) or price_match.group(2))
                attributes["max_price"] = price
        
        return {
            "intent": intent,
            "product_type": product_type,
            "attributes": attributes,
            "urgency": "medium",
            "sentiment": "neutral"
        }
    
    async def _orchestrate_agents(
        self,
        user_id: str,
        intent_data: Dict,
        context: Dict
    ) -> Dict[str, Any]:
        """
        Orchestrate worker agents based on intent
        """
        
        intent = intent_data.get("intent", "browse")
        agents_used = []
        products = []
        recommendations = []
        
        # SEARCH Intent - Coordinate Discovery + Inventory + Recommendation
        if intent in ["search", "browse"]:
            agents_used.extend(["Product Discovery", "Inventory", "Recommendation"])
            
            # 1. Search for products
            search_query = intent_data.get("product_type") or "blazer"
            if not search_query or search_query == "None" or search_query == "products":
                # Use a default search that will return products
                search_query = "blazer"
            
            print(f"\n🔍 DEBUG: Intent data: {intent_data}")
            print(f"🔍 DEBUG: Search query: '{search_query}'")
            logger.info(f"🔍 DEBUG: Intent data: {intent_data}")
            logger.info(f"🔍 DEBUG: Search query: '{search_query}'")
            
            products = await self.discovery_agent.search_products(
                query=search_query,
                filters=intent_data.get("attributes", {}),
                user_id=user_id
            )
            
            print(f"✅ DEBUG: Found {len(products)} products")
            logger.info(f"✅ DEBUG: Found {len(products)} products")
            if products:
                print(f"📦 DEBUG: First product: {products[0].get('name', 'N/A')}")
                logger.info(f"📦 DEBUG: First product: {products[0].get('name', 'N/A')}")
            
            # 2. Check inventory for top results
            if products:
                for product in products[:5]:  # Check top 5
                    inventory_info = await self.inventory_agent.check_availability(
                        product_id=product["id"],
                        location=context.get("location", "online")
                    )
                    product["inventory"] = inventory_info
            
            # 3. Get personalized recommendations
            recommendations = await self.recommendation_agent.get_recommendations(
                user_id=user_id,
                current_search=search_query,
                limit=3
            )
            
            # Generate conversational response
            response_message = await self._generate_search_response(
                products=products,
                recommendations=recommendations,
                intent_data=intent_data
            )
        
        # ADD TO CART Intent
        elif intent == "add_to_cart":
            agents_used.extend(["Inventory", "Loyalty"])
            
            # Extract product reference (e.g., "Add 1" means first product)
            product_ref = self._extract_product_reference(intent_data)
            
            # Check inventory
            inventory_info = await self.inventory_agent.check_availability(
                product_id=product_ref,
                location=context.get("location")
            )
            
            if inventory_info["available"]:
                # Apply loyalty discounts
                loyalty_info = await self.loyalty_agent.calculate_discounts(
                    user_id=user_id,
                    product_id=product_ref
                )
                
                response_message = f"✅ Great choice! Added to your cart.\n\n"
                response_message += f"💰 Price: ₹{loyalty_info['final_price']}"
                if loyalty_info.get("discount"):
                    response_message += f" (You saved ₹{loyalty_info['discount']}!)"
                response_message += f"\n\n📦 Available at: {', '.join(inventory_info['locations'])}"
                response_message += f"\n\nReady to checkout or continue shopping?"
            else:
                response_message = "😔 Sorry, this item is currently out of stock. Would you like to see similar alternatives?"
        
        # CHECKOUT Intent
        elif intent == "checkout":
            agents_used.extend(["Payment", "Fulfillment", "Loyalty"])
            
            # Get cart total with discounts
            cart_info = await self.loyalty_agent.get_cart_summary(user_id)
            
            # Prepare payment options
            payment_options = await self.payment_agent.get_payment_methods(user_id)
            
            response_message = f"🛒 Your Cart Summary:\n\n"
            response_message += f"Items: {cart_info['item_count']}\n"
            response_message += f"Subtotal: ₹{cart_info['subtotal']}\n"
            response_message += f"Discount: -₹{cart_info['discount']}\n"
            response_message += f"**Total: ₹{cart_info['total']}**\n\n"
            response_message += f"Payment options: {', '.join(payment_options)}\n"
            response_message += f"Reply 'PAY' to proceed with saved payment method."
        
        # RECOMMENDATION Intent
        elif intent == "recommendation":
            agents_used.append("Recommendation")
            
            recommendations = await self.recommendation_agent.get_smart_recommendations(
                user_id=user_id,
                occasion=intent_data.get("attributes", {}).get("occasion"),
                budget=intent_data.get("budget_range")
            )
            
            response_message = await self._generate_recommendation_response(recommendations)
        
        # DEFAULT - General conversation
        else:
            response_message = await self._generate_conversational_response(
                user_id=user_id,
                message=intent_data
            )
        
        logger.info(f"🎯 DEBUG RETURN: Returning {len(products)} products, intent={intent}")
        
        result = {
            "message": response_message,
            "products": products,
            "recommendations": recommendations,
            "agents_used": agents_used,
            "intent": intent,
            "timestamp": datetime.now().isoformat()
        }
        
        logger.info(f"🎯 DEBUG RESULT: {len(result.get('products', []))} products in result")
        return result
    
    async def _generate_search_response(
        self,
        products: List[Dict],
        recommendations: List[Dict],
        intent_data: Dict
    ) -> str:
        """Generate human-like response for search results"""
        
        if not products:
            return "I couldn't find exact matches, but let me show you some similar options that might interest you! 😊"
        
        response = f"I found {len(products)} great options for you! Here are the top picks:\n\n"
        
        for idx, product in enumerate(products[:5], 1):
            response += f"{idx}. **{product['name']}**\n"
            response += f"   Brand: {product['brand']} | Price: ₹{product['price']}\n"
            if product.get("inventory", {}).get("available"):
                response += f"   ✅ In stock\n"
            else:
                response += f"   ⏳ Limited stock\n"
            response += "\n"
        
        response += "💡 Type 'Add 1' to add first item to cart or ask me for more details!\n"
        
        if recommendations:
            response += f"\n🎯 You might also like: {recommendations[0]['name']}"
        
        return response
    
    async def _generate_recommendation_response(self, recommendations: List[Dict]) -> str:
        """Generate response for recommendations"""
        response = "Based on your style and preferences, I'd recommend:\n\n"
        
        for idx, rec in enumerate(recommendations[:3], 1):
            response += f"{idx}. {rec['name']} - ₹{rec['price']}\n"
            response += f"   Why: {rec.get('reason', 'Popular choice')}\n\n"
        
        return response
    
    async def _generate_conversational_response(self, user_id: str, message: Dict) -> str:
        """Generate natural conversational response"""
        # Use GPT to generate empathetic, sales-oriented response
        return "I'm here to help you find the perfect products! What are you looking for today? 😊"
    
    def _extract_product_reference(self, intent_data: Dict) -> str:
        """Extract product reference from intent (e.g., 'Add 1' -> first product)"""
        # Simplified for demo
        return "product_001"
    
    async def handle_channel_switch(
        self,
        user_id: str,
        from_channel: str,
        to_channel: str
    ) -> Dict:
        """
        Handle seamless context transfer when user switches channels
        (e.g., WhatsApp -> Website)
        """
        
        logger.info(f"🔄 User {user_id} switching from {from_channel} to {to_channel}")
        
        # Retrieve conversation context
        context = self.conversation_history.get(user_id, [])
        
        return {
            "message": f"Welcome back! I see you were browsing on {from_channel}. Let's continue where you left off! 😊",
            "context": context[-5:],  # Last 5 messages
            "channel_switched": True
        }
