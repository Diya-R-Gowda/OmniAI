"""
Inventory Agent
Checks real-time stock across warehouses and physical stores
"""

from typing import Dict, List, Optional
import logging
from datetime import datetime, timedelta
import random

logger = logging.getLogger(__name__)


class InventoryAgent:
    """
    Manages inventory checks across multiple locations:
    - Online warehouse
    - Physical store locations
    - Provides ship-to-home, click-collect, in-store options
    """
    
    def __init__(self):
        # Mock store locations
        self.store_locations = [
            {
                "id": "store_001",
                "name": "Mumbai - Bandra Store",
                "address": "Linking Road, Bandra West, Mumbai",
                "type": "flagship",
                "coordinates": {"lat": 19.0596, "lon": 72.8295}
            },
            {
                "id": "store_002",
                "name": "Delhi - Connaught Place",
                "address": "Connaught Place, New Delhi",
                "type": "standard",
                "coordinates": {"lat": 28.6315, "lon": 77.2167}
            },
            {
                "id": "store_003",
                "name": "Bangalore - Indiranagar",
                "address": "100 Feet Road, Indiranagar, Bangalore",
                "type": "standard",
                "coordinates": {"lat": 12.9716, "lon": 77.5946}
            },
            {
                "id": "warehouse_001",
                "name": "Central Warehouse",
                "address": "Pune, Maharashtra",
                "type": "warehouse",
                "coordinates": {"lat": 18.5204, "lon": 73.8567}
            }
        ]
        
        # Mock inventory data
        self.inventory_db: Dict[str, Dict] = {}
        self._initialize_mock_inventory()
        
        logger.info("📦 Inventory Agent initialized with 4 locations")
    
    def _initialize_mock_inventory(self):
        """Initialize mock inventory for demo"""
        
        products = ["demo_001", "demo_002", "demo_003", "demo_004", "demo_005",
                   "myntra_001", "myntra_002", "amazon_001"]
        
        for product_id in products:
            self.inventory_db[product_id] = {}
            
            for location in self.store_locations:
                # Random stock levels
                stock = random.randint(0, 50)
                self.inventory_db[product_id][location["id"]] = {
                    "quantity": stock,
                    "sizes": {
                        "S": random.randint(0, 10),
                        "M": random.randint(0, 15),
                        "L": random.randint(0, 12),
                        "XL": random.randint(0, 8)
                    },
                    "last_updated": datetime.now().isoformat(),
                    "reserved": random.randint(0, 5)
                }
    
    async def check_availability(
        self,
        product_id: str,
        location: Optional[str] = None,
        size: Optional[str] = None
    ) -> Dict:
        """
        Check product availability across locations
        
        Args:
            product_id: Product identifier
            location: Specific location (optional, checks all if None)
            size: Specific size (optional)
        
        Returns:
            Availability information with locations and stock levels
        """
        
        logger.info(f"🔍 Checking availability for {product_id}")
        
        if product_id not in self.inventory_db:
            return {
                "available": False,
                "message": "Product not found in inventory",
                "locations": []
            }
        
        inventory = self.inventory_db[product_id]
        available_locations = []
        total_stock = 0
        
        for loc_id, stock_info in inventory.items():
            location_data = next((l for l in self.store_locations if l["id"] == loc_id), None)
            
            if not location_data:
                continue
            
            available_qty = stock_info["quantity"] - stock_info["reserved"]
            
            if size:
                available_qty = stock_info["sizes"].get(size, 0)
            
            if available_qty > 0:
                available_locations.append({
                    "location_id": loc_id,
                    "location_name": location_data["name"],
                    "address": location_data["address"],
                    "type": location_data["type"],
                    "quantity": available_qty,
                    "sizes_available": [s for s, q in stock_info["sizes"].items() if q > 0],
                    "delivery_options": self._get_delivery_options(location_data)
                })
                total_stock += available_qty
        
        return {
            "available": total_stock > 0,
            "total_stock": total_stock,
            "locations": available_locations,
            "delivery_estimate": self._calculate_delivery_time(available_locations)
        }
    
    def _get_delivery_options(self, location: Dict) -> List[str]:
        """Get available delivery/pickup options for a location"""
        
        options = []
        
        if location["type"] == "warehouse":
            options.extend(["ship-to-home", "express-delivery"])
        elif location["type"] in ["flagship", "standard"]:
            options.extend(["click-and-collect", "in-store-pickup", "try-in-store"])
        
        return options
    
    def _calculate_delivery_time(self, locations: List[Dict]) -> Dict:
        """Calculate estimated delivery times"""
        
        if not locations:
            return {"available": False}
        
        # Check if warehouse available (fastest shipping)
        has_warehouse = any(loc for loc in locations if "warehouse" in loc.get("type", ""))
        
        if has_warehouse:
            return {
                "standard": "3-5 business days",
                "express": "1-2 business days",
                "same_day": "Available in select areas"
            }
        else:
            return {
                "store_pickup": "Available today",
                "ship_from_store": "2-4 business days"
            }
    
    async def reserve_product(
        self,
        product_id: str,
        location_id: str,
        quantity: int = 1,
        size: Optional[str] = None,
        user_id: Optional[str] = None
    ) -> Dict:
        """
        Reserve product for purchase (holds for 15 minutes)
        """
        
        if product_id not in self.inventory_db:
            return {"success": False, "message": "Product not found"}
        
        if location_id not in self.inventory_db[product_id]:
            return {"success": False, "message": "Location not found"}
        
        stock_info = self.inventory_db[product_id][location_id]
        available = stock_info["quantity"] - stock_info["reserved"]
        
        if size:
            available = stock_info["sizes"].get(size, 0)
        
        if available >= quantity:
            # Reserve the items
            stock_info["reserved"] += quantity
            
            reservation_id = f"RES_{product_id}_{location_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}"
            
            logger.info(f"✅ Reserved {quantity}x {product_id} at {location_id}")
            
            return {
                "success": True,
                "reservation_id": reservation_id,
                "expires_at": (datetime.now() + timedelta(minutes=15)).isoformat(),
                "message": f"Reserved for 15 minutes"
            }
        else:
            return {
                "success": False,
                "message": f"Insufficient stock. Only {available} available"
            }
    
    async def find_nearest_store(
        self,
        user_location: Dict[str, float],
        product_id: str
    ) -> Optional[Dict]:
        """
        Find nearest store with product in stock
        
        Args:
            user_location: {"lat": ..., "lon": ...}
            product_id: Product to find
        
        Returns:
            Nearest store information
        """
        
        if product_id not in self.inventory_db:
            return None
        
        # Calculate distances (simplified Haversine)
        stores_with_stock = []
        
        for location in self.store_locations:
            if location["type"] == "warehouse":
                continue  # Skip warehouses
            
            loc_id = location["id"]
            if loc_id in self.inventory_db[product_id]:
                stock = self.inventory_db[product_id][loc_id]["quantity"]
                if stock > 0:
                    # Calculate distance (simplified)
                    distance = self._calculate_distance(
                        user_location,
                        location["coordinates"]
                    )
                    
                    stores_with_stock.append({
                        "location": location,
                        "distance_km": distance,
                        "stock": stock
                    })
        
        if not stores_with_stock:
            return None
        
        # Sort by distance
        stores_with_stock.sort(key=lambda x: x["distance_km"])
        
        nearest = stores_with_stock[0]
        return {
            "store": nearest["location"],
            "distance_km": nearest["distance_km"],
            "stock_available": nearest["stock"],
            "estimated_travel_time": f"{int(nearest['distance_km'] / 30 * 60)} minutes"
        }
    
    def _calculate_distance(self, loc1: Dict, loc2: Dict) -> float:
        """Calculate distance between two coordinates (simplified)"""
        # Simplified distance calculation for demo
        lat_diff = abs(loc1["lat"] - loc2["lat"])
        lon_diff = abs(loc1["lon"] - loc2["lon"])
        return ((lat_diff ** 2 + lon_diff ** 2) ** 0.5) * 111  # Approx km per degree
    
    async def get_low_stock_alerts(self, threshold: int = 10) -> List[Dict]:
        """
        Get products with low stock (for business dashboard)
        """
        
        alerts = []
        
        for product_id, locations in self.inventory_db.items():
            total_stock = sum(loc["quantity"] for loc in locations.values())
            
            if total_stock < threshold:
                alerts.append({
                    "product_id": product_id,
                    "total_stock": total_stock,
                    "status": "critical" if total_stock < 5 else "low",
                    "locations": [
                        {
                            "location_id": loc_id,
                            "quantity": loc["quantity"]
                        }
                        for loc_id, loc in locations.items()
                    ]
                })
        
        return alerts
    
    async def update_stock(
        self,
        product_id: str,
        location_id: str,
        quantity_change: int,
        reason: str = "sale"
    ) -> Dict:
        """
        Update stock levels (after sale, restocking, etc.)
        """
        
        if product_id not in self.inventory_db:
            return {"success": False, "message": "Product not found"}
        
        if location_id not in self.inventory_db[product_id]:
            return {"success": False, "message": "Location not found"}
        
        stock_info = self.inventory_db[product_id][location_id]
        stock_info["quantity"] += quantity_change
        stock_info["last_updated"] = datetime.now().isoformat()
        
        logger.info(f"📊 Updated stock for {product_id} at {location_id}: {quantity_change:+d}")
        
        return {
            "success": True,
            "new_quantity": stock_info["quantity"],
            "reason": reason
        }
