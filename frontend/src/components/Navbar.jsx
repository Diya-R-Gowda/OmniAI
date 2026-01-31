import { Link, useLocation } from 'react-router-dom'
import { ShoppingBag, BarChart3, Bot, Home, MessageCircle, MessageSquare, Sparkles, ShoppingCart, Heart } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const location = useLocation()
  const [cartCount, setCartCount] = useState(0)
  
  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]')
      setCartCount(cart.length)
    }
    
    updateCartCount()
    window.addEventListener('storage', updateCartCount)
    
    return () => window.removeEventListener('storage', updateCartCount)
  }, [])
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/chat', label: 'AI Chat', icon: MessageCircle },
    { path: '/whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { path: '/mirror', label: 'Smart Mirror', icon: Sparkles },
    { path: '/shop', label: 'Shop', icon: ShoppingBag },
    { path: '/analytics', label: 'Analytics', icon: BarChart3 },
    { path: '/agents', label: 'Agents Monitor', icon: Bot },
  ]
  
  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <ShoppingBag className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">OmniAI</span>
            <span className="text-sm text-gray-500 hidden md:inline">
              | Agentic Shopping Assistant
            </span>
          </Link>
          
          {/* Navigation */}
          <div className="flex space-x-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  location.pathname === path
                    ? 'bg-primary-100 text-primary-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </Link>
            ))}
          </div>
          
          {/* User Info */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live</span>
            </div>
            <div className="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-medium">
              A
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
