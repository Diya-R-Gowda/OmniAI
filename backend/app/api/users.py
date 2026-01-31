"""
Users API Router
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from app.agents.loyalty import LoyaltyAgent
from app.agents.recommendation import RecommendationAgent

router = APIRouter()

loyalty_agent = LoyaltyAgent()
recommendation_agent = RecommendationAgent()


@router.get("/{user_id}/profile")
async def get_user_profile(user_id: str):
    """
    Get user profile with loyalty info
    """
    
    loyalty_info = loyalty_agent._get_user_loyalty(user_id)
    tier_benefits = await loyalty_agent.get_tier_benefits(user_id)
    
    return {
        "user_id": user_id,
        "name": f"User {user_id[-4:]}",
        "loyalty": {
            "points": loyalty_info["points"],
            "tier": loyalty_info["tier"],
            "total_orders": loyalty_info["total_orders"]
        },
        "tier_benefits": tier_benefits
    }


@router.get("/{user_id}/recommendations")
async def get_user_recommendations(user_id: str, limit: int = 5):
    """
    Get personalized recommendations for user
    """
    
    recommendations = await recommendation_agent.get_recommendations(
        user_id=user_id,
        limit=limit
    )
    
    return {
        "user_id": user_id,
        "recommendations": recommendations
    }


@router.get("/{user_id}/offers")
async def get_user_offers(user_id: str):
    """
    Get personalized offers
    """
    
    offers = await loyalty_agent.get_personalized_offers(user_id)
    
    return {
        "user_id": user_id,
        "offers": offers
    }


@router.get("/{user_id}/orders")
async def get_user_orders(user_id: str):
    """
    Get user's order history
    """
    
    # Mock order history
    return {
        "user_id": user_id,
        "orders": [
            {
                "order_id": "ORD001",
                "date": "2025-11-20",
                "total": 8997,
                "status": "delivered",
                "items_count": 3
            },
            {
                "order_id": "ORD002",
                "date": "2025-10-15",
                "total": 2999,
                "status": "delivered",
                "items_count": 1
            }
        ]
    }
