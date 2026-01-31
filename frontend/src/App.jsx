import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import WhatsApp from './pages/WhatsApp';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import SmartMirror from './pages/SmartMirror';
import Shopping from './pages/Shopping';
import Analytics from './pages/Analytics';
import AgentMonitor from './pages/AgentMonitor';
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/whatsapp" element={<WhatsApp />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/mirror" element={<SmartMirror />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/agents" element={<AgentMonitor />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
