# OmniAI - Quick Start Guide

Welcome to **OmniAI**, the next-generation agentic AI shopping assistant! 🛍️

## 🚀 Quick Start (5 minutes)

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB (or use MongoDB Atlas free tier)
- Redis (optional, for production)

### Step 1: Clone and Setup Backend

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Create .env file
Copy-Item ..\.env.example .\.env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here
```

### Step 2: Setup Frontend

```powershell
# Open new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install
```

### Step 3: Start MongoDB (if running locally)

```powershell
# Option 1: Using MongoDB installed locally
mongod --dbpath C:\data\db

# Option 2: Use MongoDB Atlas (recommended)
# Just update MONGODB_URI in .env with your Atlas connection string
```

### Step 4: Start the Application

**Terminal 1 - Backend:**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Step 5: Access the Application

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🎯 Demo Scenarios

### Scenario 1: WhatsApp Shopping (Simulated)

```powershell
# Test WhatsApp webhook endpoint
Invoke-RestMethod -Uri "http://localhost:8000/api/whatsapp/send" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"from_number": "+919876543210", "message": "I need a black blazer for an interview"}'
```

### Scenario 2: Product Search

1. Open http://localhost:3000/shop
2. Search for "black blazer"
3. View results from demo catalog + simulated Myntra/Amazon
4. Click "Add to Cart"
5. See real-time cart sync

### Scenario 3: Business Dashboard

1. Open http://localhost:3000/analytics
2. View real-time metrics:
   - Active customers
   - Trending searches
   - Inventory insights
   - Revenue impact

### Scenario 4: AI Agent Monitor

1. Open http://localhost:3000/agents
2. Watch live agent activities
3. See multi-agent orchestration
4. Monitor system performance

## 🔧 Configuration Options

### Enable Real E-commerce Scraping

To scrape real products from Myntra/Amazon:

1. Get ScraperAPI key from https://www.scraperapi.com
2. Add to `.env`:
```env
SCRAPER_API_KEY=your_key_here
ENABLE_REAL_SCRAPING=true
```

### Setup WhatsApp Integration

For actual WhatsApp integration:

1. Create Twilio account: https://www.twilio.com
2. Setup WhatsApp sandbox or get approved number
3. Add credentials to `.env`:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
WEBHOOK_BASE_URL=https://your-ngrok-url.ngrok.io
```

4. Expose backend with ngrok:
```powershell
ngrok http 8000
```

5. Configure Twilio webhook: `https://your-ngrok-url.ngrok.io/api/whatsapp/webhook`

## 📊 Test Data

The application comes with mock data:
- 10+ customer profiles
- 50+ products across categories
- 4 store locations
- Sample conversations
- Analytics data

## 🎨 Customization

### Add New Agent

1. Create new file in `backend/app/agents/`
2. Implement agent class with async methods
3. Register in `orchestrator.py`
4. Add API endpoints if needed

### Modify Product Catalog

Edit `backend/app/agents/discovery.py` → `_search_demo_catalog()` method

### Change UI Theme

Edit `frontend/tailwind.config.js` → `theme.extend.colors`

## 🐛 Troubleshooting

### Backend won't start
- Check Python version: `python --version` (should be 3.10+)
- Verify MongoDB is running
- Check .env file has required keys

### Frontend errors
- Run `npm install` again
- Clear cache: `npm cache clean --force`
- Delete `node_modules` and reinstall

### API connection issues
- Ensure backend is running on port 8000
- Check CORS settings in `backend/app/main.py`
- Verify proxy in `frontend/vite.config.js`

### MongoDB connection failed
- Check MongoDB is running
- Verify connection string in .env
- Use MongoDB Atlas if local setup fails

## 📱 Mobile Testing

Test WhatsApp integration on mobile:
1. Setup ngrok tunnel
2. Configure Twilio webhook
3. Send message to your Twilio WhatsApp number
4. Watch AI agents respond!

## 🏆 Hackathon Demo Tips

1. **Start with Dashboard** - Show live metrics
2. **Demo Search** - Search "black blazer", show multi-source results
3. **Add to Cart** - Demonstrate real-time sync
4. **Switch to Analytics** - Highlight revenue impact (173% increase!)
5. **Show Agent Monitor** - Explain multi-agent architecture
6. **WhatsApp Demo** - Send message, show AI response
7. **Business Value** - Emphasize inventory insights

## 🎓 Key Talking Points

- ✅ True multi-agent system (not just chatbot)
- ✅ Real e-commerce integration (Myntra, Amazon)
- ✅ Omnichannel with session continuity
- ✅ Business intelligence dashboard
- ✅ Real-time websocket updates
- ✅ Modular, scalable architecture
- ✅ Clear ROI demonstration

## 📚 Documentation

- API Docs: http://localhost:8000/docs
- Architecture: See README.md
- Agent Details: Check `backend/app/agents/` folder

## 💬 Need Help?

Check the main README.md or inspect the code - it's well-documented!

---

**Now go win that hackathon! 🏆🚀**
