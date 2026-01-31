import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Heart, Search, User, Menu, X, Filter, SlidersHorizontal } from 'lucide-react';

const Shop = () => {
  const [searchParams] = useSearchParams();
  const highlightedProductRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [sortBy, setSortBy] = useState('popularity');
  const [showFilters, setShowFilters] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [highlightedProductId, setHighlightedProductId] = useState(null);

  const categories = [
    'All', 'Blazers', 'Shirts', 'Trousers', 'Shoes', 'Accessories'
  ];

  const demoProducts = [
    {
      id: 'shop_001',
      name: 'Classic Black Formal Blazer',
      brand: 'Raymond',
      price: 4999,
      originalPrice: 7999,
      discount: 37,
      image: 'https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=400&h=500&fit=crop',
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      category: 'Blazers',
      rating: 4.5,
      reviews: 128,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Navy', 'Charcoal'],
      inStock: true,
      tags: ['Formal', 'Wedding', 'Office']
    },
    {
      id: 'shop_002',
      name: 'Slim Fit Business Blazer',
      brand: 'Peter England',
      price: 3499,
      originalPrice: 5999,
      discount: 42,
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=500&fit=crop',
      video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      category: 'Blazers',
      rating: 4.3,
      reviews: 89,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Grey'],
      inStock: true,
      tags: ['Business', 'Slim Fit']
    },
    {
      id: 'shop_003',
      name: 'Premium Cotton White Shirt',
      brand: 'Van Heusen',
      price: 1999,
      originalPrice: 3499,
      discount: 43,
      image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=500&fit=crop',
      category: 'Shirts',
      rating: 4.6,
      reviews: 234,
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['White', 'Blue', 'Pink'],
      inStock: true,
      tags: ['Formal', 'Cotton', 'Office']
    },
    {
      id: 'shop_004',
      name: 'Formal Black Trousers',
      brand: 'Allen Solly',
      price: 1799,
      originalPrice: 2999,
      discount: 40,
      image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=500&fit=crop',
      category: 'Trousers',
      rating: 4.4,
      reviews: 156,
      sizes: ['28', '30', '32', '34', '36'],
      colors: ['Black', 'Navy', 'Grey'],
      inStock: true,
      tags: ['Formal', 'Office']
    },
    {
      id: 'shop_005',
      name: 'Designer Velvet Blazer',
      brand: 'LuxeWear',
      price: 7999,
      originalPrice: 14999,
      discount: 47,
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop',
      category: 'Blazers',
      rating: 4.8,
      reviews: 67,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Black', 'Maroon', 'Navy'],
      inStock: true,
      tags: ['Designer', 'Party', 'Premium']
    },
    {
      id: 'shop_006',
      name: 'Leather Oxford Shoes',
      brand: 'Clarks',
      price: 5999,
      originalPrice: 8999,
      discount: 33,
      image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=400&h=500&fit=crop',
      category: 'Shoes',
      rating: 4.7,
      reviews: 201,
      sizes: ['7', '8', '9', '10', '11'],
      colors: ['Black', 'Brown', 'Tan'],
      inStock: true,
      tags: ['Formal', 'Leather', 'Comfortable']
    },
    {
      id: 'shop_008',
      name: 'Executive Briefcase',
      brand: 'Hidesign',
      price: 8999,
      originalPrice: 12999,
      discount: 31,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop',
      category: 'Accessories',
      rating: 4.6,
      reviews: 98,
      sizes: ['One Size'],
      colors: ['Brown', 'Black'],
      inStock: true,
      tags: ['Leather', 'Professional', 'Premium']
    },
    {
      id: 'shop_010',
      name: 'Designer Loafers',
      brand: 'Cole Haan',
      price: 6999,
      originalPrice: 9999,
      discount: 30,
      image: 'https://images.unsplash.com/photo-1582897085656-c636d006a246?w=400&h=500&fit=crop',
      category: 'Shoes',
      rating: 4.7,
      reviews: 187,
      sizes: ['7', '8', '9', '10', '11'],
      colors: ['Black', 'Brown', 'Navy'],
      inStock: true,
      tags: ['Casual', 'Leather', 'Comfortable']
    },
    {
      id: 'shop_011',
      name: 'Slim Fit Chinos',
      brand: 'Jack & Jones',
      price: 2499,
      originalPrice: 3999,
      discount: 38,
      image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=500&fit=crop',
      category: 'Trousers',
      rating: 4.3,
      reviews: 312,
      sizes: ['28', '30', '32', '34', '36'],
      colors: ['Beige', 'Navy', 'Grey', 'Olive'],
      inStock: true,
      tags: ['Casual', 'Comfortable', 'Versatile']
    },
    {
      id: 'shop_012',
      name: 'Leather Wallet',
      brand: 'Tommy Hilfiger',
      price: 1999,
      originalPrice: 3499,
      discount: 43,
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=500&fit=crop',
      category: 'Accessories',
      rating: 4.5,
      reviews: 421,
      sizes: ['One Size'],
      colors: ['Black', 'Brown'],
      inStock: true,
      tags: ['Leather', 'Essential', 'Premium']
    },
    {
      id: 'shop_013',
      name: 'Sports Sneakers',
      brand: 'Adidas',
      price: 4499,
      originalPrice: 6999,
      discount: 36,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop',
      category: 'Shoes',
      rating: 4.8,
      reviews: 534,
      sizes: ['7', '8', '9', '10', '11', '12'],
      colors: ['White', 'Black', 'Blue', 'Red'],
      inStock: true,
      tags: ['Casual', 'Comfortable', 'Sporty']
    }
  ];

  useEffect(() => {
    // Simulate loading products
    setTimeout(() => {
      setProducts(demoProducts);
      setLoading(false);
    }, 1000);

    // Load cart count from localStorage
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(savedCart.length);

    // Load wishlist from localStorage
    const savedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setWishlist(savedWishlist);

    // Check if there's a product ID in the URL
    const productId = searchParams.get('productId');
    if (productId) {
      setHighlightedProductId(productId);
    }
  }, []);

  // Scroll to and highlight product when products are loaded and productId is present
  useEffect(() => {
    if (!loading && highlightedProductId && highlightedProductRef.current) {
      setTimeout(() => {
        highlightedProductRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 100);

      // Remove highlight after 3 seconds
      const timer = setTimeout(() => {
        setHighlightedProductId(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [loading, highlightedProductId]);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || 
                           product.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'discount':
        return b.discount - a.discount;
      default:
        return b.reviews - a.reviews; // popularity
    }
  });

  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1, addedAt: new Date().toISOString() });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    setCartCount(cart.length);
    
    // Show notification
    alert(`Added "${product.name}" to cart!`);
  };

  const toggleWishlist = (productId) => {
    let newWishlist = [...wishlist];
    if (newWishlist.includes(productId)) {
      newWishlist = newWishlist.filter(id => id !== productId);
    } else {
      newWishlist.push(productId);
    }
    setWishlist(newWishlist);
    localStorage.setItem('wishlist', JSON.stringify(newWishlist));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              OmniAI Shop
            </Link>
            
            <div className="flex-1 max-w-2xl mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search for products, brands, or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <Link to="/wishlist" className="relative hover:opacity-80 transition-opacity">
                <Heart className={`w-6 h-6 ${wishlist.length > 0 ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <Link to="/cart" className="relative hover:opacity-80 transition-opacity">
                <ShoppingCart className="w-6 h-6 text-gray-600" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <User className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-64 flex-shrink-0`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">Filters</h2>
                <button className="lg:hidden" onClick={() => setShowFilters(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Categories */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Category</h3>
                <div className="space-y-2">
                  {categories.map(category => (
                    <label key={category} className="flex items-center cursor-pointer hover:bg-purple-50 p-3 rounded-lg transition-colors">
                      <input
                        type="radio"
                        name="category"
                        checked={selectedCategory === category.toLowerCase()}
                        onChange={() => setSelectedCategory(category.toLowerCase())}
                        className="mr-3 w-4 h-4 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm font-medium text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Price Range</h3>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="10000"
                    step="500"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                  />
                  <div className="flex justify-between text-sm font-semibold text-gray-700">
                    <span className="bg-purple-100 px-3 py-1 rounded-full">₹0</span>
                    <span className="bg-purple-100 px-3 py-1 rounded-full">₹{priceRange[1]}</span>
                  </div>
                </div>
              </div>
              
              {/* Sort By */}
              <div>
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Sort By</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white text-gray-700 font-medium"
                >
                  <option value="popularity">🔥 Popularity</option>
                  <option value="price-low">💰 Price: Low to High</option>
                  <option value="price-high">💎 Price: High to Low</option>
                  <option value="rating">⭐ Customer Rating</option>
                  <option value="discount">🎉 Discount</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900">
                {selectedCategory === 'all' ? 'All Products' : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
                <span className="text-purple-600 text-xl ml-3 font-semibold">({sortedProducts.length} items)</span>
              </h1>
              <button 
                className="lg:hidden flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg"
                onClick={() => setShowFilters(true)}
              >
                <SlidersHorizontal className="w-5 h-5" />
                Filters
              </button>
            </div>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm p-4 animate-pulse">
                    <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                    <div className="bg-gray-200 h-4 rounded mb-2"></div>
                    <div className="bg-gray-200 h-4 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedProducts.map(product => (
                  <div 
                    key={product.id} 
                    ref={product.id === highlightedProductId ? highlightedProductRef : null}
                    className={`bg-white rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group ${
                      product.id === highlightedProductId 
                        ? 'ring-4 ring-purple-500 ring-offset-2 shadow-2xl scale-105' 
                        : ''
                    }`}
                    data-product-id={product.id}
                  >
                    <div className="relative overflow-hidden bg-gray-100">
                      {product.video ? (
                        <>
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-80 object-cover group-hover:opacity-0 transition-opacity duration-300 absolute inset-0"
                          />
                          <video 
                            src={product.video}
                            className="w-full h-80 object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            autoPlay
                            muted
                            loop
                            playsInline
                          />
                        </>
                      ) : (
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:scale-110 transition-transform z-10"
                      >
                        <Heart 
                          className={`w-5 h-5 ${wishlist.includes(product.id) ? 'text-red-500 fill-current' : 'text-gray-600'}`}
                        />
                      </button>
                      {product.discount > 0 && (
                        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                          {product.discount}% OFF
                        </div>
                      )}
                      {product.video && (
                        <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
                          </svg>
                          VIDEO
                        </div>
                      )}
                    </div>
                    
                    <div className="p-4">
                      {product.id === highlightedProductId && (
                        <div className="mb-3 px-3 py-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border-2 border-purple-300 animate-pulse">
                          <p className="text-sm font-bold text-purple-700 text-center">✨ AI Recommended for You!</p>
                        </div>
                      )}
                      <p className="text-sm font-semibold text-purple-600 mb-1">{product.brand}</p>
                      <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center bg-yellow-50 px-2 py-1 rounded">
                          <span className="text-yellow-500 text-lg">★</span>
                          <span className="ml-1 text-sm font-bold text-gray-800">{product.rating}</span>
                        </div>
                        <span className="text-gray-300">|</span>
                        <span className="text-sm font-medium text-gray-700">{product.reviews} reviews</span>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl font-bold text-purple-600">₹{product.price}</span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
                        )}
                      </div>
                      
                      <button
                        onClick={() => addToCart(product)}
                        className="add-to-cart-btn w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-shadow"
                        data-action="add-to-cart"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && sortedProducts.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                    setPriceRange([0, 10000]);
                  }}
                  className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shop;
