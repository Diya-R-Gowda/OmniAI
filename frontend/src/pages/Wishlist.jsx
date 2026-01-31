import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';

const Wishlist = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [products] = useState([
    {
      id: 'shop_001',
      name: 'Classic Black Formal Blazer',
      brand: 'Raymond',
      price: 4999,
      originalPrice: 7999,
      discount: 37,
      image: 'https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_002',
      name: 'Slim Fit Business Blazer',
      brand: 'Peter England',
      price: 3499,
      originalPrice: 5999,
      discount: 42,
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_003',
      name: 'Premium Cotton White Shirt',
      brand: 'Van Heusen',
      price: 1999,
      originalPrice: 3499,
      discount: 43,
      image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_004',
      name: 'Formal Black Trousers',
      brand: 'Allen Solly',
      price: 1799,
      originalPrice: 2999,
      discount: 40,
      image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_005',
      name: 'Designer Velvet Blazer',
      brand: 'LuxeWear',
      price: 7999,
      originalPrice: 14999,
      discount: 47,
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_006',
      name: 'Leather Oxford Shoes',
      brand: 'Clarks',
      price: 5999,
      originalPrice: 8999,
      discount: 33,
      image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_008',
      name: 'Executive Briefcase',
      brand: 'Hidesign',
      price: 8999,
      originalPrice: 12999,
      discount: 31,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_010',
      name: 'Designer Loafers',
      brand: 'Cole Haan',
      price: 6999,
      originalPrice: 9999,
      discount: 30,
      image: 'https://images.unsplash.com/photo-1582897085656-c636d006a246?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_011',
      name: 'Slim Fit Chinos',
      brand: 'Jack & Jones',
      price: 2499,
      originalPrice: 3999,
      discount: 38,
      image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_012',
      name: 'Leather Wallet',
      brand: 'Tommy Hilfiger',
      price: 1999,
      originalPrice: 3499,
      discount: 43,
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=500&fit=crop',
      inStock: true
    },
    {
      id: 'shop_013',
      name: 'Sports Sneakers',
      brand: 'Adidas',
      price: 4499,
      originalPrice: 6999,
      discount: 36,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop',
      inStock: true
    }
  ]);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = () => {
    const savedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setWishlistItems(savedWishlist);
  };

  const removeFromWishlist = (productId) => {
    const updatedWishlist = wishlistItems.filter(id => id !== productId);
    setWishlistItems(updatedWishlist);
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
  };

  const moveToCart = (product) => {
    // Add to cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1, addedAt: new Date().toISOString() });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Remove from wishlist
    removeFromWishlist(product.id);
    
    alert(`Moved "${product.name}" to cart!`);
  };

  const wishlistProducts = products.filter(p => wishlistItems.includes(p.id));

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-6">Save items you love for later!</p>
          <Link 
            to="/shop" 
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
          >
            Browse Products
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Wishlist ({wishlistItems.length} items)</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-sm hover:shadow-xl transition-shadow overflow-hidden">
              <div className="relative">
                <img 
                  src={product.image} 
                  alt={product.name}
                  className="w-full h-64 object-cover"
                />
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg hover:bg-red-50"
                >
                  <Trash2 className="w-5 h-5 text-red-500" />
                </button>
                {product.discount > 0 && (
                  <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    {product.discount}% OFF
                  </div>
                )}
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <span className="bg-white px-4 py-2 rounded-lg font-semibold">Out of Stock</span>
                  </div>
                )}
              </div>
              
              <div className="p-4">
                <p className="text-sm font-semibold text-purple-600 mb-1">{product.brand}</p>
                <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl font-bold text-purple-600">₹{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-sm text-gray-400 line-through">₹{product.originalPrice}</span>
                  )}
                </div>
                
                <button
                  onClick={() => moveToCart(product)}
                  disabled={!product.inStock}
                  className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                    product.inStock 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg' 
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  {product.inStock ? 'Move to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
