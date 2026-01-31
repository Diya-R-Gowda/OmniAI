"""
Analytics API Router - Business Intelligence Dashboard
"""

from fastapi import APIRouter
from datetime import datetime, timedelta
import random

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard_metrics():
    """
    Get real-time business metrics for dashboard
    """
    
    return {
        "timestamp": datetime.now().isoformat(),
        "metrics": {
            "active_customers": random.randint(40, 60),
            "total_conversations_today": random.randint(150, 200),
            "conversion_rate": round(random.uniform(12, 18), 2),
            "average_order_value": random.randint(2500, 3500),
            "revenue_today": random.randint(40000, 60000)
        },
        "trending_searches": [
            {"query": "black blazer", "count": 47, "trend": "+12%"},
            {"query": "formal shirt", "count": 34, "trend": "+8%"},
            {"query": "trousers", "count": 28, "trend": "+5%"},
            {"query": "shoes", "count": 22, "trend": "-2%"}
        ],
        "agent_performance": [
            {"agent": "Product Discovery", "tasks_completed": 142, "avg_response_time": "1.2s"},
            {"agent": "Recommendation", "tasks_completed": 98, "avg_response_time": "0.8s"},
            {"agent": "Inventory", "tasks_completed": 76, "avg_response_time": "0.5s"},
            {"agent": "Payment", "tasks_completed": 34, "avg_response_time": "2.1s"}
        ]
    }


@router.get("/inventory-insights")
async def get_inventory_insights():
    """
    Get inventory insights - what customers want vs what's in stock
    """
    
    return {
        "low_stock_alerts": [
            {
                "product_id": "demo_001",
                "product_name": "Classic Black Blazer",
                "current_stock": 8,
                "demand_last_7_days": 34,
                "recommendation": "Restock urgently - High demand"
            },
            {
                "product_id": "demo_003",
                "product_name": "Executive Blazer",
                "current_stock": 12,
                "demand_last_7_days": 28,
                "recommendation": "Monitor closely"
            }
        ],
        "missing_inventory": [
            {
                "search_query": "navy blue blazer",
                "search_count": 23,
                "potential_revenue": 68970,
                "recommendation": "Stock navy blue blazers - High interest"
            },
            {
                "search_query": "slim fit blazer size XXL",
                "search_count": 15,
                "potential_revenue": 44985,
                "recommendation": "Expand size range to include XXL"
            }
        ],
        "top_performers": [
            {
                "product_id": "demo_001",
                "product_name": "Classic Black Blazer",
                "sales": 47,
                "revenue": 140953
            }
        ]
    }


@router.get("/customer-insights")
async def get_customer_insights():
    """
    Get customer behavior insights
    """
    
    return {
        "shopping_patterns": {
            "peak_hours": ["11:00-13:00", "18:00-21:00"],
            "avg_session_duration": "8m 34s",
            "most_active_channel": "WhatsApp (62%)"
        },
        "popular_categories": [
            {"category": "Formal Wear", "percentage": 45},
            {"category": "Casual Wear", "percentage": 28},
            {"category": "Accessories", "percentage": 18},
            {"category": "Footwear", "percentage": 9}
        ],
        "cart_abandonment": {
            "rate": 28,
            "main_reasons": [
                "High shipping cost (42%)",
                "Found better price elsewhere (25%)",
                "Decided to browse more (33%)"
            ]
        }
    }


@router.get("/revenue-impact")
async def get_revenue_impact():
    """
    Get AI agent's revenue impact
    """
    
    return {
        "comparison": {
            "before_ai": {
                "avg_order_value": 2100,
                "conversion_rate": 8.5,
                "daily_revenue": 17850
            },
            "after_ai": {
                "avg_order_value": 3200,
                "conversion_rate": 15.2,
                "daily_revenue": 48640
            },
            "improvement": {
                "aov_increase": "52%",
                "conversion_increase": "79%",
                "revenue_increase": "173%"
            }
        },
        "ai_contributions": [
            {"feature": "Personalized Recommendations", "revenue_attributed": 18560},
            {"feature": "Smart Upselling", "revenue_attributed": 12340},
            {"feature": "Outfit Suggestions", "revenue_attributed": 8940},
            {"feature": "Abandoned Cart Recovery", "revenue_attributed": 6800}
        ]
    }
