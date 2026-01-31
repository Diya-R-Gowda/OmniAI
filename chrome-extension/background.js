/**
 * OmniAI Background Service Worker
 * Manages extension state and coordinates between content scripts and popup
 */

console.log('🚀 OmniAI Background Service Started');

const BACKEND_URL = 'http://localhost:8000';
let cartEvents = [];
let activeTab = null;

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Background received message:', request.type);
  
  if (request.type === 'CART_EVENT') {
    // Store cart event
    cartEvents.push({
      ...request.data,
      timestamp: new Date().toISOString(),
      tabId: sender.tab.id
    });
    
    // Show browser notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'OmniAI Shopping Assistant',
      message: `Added "${request.data.name}" to your AI cart! Check recommendations.`,
      priority: 2
    });
    
    // Trigger WhatsApp notification via backend
    triggerWhatsAppNotification(request.data);
    
    sendResponse({ success: true });
  }
  
  if (request.type === 'PAGE_VIEW') {
    activeTab = {
      site: request.site,
      url: request.url,
      timestamp: new Date().toISOString()
    };
    sendResponse({ success: true });
  }
  
  if (request.type === 'GET_CART_EVENTS') {
    sendResponse({ events: cartEvents });
  }
  
  return true;
});

// Trigger WhatsApp notification via backend
async function triggerWhatsAppNotification(productData) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/events/trigger-whatsapp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        product: productData,
        message_type: 'cart_addition'
      })
    });
    
    if (response.ok) {
      console.log('✅ WhatsApp notification triggered');
    }
  } catch (error) {
    console.error('❌ Error triggering WhatsApp:', error);
  }
}

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  console.log('🔘 Extension icon clicked');
});

// Track installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('🎉 OmniAI Extension Installed!');
    
    // Open welcome page
    chrome.tabs.create({
      url: 'http://localhost:3000/welcome'
    });
  }
});
