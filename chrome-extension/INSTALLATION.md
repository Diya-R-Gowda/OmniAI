# OmniAI - Chrome Extension Installation Guide

## 🚀 How to Load the Extension

### Step 1: Open Chrome Extensions Page
1. Open Google Chrome
2. Go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)

### Step 2: Load Extension
1. Click **"Load unpacked"**
2. Navigate to: `c:\Users\Epari Subhransi\omniAI\chrome-extension`
3. Click **"Select Folder"**

### Step 3: Verify Installation
✅ You should see "OmniAI Shopping Assistant" in your extensions list
✅ Extension icon appears in Chrome toolbar

## 📝 Icon Files (Optional - For Better Appearance)

Create these image files in `chrome-extension/icons/`:
- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels  
- `icon128.png` - 128x128 pixels

Or use placeholder SVG (already included in README.md).

## 🎯 Testing the Extension

### Test on Localhost (OmniAI Shop)
1. Make sure backend is running: `http://localhost:8000`
2. Make sure frontend is running: `http://localhost:3000`
3. Go to `http://localhost:3000/shop`
4. Click "Add to Cart" on any product
5. Watch for:
   - ✅ Notification popup appears on page
   - ✅ Extension popup shows tracked item
   - ✅ Backend receives cart event
   - ✅ WhatsApp UI receives notification

### Test on Real Websites
1. Go to **Myntra** (https://www.myntra.com)
2. Find any product
3. Click "Add to Bag"
4. Extension detects and sends event to backend!

**Supported Sites:**
- ✅ Myntra (https://www.myntra.com)
- ✅ Ajio (https://www.ajio.com)
- ✅ H&M (https://www.hm.com)
- ✅ OmniAI Shop (http://localhost:3000)

## 🔍 Debugging

### View Extension Logs
1. Go to `chrome://extensions/`
2. Find "OmniAI Shopping Assistant"
3. Click **"Inspect views: background page"** → Opens DevTools for background script
4. Click **"Inspect"** on any page with extension active → Opens DevTools for content script

### Console Messages
- `🛍️ OmniAI Shopping Assistant Active` - Content script loaded
- `🔍 Setting up cart detection for: Myntra` - Site detected
- `🎯 Add to Cart clicked!` - Button click detected
- `📦 Extracted product data:` - Product info captured
- `✅ Event sent successfully:` - Backend received event

## ⚠️ Troubleshooting

### Extension not showing up?
- Make sure Developer mode is ON
- Try removing and re-loading the extension
- Check for errors in `chrome://extensions/`

### Cart detection not working?
- Open DevTools Console (F12)
- Look for error messages
- Check if backend is running (`http://localhost:8000/health`)

### CORS errors?
- Backend has CORS enabled for all origins
- If issues persist, check browser console for exact error

## 🎬 Demo Flow for Hackathon

1. **Open Myntra** → Browse products
2. **Add to Cart** → Extension popup shows notification
3. **Check Extension Popup** → Shows tracked items
4. **Open WhatsApp UI** (`http://localhost:3000/whatsapp`) → See instant AI recommendations
5. **Open Smart Mirror** (`http://localhost:3000/mirror`) → Voice-enabled experience
6. **Complete Purchase** → Seamless omnichannel flow!

## 🎤 Judge Presentation Points

> "When I add an item to my Myntra cart, our Chrome Extension **instantly detects it**. Within seconds, I get a **WhatsApp notification** with AI-powered recommendations. I can continue shopping on our **dedicated shopping website** or use the **Smart Mirror** with voice commands in-store. This is true omnichannel shopping!"

## 📊 Key Features Highlighted

✅ **Real-time Detection** - Chrome Extension tracks real e-commerce sites
✅ **Instant Notifications** - WhatsApp-style alerts within 1 second
✅ **AI Recommendations** - 7 AI agents working in background
✅ **Omnichannel Continuity** - Seamless flow across 4 channels
✅ **Voice Commands** - Smart Mirror with Web Speech API
✅ **Phygital Experience** - Bridges online & in-store shopping

---

**Built with ❤️ for the Hackathon**
