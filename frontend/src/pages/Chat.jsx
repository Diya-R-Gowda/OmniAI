import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Bot, User, ShoppingBag, Package, CreditCard, Truck, Gift, Search } from 'lucide-react';
import axios from 'axios';

const Chat = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'agent',
      text: "👋 Hi! I'm your OmniAI Shopping Assistant. I can help you:",
      timestamp: new Date(),
      suggestions: [
        "Find products",
        "Check inventory",
        "Get recommendations",
        "Track orders",
        "Apply discounts"
      ]
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userId] = useState(`user_${Date.now()}`);
  const [websocket, setWebsocket] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // WebSocket connection
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`);
    
    ws.onopen = () => {
      console.log('WebSocket Connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'agent_response') {
        setIsTyping(false);
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'agent',
          text: data.message,
          timestamp: new Date(),
          products: data.products,
          agent: data.agent
        }]);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    setWebsocket(ws);

    return () => {
      ws.close();
    };
  }, [userId]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      // Always use REST API for reliability
      console.log('Sending to API:', messageToSend);
      const response = await axios.post('http://localhost:8000/api/chat/message', {
        user_id: userId,
        message: messageToSend,
        channel: 'web',
        context: {}
      });

      console.log('API Response:', response.data);
      console.log('Products:', response.data.products);
      
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'agent',
        text: response.data.response,
        timestamp: new Date(),
        products: response.data.products || [],
        agent: response.data.agent,
        suggestions: response.data.suggestions
      }]);
    } catch (error) {
      console.error('Error sending message:', error);
      console.error('Error details:', error.response?.data);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        sender: 'agent',
        text: error.response?.data?.detail || "Sorry, I'm having trouble connecting. Please try again.",
        timestamp: new Date(),
        isError: true
      }]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  const handleProductClick = (product) => {
    // Navigate to shop page with product ID as query parameter
    navigate(`/shop?productId=${product.id}`);
  };

  const getAgentIcon = (agentName) => {
    const icons = {
      'discovery': <Search className="w-4 h-4" />,
      'recommendation': <ShoppingBag className="w-4 h-4" />,
      'inventory': <Package className="w-4 h-4" />,
      'payment': <CreditCard className="w-4 h-4" />,
      'fulfillment': <Truck className="w-4 h-4" />,
      'loyalty': <Gift className="w-4 h-4" />
    };
    return icons[agentName?.toLowerCase()] || <Bot className="w-4 h-4" />;
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Bot className="w-8 h-8 text-blue-600" />
              AI Shopping Assistant
            </h1>
            <p className="text-gray-600 mt-2">Chat with our intelligent agents across all channels</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              🟢 Online
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
              7 Agents Active
            </span>
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-lg shadow-md flex flex-col" style={{ height: '600px' }}>
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.sender === 'agent' && (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
                  {message.agent ? getAgentIcon(message.agent) : <Bot className="w-5 h-5" />}
                </div>
              )}
              
              <div className={`max-w-2xl ${message.sender === 'user' ? 'order-first' : ''}`}>
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : message.isError
                      ? 'bg-red-50 text-red-800 rounded-bl-none'
                      : 'bg-gray-100 text-gray-800 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  
                  {/* Suggestions */}
                  {message.suggestions && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="px-3 py-1 bg-white text-blue-600 rounded-full text-sm hover:bg-blue-50 transition"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Products */}
                  {message.products && message.products.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.products.slice(0, 3).map((product, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => handleProductClick(product)}
                          className="bg-white rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md hover:scale-[1.02] transition-all duration-200"
                        >
                          <div className="flex gap-3">
                            <img
                              src={product.image || 'https://via.placeholder.com/80'}
                              alt={product.name}
                              className="w-20 h-20 object-cover rounded"
                            />
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900">{product.name}</h4>
                              <p className="text-sm text-gray-600">{product.brand}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-bold text-green-600">₹{product.price}</span>
                                {product.discount && (
                                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                                    {product.discount}% OFF
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-blue-600 mt-1 font-medium">Click to view & add to wishlist →</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Timestamp and Agent Name */}
                <div className="flex items-center gap-2 mt-1 px-2">
                  <span className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                  {message.agent && (
                    <span className="text-xs text-blue-600 font-medium">
                      • {message.agent} Agent
                    </span>
                  )}
                </div>
              </div>

              {message.sender === 'user' && (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white flex-shrink-0">
                  <User className="w-5 h-5" />
                </div>
              )}
            </div>
          ))}
          
          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything... (e.g., 'Show me black blazers under 5000')"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={sendMessage}
              disabled={!inputMessage.trim() || isTyping}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 font-medium"
            >
              <Send className="w-5 h-5" />
              Send
            </button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              onClick={() => handleSuggestionClick("Show me trending products")}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
            >
              🔥 Trending
            </button>
            <button
              onClick={() => handleSuggestionClick("Check my cart")}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
            >
              🛒 My Cart
            </button>
            <button
              onClick={() => handleSuggestionClick("Show me deals and offers")}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
            >
              💰 Offers
            </button>
            <button
              onClick={() => handleSuggestionClick("Track my order")}
              className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition"
            >
              📦 Track Order
            </button>
          </div>
        </div>
      </div>

      {/* Channel Info */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-3">💬 Multi-Channel Experience</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium text-gray-700">🌐 Web Chat</p>
            <p className="text-xs text-gray-500 mt-1">You're here!</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium text-gray-700">📱 WhatsApp</p>
            <p className="text-xs text-gray-500 mt-1">+1 (415) 523-8886</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium text-gray-700">🏬 In-Store Kiosk</p>
            <p className="text-xs text-gray-500 mt-1">Touch & Voice enabled</p>
          </div>
          <div className="bg-white rounded-lg p-3">
            <p className="text-sm font-medium text-gray-700">📲 Mobile App</p>
            <p className="text-xs text-gray-500 mt-1">iOS & Android</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;
