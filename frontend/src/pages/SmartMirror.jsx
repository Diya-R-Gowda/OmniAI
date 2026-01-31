import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Maximize2, Clock, MapPin, Sun, Sparkles, ShoppingBag, Heart, Share2, User, Camera, Shirt, Zap, TrendingUp } from 'lucide-react';

const SmartMirror = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [currentProduct, setCurrentProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [response, setResponse] = useState('');
  const [time, setTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Black');
  const [showAR, setShowAR] = useState(true);
  const [pulseEffect, setPulseEffect] = useState(false);
  
  const recognitionRef = useRef(null);

  const products = [
    {
      id: 'mirror_001',
      name: 'Executive Black Blazer',
      brand: 'Raymond Premium',
      price: 8999,
      originalPrice: 12999,
      image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=800&fit=crop',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Navy', 'Charcoal', 'Dark Brown'],
      rating: 4.8,
      reviews: 342,
      inStock: true
    },
    {
      id: 'mirror_002',
      name: 'Premium Cotton Shirt',
      brand: 'Van Heusen',
      price: 2499,
      originalPrice: 3999,
      image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&h=800&fit=crop',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['White', 'Sky Blue', 'Light Pink', 'Lavender'],
      rating: 4.6,
      reviews: 523,
      inStock: true
    },
    {
      id: 'mirror_003',
      name: 'Slim Fit Trousers',
      brand: 'Allen Solly',
      price: 2299,
      originalPrice: 3499,
      image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&h=800&fit=crop',
      sizes: ['28', '30', '32', '34', '36', '38'],
      colors: ['Black', 'Navy', 'Grey', 'Beige'],
      rating: 4.7,
      reviews: 412,
      inStock: true
    },
    {
      id: 'mirror_004',
      name: 'Leather Dress Shoes',
      brand: 'Clarks',
      price: 5999,
      originalPrice: 8999,
      image: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600&h=800&fit=crop',
      sizes: ['7', '8', '9', '10', '11'],
      colors: ['Black', 'Brown', 'Tan'],
      rating: 4.9,
      reviews: 287,
      inStock: true
    }
  ];

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(finalTranscript);
          handleVoiceCommand(finalTranscript.toLowerCase());
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }

    // Update time every second
    const timer = setInterval(() => setTime(new Date()), 1000);

    // Set initial product
    setCurrentProduct(products[0]);
    setRecommendations([products[1], products[2]]);

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      clearInterval(timer);
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
      setResponse('Listening...');
    }
  };

  const handleVoiceCommand = (command) => {
    console.log('Voice command:', command);
    setPulseEffect(true);
    setTimeout(() => setPulseEffect(false), 1000);
    
    // Size commands
    if (command.includes('size') || command.includes('medium') || command.includes('large') || command.includes('small') || command.includes('extra')) {
      let size = 'M';
      if (command.includes('small')) size = 'S';
      else if (command.includes('medium')) size = 'M';
      else if (command.includes('large') && !command.includes('extra')) size = 'L';
      else if (command.includes('extra large') || command.includes('xl')) size = 'XL';
      
      setSelectedSize(size);
      speak(`Perfect! Size ${size} selected. This will look great on you!`);
      setResponse(`✨ Size ${size} selected - In stock and ready!`);
    }
    
    // Color commands
    else if (command.includes('color') || command.includes('blue') || command.includes('black') || command.includes('white') || command.includes('navy') || command.includes('grey')) {
      let color = 'Black';
      if (command.includes('blue')) color = 'Blue';
      else if (command.includes('white')) color = 'White';
      else if (command.includes('navy')) color = 'Navy';
      else if (command.includes('grey') || command.includes('gray')) color = 'Grey';
      
      setSelectedColor(color);
      speak(`Showing ${color} color. Looks stunning!`);
      setResponse(`🎨 ${color} color displayed - Perfect match!`);
    }
    
    // Recommendation commands
    else if (command.includes('recommend') || command.includes('suggest') || command.includes('match') || command.includes('complete')) {
      speak('Based on your style, I recommend pairing this with a premium shirt and formal trousers. Would you like to see them?');
      setResponse('✨ AI Styling: Complete look generated!');
      setRecommendations([products[1], products[2], products[3]]);
    }
    
    // Try different product
    else if (command.includes('different') || command.includes('another') || command.includes('next') || command.includes('change')) {
      const currentIndex = products.findIndex(p => p.id === currentProduct?.id);
      const nextProduct = products[(currentIndex + 1) % products.length];
      setCurrentProduct(nextProduct);
      setSelectedSize(nextProduct.sizes[1] || nextProduct.sizes[0]);
      setSelectedColor(nextProduct.colors[0]);
      speak(`Now showing ${nextProduct.name} from ${nextProduct.brand}`);
      setResponse(`👔 ${nextProduct.name} - ₹${nextProduct.price}`);
    }
    
    // Associate help
    else if (command.includes('associate') || command.includes('help') || command.includes('assist') || command.includes('staff')) {
      speak('I have notified a store associate. Rajesh will be with you in just a moment to assist you.');
      setResponse('🔔 Associate Rajesh coming to fitting room 3');
    }
    
    // Add to cart
    else if (command.includes('cart') || command.includes('buy') || command.includes('purchase') || command.includes('add')) {
      speak('Excellent choice! Added to your cart. Would you like to continue shopping or checkout?');
      setResponse('🛒 Added to cart! Total: ₹' + (currentProduct?.price || 0));
    }

    // AR Try-on
    else if (command.includes('try on') || command.includes('virtual') || command.includes('ar')) {
      setShowAR(!showAR);
      speak(showAR ? 'AR try-on disabled' : 'AR try-on activated. Stand in front of the mirror.');
      setResponse(showAR ? '📷 AR Mode OFF' : '📷 AR Mode ON - Virtual try-on active');
    }

    // Price info
    else if (command.includes('price') || command.includes('cost') || command.includes('discount')) {
      const discount = Math.round(((currentProduct?.originalPrice - currentProduct?.price) / currentProduct?.originalPrice) * 100);
      speak(`The price is ${currentProduct?.price} rupees. You save ${discount} percent off the original price.`);
      setResponse(`💰 ₹${currentProduct?.price} (${discount}% OFF)`);
    }
    
    else {
      speak('I can help you with sizes, colors, styling recommendations, or call an associate. What would you like?');
      setResponse('💡 Try: "Show size Medium" or "Suggest matching items"');
    }
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      {/* Ultra Modern Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950"></div>
      
      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `
          linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px'
      }}></div>

      {/* Ambient Glow Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-600/30 rounded-full filter blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-600/30 rounded-full filter blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-pink-600/20 rounded-full filter blur-[100px] animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      {/* Scan Line Effect */}
      {showAR && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-scan"></div>
        </div>
      )}

      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between p-6 bg-black/40 backdrop-blur-xl border-b border-white/10">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">OmniAI Smart Mirror</h1>
              <p className="text-xs text-gray-400">Phygital Shopping Experience</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-lg rounded-full border border-white/10">
            <Clock className="w-4 h-4 text-purple-400" />
            <span className="text-2xl font-light tabular-nums">
              {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-lg rounded-full border border-white/10">
            <MapPin className="w-4 h-4 text-purple-400" />
            <span className="text-sm">Phoenix Mall, Mumbai</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-lg rounded-full border border-white/10">
            <span className="text-lg font-semibold">28°C</span>
          </div>

          <button 
            onClick={() => setShowAR(!showAR)}
            className={`px-4 py-2 rounded-xl font-medium transition-all border ${
              showAR 
                ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                : 'bg-white/5 border-white/10 text-gray-400'
            }`}
          >
            <Camera className="w-5 h-5 inline mr-2" />
            AR {showAR ? 'ON' : 'OFF'}
          </button>
          
          <button 
            onClick={toggleFullscreen}
            className="p-2 bg-white/5 backdrop-blur-lg rounded-xl hover:bg-white/10 transition-all border border-white/10"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Mirror Interface */}
      <div className="relative z-10 px-6 pb-6">
        <div className="flex gap-6 max-w-[1800px] mx-auto">
          
          {/* Left Sidebar - AI Recommendations */}
          <div className="w-80 space-y-4">
            <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold">AI Stylist</h3>
              </div>
              <p className="text-sm text-gray-300 mb-4">Complete your look with these perfect matches</p>
              
              {recommendations.length > 0 ? (
                <div className="space-y-3">
                  {recommendations.slice(0, 3).map((rec) => (
                    <div key={rec.id} className="group bg-black/40 backdrop-blur-lg rounded-xl overflow-hidden border border-white/5 hover:border-purple-500/50 transition-all cursor-pointer">
                      <div className="flex gap-3 p-3">
                        <img 
                          src={rec.image} 
                          alt={rec.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm truncate">{rec.name}</h4>
                          <p className="text-xs text-gray-400 mb-1">{rec.brand}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-purple-400">₹{rec.price}</span>
                            <span className="text-xs text-gray-500 line-through">₹{rec.originalPrice}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Say "suggest matching items"</p>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
                <ShoppingBag className="w-5 h-5 text-purple-400 mb-2" />
                <p className="text-2xl font-bold">₹0</p>
                <p className="text-xs text-gray-400">Cart Total</p>
              </div>
              <div className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-white/10">
                <Zap className="w-5 h-5 text-yellow-400 mb-2" />
                <p className="text-2xl font-bold">4.8★</p>
                <p className="text-xs text-gray-400">Top Rated</p>
              </div>
            </div>
          </div>

          {/* Center - Virtual Mirror Display */}
          <div className="flex-1 max-w-3xl">
            {currentProduct ? (
              <div className="relative h-[calc(100vh-180px)]">
                {/* AR Frame */}
                <div className="relative h-full bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-2xl rounded-3xl border-2 border-purple-500/30 overflow-hidden shadow-2xl">
                  
                  {/* Corner Markers */}
                  <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-cyan-400"></div>
                  <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-cyan-400"></div>
                  <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-cyan-400"></div>
                  <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-cyan-400"></div>

                  {/* Product Display */}
                  <div className="h-full flex items-center justify-center p-8">
                    <div className={`relative transition-transform duration-500 ${pulseEffect ? 'scale-105' : 'scale-100'}`}>
                      <img 
                        src={currentProduct.image} 
                        alt={currentProduct.name}
                        className="max-h-[600px] object-contain rounded-2xl shadow-2xl"
                      />
                      
                      {showAR && (
                        <>
                          {/* AR Overlay Elements */}
                          <div className="absolute -top-2 -left-2 -right-2 -bottom-2 border-2 border-dashed border-cyan-500/30 rounded-2xl animate-pulse"></div>
                          
                          {/* Size Indicator */}
                          <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-xl px-4 py-2 rounded-xl border border-cyan-500/50">
                            <p className="text-xs text-cyan-400 mb-1">SELECTED SIZE</p>
                            <p className="text-2xl font-bold">{selectedSize}</p>
                          </div>

                          {/* Color Indicator */}
                          <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-xl px-4 py-2 rounded-xl border border-purple-500/50">
                            <p className="text-xs text-purple-400 mb-1">COLOR</p>
                            <p className="text-lg font-bold">{selectedColor}</p>
                          </div>

                          {/* Fit Analysis */}
                          <div className="absolute top-4 left-4 bg-green-500/20 backdrop-blur-xl px-4 py-2 rounded-xl border border-green-500/50">
                            <p className="text-xs text-green-400 mb-1">FIT ANALYSIS</p>
                            <p className="text-sm font-bold">✓ Perfect Match</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Product Info Overlay - Bottom */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-8">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-purple-400 text-sm font-medium mb-1">{currentProduct.brand}</p>
                        <h2 className="text-3xl font-bold mb-2">{currentProduct.name}</h2>
                        <div className="flex items-baseline gap-3 mb-3">
                          <span className="text-4xl font-bold text-green-400">₹{currentProduct.price}</span>
                          <span className="text-xl text-gray-500 line-through">₹{currentProduct.originalPrice}</span>
                          <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                            {Math.round(((currentProduct.originalPrice - currentProduct.price) / currentProduct.originalPrice) * 100)}% OFF
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <span className="text-yellow-400">★</span>
                            <span className="font-semibold">{currentProduct.rating}</span>
                            <span className="text-gray-400">({currentProduct.reviews} reviews)</span>
                          </span>
                          <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">
                            ✓ IN STOCK
                          </span>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="flex gap-3">
                        <button className="p-4 bg-white/10 backdrop-blur-xl rounded-xl hover:bg-white/20 transition-all border border-white/10">
                          <Heart className="w-6 h-6" />
                        </button>
                        <button className="p-4 bg-white/10 backdrop-blur-xl rounded-xl hover:bg-white/20 transition-all border border-white/10">
                          <Share2 className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-[calc(100vh-180px)] flex items-center justify-center">
                <div className="text-center">
                  <Shirt className="w-24 h-24 mx-auto mb-4 text-gray-600" />
                  <p className="text-xl text-gray-400">Say "Show me another product"</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar - Voice Control */}
          <div className="w-96 space-y-4">
            {/* Voice Assistant */}
            <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Voice Assistant</h3>
                    <p className="text-xs text-gray-400">Hands-free control</p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`}></div>
              </div>
              
              <button
                onClick={toggleListening}
                className={`w-full py-6 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg ${
                  isListening 
                    ? 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 animate-pulse' 
                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500'
                }`}
              >
                {isListening ? (
                  <>
                    <div className="relative">
                      <MicOff className="w-8 h-8" />
                      <div className="absolute -inset-2 bg-red-500 rounded-full opacity-50 animate-ping"></div>
                    </div>
                    <span>Listening...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-8 h-8" />
                    <span>Tap to Speak</span>
                  </>
                )}
              </button>
              
              {transcript && (
                <div className="mt-4 p-4 bg-white/10 backdrop-blur-lg rounded-xl border border-white/10">
                  <p className="text-xs text-purple-400 mb-2 font-semibold">YOU SAID:</p>
                  <p className="font-medium text-lg">"{transcript}"</p>
                </div>
              )}
              
              {response && (
                <div className="mt-4 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-400/50">
                  <p className="text-xs text-purple-400 mb-2 font-semibold">AI RESPONSE:</p>
                  <p className="font-semibold text-lg">{response}</p>
                </div>
              )}
            </div>
            
            {/* Voice Commands Guide */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Mic className="w-5 h-5 text-purple-400" />
                Voice Commands
              </h3>
              <div className="space-y-3">
                {[
                  { icon: '📏', text: '"Show me size Medium"', color: 'text-blue-400' },
                  { icon: '🎨', text: '"Try a different color"', color: 'text-purple-400' },
                  { icon: '✨', text: '"Suggest matching items"', color: 'text-pink-400' },
                  { icon: '👔', text: '"Show another product"', color: 'text-green-400' },
                  { icon: '🛒', text: '"Add this to cart"', color: 'text-yellow-400' },
                  { icon: '👤', text: '"Call store associate"', color: 'text-orange-400' },
                  { icon: '💰', text: '"What\'s the price?"', color: 'text-cyan-400' },
                  { icon: '📷', text: '"Enable AR try-on"', color: 'text-indigo-400' }
                ].map((cmd, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-all cursor-pointer">
                    <span className="text-2xl">{cmd.icon}</span>
                    <span className={`text-sm font-medium ${cmd.color}`}>{cmd.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* User Profile Quick Access */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">Guest User</p>
                  <p className="text-xs text-gray-400">Fitting Room 3</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Help Button */}
      <button className="fixed bottom-8 left-8 z-30 w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform">
        <Sparkles className="w-8 h-8 animate-pulse" />
      </button>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes scan {
            0% { top: -10px; opacity: 0; }
            50% { opacity: 1; }
            100% { top: 100vh; opacity: 0; }
          }
          .animate-scan {
            animation: scan 3s ease-in-out infinite;
          }
        `
      }} />
    </div>
  );
};

export default SmartMirror;
