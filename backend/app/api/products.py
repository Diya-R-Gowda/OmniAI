"""
Products API Router
"""

from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from pydantic import BaseModel

from app.agents.discovery import ProductDiscoveryAgent
from app.agents.inventory import InventoryAgent

router = APIRouter()

# Initialize agents
discovery_agent = ProductDiscoveryAgent()
inventory_agent = InventoryAgent()


class ProductSearchRequest(BaseModel):
    query: str
    filters: Optional[dict] = None
    sources: List[str] = ["demo", "myntra", "amazon"]


@router.get("/search")
async def search_products(
    q: str = Query(..., description="Search query"),
    color: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    brand: Optional[str] = None
):
    """
    Search for products across all sources
    """
    
    filters = {}
    if color:
        filters["color"] = color
    if max_price:
        filters["max_price"] = max_price
    if min_price:
        filters["min_price"] = min_price
    if brand:
        filters["brand"] = brand
    
    products = await discovery_agent.search_products(
        query=q,
        filters=filters if filters else None
    )
    
    return {
        "success": True,
        "query": q,
        "count": len(products),
        "products": products
    }


@router.get("/{product_id}")
async def get_product_details(product_id: str):
    """
    Get detailed information about a product
    """
    
    # Mock product details
    return {
        "id": product_id,
        "name": "Classic Black Formal Blazer",
        "brand": "OmniStyle",
        "price": 2999,
        "original_price": 4999,
        "discount": 40,
        "description": "Premium formal blazer perfect for interviews and business meetings",
        "images": [
            "https://via.placeholder.com/600x800?text=Black+Blazer+Front",
            "https://via.placeholder.com/600x800?text=Black+Blazer+Back",
            "https://via.placeholder.com/600x800?text=Black+Blazer+Detail"
        ],
        "sizes": ["S", "M", "L", "XL"],
        "rating": 4.5,
        "reviews_count": 234,
        "specifications": {
            "Material": "Premium Cotton Blend",
            "Fit": "Regular",
            "Pattern": "Solid",
            "Occasion": "Formal",
            "Care": "Dry Clean Only"
        }
    }


@router.get("/{product_id}/availability")
async def check_product_availability(product_id: str, size: Optional[str] = None):
    """
    Check product availability across locations
    """
    
    availability = await inventory_agent.check_availability(
        product_id=product_id,
        size=size
    )
    
    return availability


@router.get("/{product_id}/similar")
async def get_similar_products(product_id: str, limit: int = 5):
    """
    Get similar products
    """
    
    # Mock similar products
    return {
        "product_id": product_id,
        "similar_products": [
            {
                "id": "sim_001",
                "name": "Modern Fit Black Blazer",
                "brand": "StyleHub",
                "price": 2799,
                "image": "https://via.placeholder.com/300x400?text=Similar+1",
                "similarity_score": 0.92
            },
            {
                "id": "sim_002",
                "name": "Executive Black Blazer",
                "brand": "FormalWear",
                "price": 3199,
                "image": "https://via.placeholder.com/300x400?text=Similar+2",
                "similarity_score": 0.88
            }
        ]
    }
