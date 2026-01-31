# 🛍️ OmniAI - Agentic AI Retail Companion OS

> **Hackathon Project**: Next-Generation Omnichannel Shopping Experience with Multi-Agent AI Orchestration

## 🎯 Problem Statement
Customers face fragmented experiences across online browsing, mobile apps, messaging platforms, and in-store interactions. Sales associates miss upsell opportunities due to limited bandwidth.

## 💡 Solution
**OmniAI** - An intelligent multi-agent system that provides unified, human-like conversational shopping journeys across all channels, increasing AOV and conversion rates.

## 🚀 Key Features

### ✨ Customer Experience
- **Multi-Channel Support**: WhatsApp, Telegram, Web Chat, Mobile App, In-Store Kiosk
- **Context Continuity**: Seamless transition between channels
- **Visual AI**: Upload photos to find similar products
- **Voice Shopping**: Natural voice commands via WhatsApp
- **Smart Recommendations**: AI-powered personalized suggestions
- **Real-Time Sync**: Cart and preferences sync across all touchpoints

### 🤖 AI Agent Architecture
1. **Sales Agent** (Orchestrator): Manages conversation flow and routes tasks
2. **Product Discovery Agent**: Searches demo + real websites (Myntra, Amazon)
3. **Inventory Agent**: Real-time stock checks across locations
4. **Recommendation Agent**: Personalized suggestions based on history
5. **Payment Agent**: Multi-payment processing with failure handling
6. **Fulfillment Agent**: Delivery scheduling & store pickup
7. **Loyalty Agent**: Points, coupons, and offers management
8. **Profile Agent**: Learns user preferences over time

### 📊 Business Intelligence Dashboard
- Real-time customer search trends
- Missing inventory insights
- Purchase funnel analytics
- Agent performance metrics
- Revenue impact tracking

## 🏗️ Tech Stack

### Backend
- **FastAPI** - High-performance Python API
- **CrewAI** - Multi-agent orchestration
- **LangChain** - AI agent framework
- **OpenAI GPT-4** - Natural language processing
- **WebSocket** - Real-time bidirectional communication

### Frontend
- **React + Vite** - Modern UI framework
- **TailwindCSS** - Styling
- **Socket.io** - Real-time updates
- **Recharts** - Data visualization

### Database & Storage
- **MongoDB** - Customer profiles, preferences, sessions
- **Redis** - Cart state, real-time cache
- **PostgreSQL** - Product catalog, orders, analytics

### Integrations
- **Twilio WhatsApp API** - Multi-channel messaging
- **ScraperAPI** - Real e-commerce product scraping
- **Stripe** - Payment processing (demo)

## 📁 Project Structure

```
omniAI/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI application
│   │   ├── agents/                 # AI Agent implementations
│   │   │   ├── orchestrator.py     # Sales Agent
│   │   │   ├── discovery.py        # Product Discovery
│   │   │   ├── recommendation.py   # Personalization
│   │   │   ├── inventory.py        # Stock management
│   │   │   ├── payment.py          # Payment processing
│   │   │   ├── fulfillment.py      # Order fulfillment
│   │   │   └── loyalty.py          # Loyalty & offers
│   │   ├── api/                    # REST endpoints
│   │   ├── models/                 # Data models
│   │   ├── services/               # Business logic
│   │   └── websocket/              # Real-time handlers
│   ├── requirements.txt
│   └── config.py
├── frontend/
│   ├── src/
│   │   ├── components/             # React components
│   │   ├── pages/                  # Page views
│   │   ├── services/               # API clients
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── demo-website/
│   ├── src/                        # Demo shopping site
│   └── products/                   # Mock product catalog
├── scrapers/
│   ├── myntra_scraper.py
│   ├── amazon_scraper.py
│   └── flipkart_scraper.py
├── data/
│   ├── synthetic_customers.json    # 10+ customer profiles
│   ├── product_catalog.json        # Mock products
│   └── inventory.json              # Stock data
├── presentation/
│   └── OmniAI_Hackathon.pptx      # 5-slide deck
└── README.md
```

## 🎬 Demo Flow

### Scenario: User Journey
1. **WhatsApp Entry**: "I need a black blazer for an interview"
2. **AI Understanding**: Extracts intent, preferences, budget
3. **Multi-Agent Search**: 
   - Searches demo website + Myntra/Amazon
   - Checks inventory across 3 store locations
   - Applies loyalty discounts
4. **Personalized Results**: Returns curated options with images
5. **Smart Cart**: "Add 1 to cart" → Syncs to website instantly
6. **Channel Switch**: User opens website → Sees cart + recommendations
7. **Purchase Flow**: One-click checkout with saved preferences
8. **Post-Purchase**: Automated follow-up + exchange/return support

### Business Dashboard View
- **Live Metrics**: 47 customers shopping now
- **Trending**: "Black blazer" - 30 searches today
- **Opportunity**: Stock more blazers in size M
- **Revenue Impact**: ₹45,000 sales via AI assistant today

## 🚦 Getting Started

### Prerequisites
```bash
Python 3.10+
Node.js 18+
MongoDB
Redis
```

### Installation

1. **Clone & Setup**
```bash
cd omniAI
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your API keys: OPENAI_API_KEY, TWILIO_*, MONGODB_URI
python -m uvicorn app.main:app --reload
```

3. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```

4. **Load Mock Data**
```bash
python scripts/load_sample_data.py
```

## 🔑 Environment Variables

```env
# AI
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Database
MONGODB_URI=mongodb://localhost:27017/omniAI
REDIS_URL=redis://localhost:6379
POSTGRES_URI=postgresql://user:pass@localhost/omniAI

# WhatsApp/Twilio
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# Scraping
SCRAPER_API_KEY=...
BROWSERLESS_API_KEY=...

# Payment (Demo)
STRIPE_SECRET_KEY=sk_test_...
```

## 🎯 Hackathon Winning Features

### 1. **True Multi-Agent System**
Not just a chatbot - actual orchestrated agents with specialized roles

### 2. **Real E-commerce Integration**
Scrapes live prices, stock, and products from Myntra, Amazon (non-intrusive)

### 3. **Omnichannel Session Continuity**
Cart, preferences, and conversation state persist across all channels

### 4. **Visual AI**
Upload product photos for similar item discovery

### 5. **Business Intelligence**
Store insights dashboard showing customer behavior and inventory opportunities

### 6. **Real-Time Everything**
WebSocket-powered instant sync between WhatsApp ↔ Website ↔ Dashboard

## 📊 Demo Metrics (Synthetic)
- **10+ Customer Profiles** with realistic purchase history
- **200+ Products** across categories (fashion, electronics, home)
- **3 Store Locations** with varying inventory
- **50+ Mock Conversations** showing edge cases

## 🏆 Competitive Advantages
1. **Not just chat** - Full retail operating system
2. **Real integration** - Actual e-commerce site scraping
3. **Business value** - Clear ROI with store insights
4. **Scalable architecture** - Modular agent design
5. **Impressive demo** - Live multi-channel flow

## 📝 Presentation Outline (5 Slides)

1. **Problem & Solution** - Market gap + OmniAI overview
2. **Architecture** - Multi-agent system diagram
3. **Demo Flow** - Live customer journey
4. **Business Impact** - Metrics, insights, ROI
5. **Scalability & Vision** - Future roadmap

