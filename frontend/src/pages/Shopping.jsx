import { useState, useEffect } from 'react'
import { Search, ShoppingCart, Heart } from 'lucide-react'
import axios from 'axios'

export default function Shopping() {
  const [searchQuery, setSearchQuery] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [cart, setCart] = useState([])
  
  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    
    setLoading(true)
    try {
      const response = await axios.get('/api/products/search', {
        params: { q: searchQuery }
      })
      setProducts(response.data.products || [])
    } catch (error) {
      console.error('Search error:', error)
    }
    setLoading(false)
  }
  
  const addToCart = async (product) => {
    try {
      await axios.post('/api/cart/add', {
        user_id: 'demo_user',
        item: {
          product_id: product.id,
          quantity: 1
        }
      })
      setCart([...cart, product])
      alert('✅ Added to cart!')
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }
  
  // Load demo products on mount
  useEffect(() => {
    setSearchQuery('black blazer')
    const fetchProducts = async () => {
      try {
        const response = await axios.get('/api/products/search', {
          params: { q: 'blazer' }
        })
        setProducts(response.data.products || [])
      } catch (error) {
        console.error('Error:', error)
      }
    }
    fetchProducts()
  }, [])
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-lg shadow-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">AI-Powered Shopping</h1>
        <p className="text-primary-100">
          Search across demo catalog + real e-commerce sites (Myntra, Amazon)
        </p>
      </div>
      
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for products (e.g., black blazer, formal shirt)..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Search
        </button>
      </form>
      
      {/* Cart Badge */}
      {cart.length > 0 && (
        <div className="fixed top-20 right-8 bg-white rounded-lg shadow-lg p-4 z-50">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5 text-primary-600" />
            <span className="font-medium">{cart.length} items in cart</span>
          </div>
        </div>
      )}
      
      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      )}
      
      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
        ))}
      </div>
      
      {/* Empty State */}
      {!loading && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">
            No products found. Try searching for something!
          </p>
        </div>
      )}
    </div>
  )
}

function ProductCard({ product, onAddToCart }) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow overflow-hidden group">
      {/* Image */}
      <div className="relative h-64 bg-gray-200 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.discount && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-bold">
            {product.discount}% OFF
          </div>
        )}
        <button className="absolute top-2 left-2 p-2 bg-white rounded-full hover:bg-red-50 transition-colors">
          <Heart className="h-5 w-5 text-gray-600 hover:text-red-500" />
        </button>
      </div>
      
      {/* Content */}
      <div className="p-4">
        {/* Source Badge */}
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs px-2 py-1 rounded-full ${
            product.source === 'demo' ? 'bg-blue-100 text-blue-700' :
            product.source === 'myntra' ? 'bg-pink-100 text-pink-700' :
            'bg-yellow-100 text-yellow-700'
          }`}>
            {product.source === 'demo' ? '🏪 Demo' :
             product.source === 'myntra' ? '🛍️ Myntra' :
             '📦 Amazon'}
          </span>
          <div className="flex items-center space-x-1">
            <span className="text-yellow-400">★</span>
            <span className="text-sm text-gray-600">{product.rating}</span>
          </div>
        </div>
        
        {/* Brand */}
        <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
        
        {/* Name */}
        <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 h-12">
          {product.name}
        </h3>
        
        {/* Price */}
        <div className="flex items-baseline space-x-2 mb-3">
          <span className="text-xl font-bold text-gray-900">₹{product.price}</span>
          {product.original_price && (
            <span className="text-sm text-gray-500 line-through">
              ₹{product.original_price}
            </span>
          )}
        </div>
        
        {/* Availability */}
        {product.inventory?.available && (
          <p className="text-xs text-green-600 mb-3">
            ✓ In stock at {product.inventory.locations?.length || 0} locations
          </p>
        )}
        
        {/* Actions */}
        <button
          onClick={() => onAddToCart(product)}
          className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors font-medium flex items-center justify-center space-x-2"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  )
}
