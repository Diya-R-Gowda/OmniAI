"""
Cart API Router
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

# Mock cart storage (use Redis in production)
carts = {}


class CartItem(BaseModel):
    product_id: str
    quantity: int = 1
    size: Optional[str] = None
    color: Optional[str] = None


class AddToCartRequest(BaseModel):
    user_id: str
    item: CartItem


@router.post("/add")
async def add_to_cart(request: AddToCartRequest):
    """
    Add item to cart
    """
    
    user_id = request.user_id
    
    if user_id not in carts:
        carts[user_id] = []
    
    # Check if item already exists
    existing_item = next(
        (item for item in carts[user_id] if item["product_id"] == request.item.product_id),
        None
    )
    
    if existing_item:
        existing_item["quantity"] += request.item.quantity
    else:
        carts[user_id].append(request.item.dict())
    
    return {
        "success": True,
        "message": "Item added to cart",
        "cart_count": len(carts[user_id])
    }


@router.get("/{user_id}")
async def get_cart(user_id: str):
    """
    Get user's cart
    """
    
    cart_items = carts.get(user_id, [])
    
    # Calculate total
    total = sum(item.get("quantity", 1) * 2999 for item in cart_items)  # Mock price
    
    return {
        "user_id": user_id,
        "items": cart_items,
        "item_count": len(cart_items),
        "total": total
    }


@router.delete("/{user_id}/item/{product_id}")
async def remove_from_cart(user_id: str, product_id: str):
    """
    Remove item from cart
    """
    
    if user_id not in carts:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    carts[user_id] = [
        item for item in carts[user_id]
        if item["product_id"] != product_id
    ]
    
    return {
        "success": True,
        "message": "Item removed from cart"
    }


@router.delete("/{user_id}/clear")
async def clear_cart(user_id: str):
    """
    Clear entire cart
    """
    
    if user_id in carts:
        carts[user_id] = []
    
    return {
        "success": True,
        "message": "Cart cleared"
    }
