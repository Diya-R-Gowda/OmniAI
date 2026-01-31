"""
Product Discovery Agent
Searches across demo website + real e-commerce sites (Myntra, Amazon, Flipkart)
"""

from typing import List, Dict, Optional
import logging
import asyncio
import httpx
from bs4 import BeautifulSoup

from app.config import settings

logger = logging.getLogger(__name__)


class ProductDiscoveryAgent:
    """
    Searches for products across multiple sources:
    1. Internal demo product catalog
    2. Real e-commerce websites (via scraping APIs)
    """
    
    def __init__(self):
        self.http_client = httpx.AsyncClient(timeout=30.0)
        logger.info("🔍 Product Discovery Agent initialized")
    
    async def search_products(
        self,
        query: str,
        filters: Optional[Dict] = None,
        user_id: Optional[str] = None,
        sources: List[str] = ["demo", "myntra", "amazon"]
    ) -> List[Dict]:
        """
        Search for products across all enabled sources
        
        Args:
            query: Search query (e.g., "black blazer")
            filters: Additional filters (color, size, price range, brand)
            user_id: For personalization
            sources: Which sources to search
        
        Returns:
            Aggregated list of products from all sources
        """
        
        logger.info(f"🔎 DEBUG: Searching for query='{query}' (type={type(query)}), filters={filters}, sources={sources}")
        
        # Search all sources in parallel
        tasks = []
        
        if "demo" in sources:
            logger.info(f"🔎 DEBUG: Adding demo catalog search")
            tasks.append(self._search_demo_catalog(query, filters))
        
        if settings.ENABLE_REAL_SCRAPING:
            if "myntra" in sources:
                tasks.append(self._search_myntra(query, filters))
            if "amazon" in sources:
                tasks.append(self._search_amazon(query, filters))
        
        # Execute all searches concurrently
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Merge and deduplicate results
        all_products = []
        for result in results:
            if isinstance(result, list):
                all_products.extend(result)
            elif isinstance(result, Exception):
                logger.error(f"Search error: {result}")
        
        # Sort by relevance and price
        all_products = self._rank_products(all_products, query, user_id)
        
        logger.info(f"✅ Found {len(all_products)} products")
        return all_products[:20]  # Return top 20
    
    async def _search_demo_catalog(self, query: str, filters: Optional[Dict]) -> List[Dict]:
        """Search internal demo product catalog"""
        
        logger.info(f"📚 DEBUG: Demo catalog search with query='{query}'")
        
        # Mock demo products for hackathon
        demo_products = [
            {
                "id": "demo_001",
                "name": "Classic Black Formal Blazer",
                "brand": "OmniStyle",
                "category": "blazers",
                "price": 2999,
                "original_price": 4999,
                "discount": 40,
                "color": "black",
                "sizes": ["S", "M", "L", "XL"],
                "image": "https://placehold.co/300x400/1a1a1a/ffffff?text=Black+Blazer",
                "rating": 4.5,
                "reviews": 234,
                "source": "demo",
                "description": "Premium formal blazer perfect for interviews and business meetings",
                "tags": ["formal", "interview", "business", "premium"]
            },
            {
                "id": "demo_002",
                "name": "Slim Fit Black Blazer",
                "brand": "UrbanTrend",
                "category": "blazers",
                "price": 2499,
                "original_price": 3999,
                "discount": 37,
                "color": "black",
                "sizes": ["S", "M", "L"],
                "image": "https://placehold.co/300x400/1a1a1a/ffffff?text=Slim+Blazer",
                "rating": 4.3,
                "reviews": 189,
                "source": "demo",
                "description": "Modern slim-fit design for a sharp professional look",
                "tags": ["slim-fit", "modern", "formal"]
            },
            {
                "id": "demo_003",
                "name": "Executive Black Blazer",
                "brand": "OmniStyle",
                "category": "blazers",
                "price": 3499,
                "original_price": 5999,
                "discount": 42,
                "color": "black",
                "sizes": ["M", "L", "XL", "XXL"],
                "image": "https://placehold.co/300x400/1a1a1a/ffffff?text=Executive+Blazer",
                "rating": 4.7,
                "reviews": 312,
                "source": "demo",
                "description": "Premium executive blazer with superior fabric quality",
                "tags": ["executive", "premium", "luxury"]
            },
            {
                "id": "demo_004",
                "name": "Casual Black Blazer",
                "brand": "StyleHub",
                "category": "blazers",
                "price": 1999,
                "original_price": 2999,
                "discount": 33,
                "color": "black",
                "sizes": ["S", "M", "L", "XL"],
                "image": "https://placehold.co/300x400/1a1a1a/ffffff?text=Casual+Blazer",
                "rating": 4.1,
                "reviews": 156,
                "source": "demo",
                "description": "Versatile blazer for both casual and semi-formal occasions",
                "tags": ["casual", "versatile", "affordable"]
            },
            {
                "id": "demo_005",
                "name": "Designer Black Velvet Blazer",
                "brand": "LuxeWear",
                "category": "blazers",
                "price": 4999,
                "original_price": 8999,
                "discount": 44,
                "color": "black",
                "sizes": ["M", "L", "XL"],
                "image": "https://placehold.co/300x400/2d2d2d/ffffff?text=Velvet+Blazer",
                "rating": 4.8,
                "reviews": 98,
                "source": "demo",
                "description": "Luxurious velvet blazer for special occasions",
                "tags": ["designer", "velvet", "luxury", "special-occasion"]
            }
        ]
        
        # Simple filtering - match individual words
        query_lower = query.lower()
        query_words = [w for w in query_lower.split() if w not in ['show', 'me', 'find', 'get', 'looking', 'for', 'i', 'want', 'need']]
        
        print(f"📚 DEBUG: Query words extracted: {query_words}")
        
        filtered = []
        for p in demo_products:
            product_text = (p["name"] + " " + p.get("description", "") + " " + " ".join(p["tags"])).lower()
            # Match if ANY query word is in the product
            if any(word in product_text for word in query_words):
                filtered.append(p)
        
        print(f"📚 DEBUG: Filtered {len(filtered)} products from {len(demo_products)}")
        
        # Apply additional filters
        if filters:
            if "color" in filters:
                filtered = [p for p in filtered if p["color"] == filters["color"]]
            if "max_price" in filters:
                filtered = [p for p in filtered if p["price"] <= filters["max_price"]]
        
        return filtered
    
    async def _search_myntra(self, query: str, filters: Optional[Dict]) -> List[Dict]:
        """
        Search Myntra using web scraping
        (In real implementation, use ScraperAPI or Puppeteer)
        """
        
        if not settings.SCRAPER_API_KEY:
            logger.warning("⚠️ Myntra scraping disabled - no API key")
            return self._get_mock_myntra_results(query)
        
        try:
            # Real implementation would use ScraperAPI
            # url = f"https://www.myntra.com/{query.replace(' ', '-')}"
            # response = await self.http_client.get(
            #     "http://api.scraperapi.com",
            #     params={"api_key": settings.SCRAPER_API_KEY, "url": url}
            # )
            # Parse and extract products...
            
            # For hackathon demo, return mock data
            return self._get_mock_myntra_results(query)
            
        except Exception as e:
            logger.error(f"Myntra search failed: {e}")
            return []
    
    def _get_mock_myntra_results(self, query: str) -> List[Dict]:
        """Mock Myntra results for demo"""
        return [
            {
                "id": "myntra_001",
                "name": "Raymond Black Contemporary Blazer",
                "brand": "Raymond",
                "category": "blazers",
                "price": 3199,
                "original_price": 5999,
                "discount": 47,
                "color": "black",
                "sizes": ["38", "40", "42", "44"],
                "image": "https://via.placeholder.com/300x400?text=Raymond+Blazer",
                "rating": 4.6,
                "reviews": 456,
                "source": "myntra",
                "url": "https://www.myntra.com/blazers/raymond/...",
                "description": "Contemporary fit blazer from Raymond",
                "tags": ["formal", "premium", "raymond"]
            },
            {
                "id": "myntra_002",
                "name": "Blackberrys Black Slim Fit Blazer",
                "brand": "Blackberrys",
                "category": "blazers",
                "price": 3499,
                "original_price": 6999,
                "discount": 50,
                "color": "black",
                "sizes": ["38", "40", "42"],
                "image": "https://via.placeholder.com/300x400?text=Blackberrys",
                "rating": 4.4,
                "reviews": 289,
                "source": "myntra",
                "url": "https://www.myntra.com/blazers/blackberrys/...",
                "description": "Slim fit formal blazer for professionals",
                "tags": ["formal", "slim-fit", "blackberrys"]
            }
        ]
    
    async def _search_amazon(self, query: str, filters: Optional[Dict]) -> List[Dict]:
        """Search Amazon (mock for demo)"""
        return [
            {
                "id": "amazon_001",
                "name": "Peter England Black Formal Blazer",
                "brand": "Peter England",
                "category": "blazers",
                "price": 2799,
                "original_price": 4999,
                "discount": 44,
                "color": "black",
                "sizes": ["38", "40", "42", "44", "46"],
                "image": "https://via.placeholder.com/300x400?text=Peter+England",
                "rating": 4.2,
                "reviews": 523,
                "source": "amazon",
                "url": "https://www.amazon.in/dp/...",
                "description": "Classic formal blazer with comfortable fit",
                "tags": ["formal", "peter-england", "amazon"]
            }
        ]
    
    def _rank_products(self, products: List[Dict], query: str, user_id: Optional[str]) -> List[Dict]:
        """
        Rank products by relevance, price, ratings, and user preferences
        """
        
        # Simple ranking algorithm
        # In production: ML-based personalization
        
        for product in products:
            score = 0
            
            # Relevance score
            query_words = query.lower().split()
            name_words = product["name"].lower().split()
            relevance = len(set(query_words) & set(name_words))
            score += relevance * 10
            
            # Rating score
            score += product.get("rating", 0) * 5
            
            # Discount score
            score += product.get("discount", 0) * 0.5
            
            # Source priority (demo first for hackathon)
            if product["source"] == "demo":
                score += 20
            
            product["_score"] = score
        
        # Sort by score
        products.sort(key=lambda x: x.get("_score", 0), reverse=True)
        
        return products
    
    async def get_product_details(self, product_id: str, source: str) -> Optional[Dict]:
        """Get detailed information about a specific product"""
        
        # In production: fetch from appropriate source
        # For demo: return from mock data
        
        return {
            "id": product_id,
            "name": "Product Name",
            "detailed_description": "Full product description...",
            "specifications": {},
            "images": [],
            "available_sizes": [],
            "reviews": []
        }
    
    async def close(self):
        """Cleanup HTTP client"""
        await self.http_client.aclose()
