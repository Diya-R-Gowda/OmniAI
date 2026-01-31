import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Phone, Video, MoreVertical, Smile, Paperclip, Mic, CheckCheck } from 'lucide-react';

const WhatsAppUI = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Hi! 👋 I'm your OmniAI Shopping Assistant. I'll help you find the perfect products!",
      timestamp: new Date(Date.now() - 60000).toISOString(),
      status: 'read'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);

  useEffect(() => {
    // Connect to WebSocket for real-time notifications
    const userId = 'user_' + Date.now();
    const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
    
    ws.onopen = () => {
      console.log('WhatsApp UI connected to WebSocket');
    };
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'cart_notification') {
        // Cart addition detected by Chrome extension
        const product = data.product;
        const recommendations = data.recommendations || [];
        
        // Add notification message
        addAIMessage(
          `🛍️ You added "${product.name}" to your cart!\n\n` +
          `I found perfect items to match! Here are my top recommendations:`
        );
        
        // Add product cards
        setTimeout(() => {
          recommendations.slice(0, 2).forEach((rec, idx) => {
            setTimeout(() => {
              addProductMessage(rec);
            }, idx * 1000);
          });
        }, 1000);
      }
      
      if (data.type === 'agent_response') {
        addAIMessage(data.message, data.products);
      }
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    wsRef.current = ws;
    
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addAIMessage = (text, products = null) => {
    const newMessage = {
      id: Date.now(),
      sender: 'ai',
      text,
      products,
      timestamp: new Date().toISOString(),
      status: 'read'
    };
    setMessages(prev => [...prev, newMessage]);
    setIsTyping(false);
  };

  const addProductMessage = (product) => {
    const newMessage = {
      id: Date.now(),
      sender: 'ai',
      type: 'product',
      product,
      timestamp: new Date().toISOString(),
      status: 'read'
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputText,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Send to backend
    try {
      const response = await fetch('http://localhost:8000/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 'whatsapp_user',
          message: inputText,
          channel: 'whatsapp'
        })
      });

      const data = await response.json();
      
      setTimeout(() => {
        addAIMessage(data.response, data.products);
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
    }
  };

  const handleProductClick = (product) => {
    // Navigate to shop page with product ID as query parameter
    navigate(`/shop?productId=${product.id}`);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a]">
      {/* WhatsApp Header */}
      <div className="bg-[#202c33] px-4 py-3 flex items-center justify-between border-b border-[#2a3942]">
        <div className="flex items-center gap-3">
          <img
            src="https://api.dicebear.com/7.x/bottts/svg?seed=OmniAI"
            alt="AI Assistant"
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h3 className="text-white font-medium">OmniAI Assistant</h3>
            <p className="text-[#8696a0] text-sm">Online</p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-[#8696a0]">
          <Video className="w-5 h-5 cursor-pointer hover:text-white" />
          <Phone className="w-5 h-5 cursor-pointer hover:text-white" />
          <MoreVertical className="w-5 h-5 cursor-pointer hover:text-white" />
        </div>
      </div>

      {/* Messages Area */}
      <div 
        className="flex-1 overflow-y-auto px-4 py-6"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="100" height="100" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M0 0h100v100H0z" fill="%230a0a0a"/%3E%3Cpath d="M50 0L0 50 50 100l50-50z" fill="%23111b21" opacity="0.05"/%3E%3C/svg%3E")',
          backgroundSize: '400px 400px'
        }}
      >
        <div className="max-w-4xl mx-auto space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.type === 'product' ? (
                <div 
                  onClick={() => handleProductClick(msg.product)}
                  className="bg-[#202c33] rounded-lg p-3 max-w-xs shadow-lg cursor-pointer hover:bg-[#2a3942] transition-all duration-200"
                >
                  <img 
                    src={msg.product.image} 
                    alt={msg.product.name}
                    className="w-full h-48 object-cover rounded-lg mb-2"
                  />
                  <h4 className="text-white font-medium mb-1">{msg.product.name}</h4>
                  <p className="text-[#8696a0] text-sm mb-2">{msg.product.brand}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-green-400 font-bold">₹{msg.product.price}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProductClick(msg.product);
                      }}
                      className="bg-green-600 text-white px-4 py-1 rounded-full text-sm hover:bg-green-700"
                    >
                      View
                    </button>
                  </div>
                  <p className="text-[#25d366] text-xs mt-2 font-medium">Tap to view & add to wishlist →</p>
                  <span className="text-[#8696a0] text-xs mt-1 block text-right">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              ) : (
                <div
                  className={`rounded-lg px-4 py-2 max-w-md shadow-md ${
                    msg.sender === 'user'
                      ? 'bg-[#005c4b] text-white'
                      : 'bg-[#202c33] text-white'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.products.slice(0, 3).map((product) => (
                        <div 
                          key={product.id} 
                          onClick={() => handleProductClick(product)}
                          className="bg-[#111b21] rounded-lg p-3 flex gap-3 cursor-pointer hover:bg-[#1a2630] transition-all duration-200"
                        >
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white text-sm font-medium truncate">{product.name}</h4>
                            <p className="text-[#8696a0] text-xs">{product.brand}</p>
                            <p className="text-green-400 text-sm font-bold mt-1">₹{product.price}</p>
                            <p className="text-[#25d366] text-xs mt-1 font-medium">Tap to view →</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <span className="text-[#8696a0] text-xs">{formatTime(msg.timestamp)}</span>
                    {msg.sender === 'user' && (
                      <CheckCheck className="w-4 h-4 text-[#53bdeb]" />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#202c33] rounded-lg px-4 py-3 max-w-md">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-[#8696a0] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-[#202c33] px-4 py-3 border-t border-[#2a3942]">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button className="text-[#8696a0] hover:text-white">
            <Smile className="w-6 h-6" />
          </button>
          <button className="text-[#8696a0] hover:text-white">
            <Paperclip className="w-6 h-6" />
          </button>
          
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type a message"
            className="flex-1 bg-[#2a3942] text-white px-4 py-3 rounded-lg outline-none placeholder-[#8696a0]"
          />
          
          {inputText.trim() ? (
            <button
              onClick={handleSend}
              className="bg-[#00a884] p-3 rounded-full hover:bg-[#00bd9a] transition-colors"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          ) : (
            <button className="text-[#8696a0] hover:text-white">
              <Mic className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppUI;
