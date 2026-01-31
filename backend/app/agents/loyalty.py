"""
Loyalty and Offers Agent
Manages loyalty points, coupons, and personalized offers
"""

from typing import Dict, List, Optional
import logging
from datetime import datetime, timedelta
import random

logger = logging.getLogger(__name__)


class LoyaltyAgent:
    """
    Handles:
    - Loyalty points calculation and redemption
    - Coupon code validation
    - Personalized offers
    - Tier-based benefits
    """
    
    def __init__(self):
        # Mock user loyalty data
        self.user_loyalty: Dict[str, Dict] = {}
        
        # Available coupons
        self.active_coupons = {
            "WELCOME10": {
                "discount_percent": 10,
                "min_order": 999,
                "valid_until": "2025-12-31",
                "description": "10% off on orders above ₹999"
            },
            "FIRST500": {
                "discount_fixed": 500,
                "min_order": 2999,
                "valid_until": "2025-12-31",
                "first_order_only": True,
                "description": "₹500 off on first order above ₹2999"
            },
            "FESTIVE25": {
                "discount_percent": 25,
                "min_order": 1999,
                "max_discount": 1000,
                "valid_until": "2025-12-31",
                "description": "25% off (max ₹1000) on orders above ₹1999"
            },
            "FREESHIP": {
                "free_shipping": True,
                "min_order": 599,
                "valid_until": "2025-12-31",
                "description": "Free shipping on orders above ₹599"
            }
        }
        
        # Loyalty tiers
        self.loyalty_tiers = {
            "bronze": {"min_points": 0, "discount": 0, "benefits": []},
            "silver": {"min_points": 1000, "discount": 5, "benefits": ["Free shipping", "Early sale access"]},
            "gold": {"min_points": 5000, "discount": 10, "benefits": ["Free shipping", "Priority support", "Birthday rewards"]},
            "platinum": {"min_points": 10000, "discount": 15, "benefits": ["Free shipping", "Priority support", "Exclusive deals", "Free returns"]}
        }
        
        logger.info("🎁 Loyalty and Offers Agent initialized")
    
    async def calculate_discounts(
        self,
        user_id: str,
        product_id: str,
        quantity: int = 1,
        coupon_code: Optional[str] = None
    ) -> Dict:
        """
        Calculate all applicable discounts for a purchase
        """
        
        logger.info(f"💰 Calculating discounts for user {user_id}")
        
        # Get product price (mock)
        base_price = 2999  # Replace with actual product lookup
        subtotal = base_price * quantity
        
        # Get user loyalty info
        loyalty_info = self._get_user_loyalty(user_id)
        tier = loyalty_info["tier"]
        
        discounts = {
            "subtotal": subtotal,
            "discounts": [],
            "loyalty_discount": 0,
            "coupon_discount": 0,
            "total_discount": 0,
            "final_price": subtotal,
            "points_earned": 0
        }
        
        # 1. Loyalty tier discount
        tier_discount_percent = self.loyalty_tiers[tier]["discount"]
        if tier_discount_percent > 0:
            loyalty_discount = subtotal * (tier_discount_percent / 100)
            discounts["loyalty_discount"] = round(loyalty_discount, 2)
            discounts["discounts"].append({
                "type": "loyalty_tier",
                "description": f"{tier.capitalize()} member discount ({tier_discount_percent}%)",
                "amount": round(loyalty_discount, 2)
            })
        
        # 2. Coupon discount
        if coupon_code:
            coupon_result = await self.validate_coupon(user_id, coupon_code, subtotal)
            if coupon_result["valid"]:
                coupon_discount = coupon_result["discount_amount"]
                discounts["coupon_discount"] = coupon_discount
                discounts["discounts"].append({
                    "type": "coupon",
                    "code": coupon_code,
                    "description": coupon_result["description"],
                    "amount": coupon_discount
                })
        
        # Calculate final price
        total_discount = discounts["loyalty_discount"] + discounts["coupon_discount"]
        discounts["total_discount"] = round(total_discount, 2)
        discounts["final_price"] = round(subtotal - total_discount, 2)
        
        # Calculate points to be earned (1 point per ₹10 spent)
        discounts["points_earned"] = int(discounts["final_price"] / 10)
        
        return discounts
    
    async def validate_coupon(
        self,
        user_id: str,
        coupon_code: str,
        order_value: float
    ) -> Dict:
        """
        Validate and calculate coupon discount
        """
        
        coupon_code = coupon_code.upper()
        
        if coupon_code not in self.active_coupons:
            return {
                "valid": False,
                "message": "Invalid coupon code"
            }
        
        coupon = self.active_coupons[coupon_code]
        
        # Check minimum order value
        if "min_order" in coupon and order_value < coupon["min_order"]:
            return {
                "valid": False,
                "message": f"Minimum order value ₹{coupon['min_order']} required"
            }
        
        # Check first order only
        if coupon.get("first_order_only"):
            loyalty_info = self._get_user_loyalty(user_id)
            if loyalty_info["total_orders"] > 0:
                return {
                    "valid": False,
                    "message": "This coupon is for first-time customers only"
                }
        
        # Check validity date
        if datetime.fromisoformat(coupon["valid_until"]) < datetime.now():
            return {
                "valid": False,
                "message": "Coupon has expired"
            }
        
        # Calculate discount
        discount_amount = 0
        
        if "discount_percent" in coupon:
            discount_amount = order_value * (coupon["discount_percent"] / 100)
            if "max_discount" in coupon:
                discount_amount = min(discount_amount, coupon["max_discount"])
        
        elif "discount_fixed" in coupon:
            discount_amount = coupon["discount_fixed"]
        
        return {
            "valid": True,
            "discount_amount": round(discount_amount, 2),
            "description": coupon["description"],
            "coupon_code": coupon_code
        }
    
    async def get_personalized_offers(self, user_id: str) -> List[Dict]:
        """
        Get personalized offers based on user behavior
        """
        
        loyalty_info = self._get_user_loyalty(user_id)
        
        offers = []
        
        # Birthday offer
        # if self._is_user_birthday(user_id):
        #     offers.append({
        #         "id": "birthday_offer",
        #         "title": "🎂 Happy Birthday!",
        #         "description": "Enjoy 20% off on your birthday",
        #         "code": "BDAY20",
        #         "valid_until": str((datetime.now() + timedelta(days=7)).date())
        #     })
        
        # Comeback offer (if user hasn't shopped in 30 days)
        days_since_last_order = (datetime.now() - datetime.fromisoformat(loyalty_info["last_order_date"])).days
        if days_since_last_order > 30:
            offers.append({
                "id": "comeback_offer",
                "title": "We Miss You! 💙",
                "description": "15% off on your next purchase",
                "code": "COMEBACK15",
                "valid_until": str((datetime.now() + timedelta(days=14)).date())
            })
        
        # Cart abandonment offer
        # if user has abandoned cart
        # offers.append(...)
        
        # Tier upgrade offer
        current_tier = loyalty_info["tier"]
        next_tier = self._get_next_tier(current_tier)
        if next_tier:
            points_needed = self.loyalty_tiers[next_tier]["min_points"] - loyalty_info["points"]
            if points_needed < 500:
                offers.append({
                    "id": "tier_upgrade",
                    "title": f"Almost {next_tier.capitalize()}! ⭐",
                    "description": f"Just {points_needed} points away. Shop now!",
                    "code": None
                })
        
        return offers
    
    async def redeem_points(
        self,
        user_id: str,
        points: int
    ) -> Dict:
        """
        Redeem loyalty points for discount
        """
        
        loyalty_info = self._get_user_loyalty(user_id)
        
        if loyalty_info["points"] < points:
            return {
                "success": False,
                "message": f"Insufficient points. You have {loyalty_info['points']} points."
            }
        
        # Conversion: 100 points = ₹10
        discount_value = points / 10
        
        # Deduct points
        self.user_loyalty[user_id]["points"] -= points
        
        logger.info(f"✅ Redeemed {points} points for user {user_id}")
        
        return {
            "success": True,
            "points_redeemed": points,
            "discount_value": discount_value,
            "remaining_points": self.user_loyalty[user_id]["points"],
            "message": f"₹{discount_value} discount applied!"
        }
    
    async def add_points(
        self,
        user_id: str,
        points: int,
        transaction_id: str
    ):
        """
        Add loyalty points after successful purchase
        """
        
        loyalty_info = self._get_user_loyalty(user_id)
        self.user_loyalty[user_id]["points"] += points
        self.user_loyalty[user_id]["total_orders"] += 1
        self.user_loyalty[user_id]["last_order_date"] = datetime.now().isoformat()
        
        # Check tier upgrade
        new_tier = self._calculate_tier(self.user_loyalty[user_id]["points"])
        old_tier = loyalty_info["tier"]
        
        if new_tier != old_tier:
            self.user_loyalty[user_id]["tier"] = new_tier
            logger.info(f"🎉 User {user_id} upgraded to {new_tier}!")
            
            # Send tier upgrade notification
            return {
                "tier_upgraded": True,
                "new_tier": new_tier,
                "benefits": self.loyalty_tiers[new_tier]["benefits"]
            }
        
        logger.info(f"➕ Added {points} points to user {user_id}")
        return {"tier_upgraded": False}
    
    async def get_cart_summary(self, user_id: str) -> Dict:
        """
        Get cart summary with all discounts applied
        """
        
        # Mock cart data
        return {
            "item_count": 3,
            "subtotal": 8997,
            "discount": 899,
            "shipping": 0,
            "total": 8098,
            "loyalty_points_earned": 809,
            "tier": self._get_user_loyalty(user_id)["tier"]
        }
    
    def _get_user_loyalty(self, user_id: str) -> Dict:
        """Get or create user loyalty profile"""
        
        if user_id not in self.user_loyalty:
            self.user_loyalty[user_id] = {
                "user_id": user_id,
                "points": random.randint(100, 3000),  # Mock initial points
                "tier": "bronze",
                "total_orders": random.randint(0, 5),
                "total_spent": 0,
                "joined_date": datetime.now().isoformat(),
                "last_order_date": (datetime.now() - timedelta(days=random.randint(1, 60))).isoformat()
            }
            
            # Calculate tier based on points
            self.user_loyalty[user_id]["tier"] = self._calculate_tier(
                self.user_loyalty[user_id]["points"]
            )
        
        return self.user_loyalty[user_id]
    
    def _calculate_tier(self, points: int) -> str:
        """Calculate loyalty tier based on points"""
        
        if points >= 10000:
            return "platinum"
        elif points >= 5000:
            return "gold"
        elif points >= 1000:
            return "silver"
        else:
            return "bronze"
    
    def _get_next_tier(self, current_tier: str) -> Optional[str]:
        """Get next loyalty tier"""
        
        tier_order = ["bronze", "silver", "gold", "platinum"]
        current_index = tier_order.index(current_tier)
        
        if current_index < len(tier_order) - 1:
            return tier_order[current_index + 1]
        
        return None
    
    async def get_tier_benefits(self, user_id: str) -> Dict:
        """Get user's tier benefits"""
        
        loyalty_info = self._get_user_loyalty(user_id)
        tier = loyalty_info["tier"]
        
        return {
            "tier": tier,
            "points": loyalty_info["points"],
            "discount_percent": self.loyalty_tiers[tier]["discount"],
            "benefits": self.loyalty_tiers[tier]["benefits"],
            "next_tier": self._get_next_tier(tier)
        }
