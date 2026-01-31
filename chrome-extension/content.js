/**
 * OmniAI Content Script
 * Detects cart additions on e-commerce websites and sends events to backend
 */

console.log('🛍️ OmniAI Shopping Assistant Active');

// Configuration
const BACKEND_URL = 'http://localhost:8000';
const USER_ID = 'user_' + Date.now(); // In production, get from storage

// Detect which site we're on
const currentSite = window.location.hostname;
let siteConfig = {};

if (currentSite.includes('myntra.com')) {
  siteConfig = {
    name: 'Myntra',
    addToCartSelector: 'button[data-track="add to bag"], .pdp-add-to-bag',
    productNameSelector: 'h1.pdp-title, .pdp-name',
    priceSelector: '.pdp-price strong, .pdp-price',
    imageSelector: '.image-grid-image img, .pdp-image img',
    brandSelector: '.pdp-brand, .brand-name'
  };
} else if (currentSite.includes('ajio.com')) {
  siteConfig = {
    name: 'Ajio',
    addToCartSelector: '.add-to-cart-btn, .btn-add-to-cart',
    productNameSelector: '.prod-name, h1',
    priceSelector: '.prod-sp, .price',
    imageSelector: '.product-image img',
    brandSelector: '.brand'
  };
} else if (currentSite.includes('hm.com')) {
  siteConfig = {
    name: 'H&M',
    addToCartSelector: 'button[data-test="addToBag"]',
    productNameSelector: 'h1',
    priceSelector: '.price',
    imageSelector: '.product-detail-main-image img',
    brandSelector: 'span[data-test="brandName"]'
  };
} else if (currentSite.includes('localhost:3000')) {
  siteConfig = {
    name: 'OmniAI Shop',
    addToCartSelector: '.add-to-cart-btn, [data-action="add-to-cart"]',
    productNameSelector: '.product-name, h1',
    priceSelector: '.product-price, .price',
    imageSelector: '.product-image img',
    brandSelector: '.product-brand, .brand'
  };
}

// Extract product data from page
function extractProductData() {
  try {
    const productData = {
      site: siteConfig.name,
      url: window.location.href,
      timestamp: new Date().toISOString()
    };

    // Extract product name
    const nameEl = document.querySelector(siteConfig.productNameSelector);
    productData.name = nameEl ? nameEl.textContent.trim() : 'Unknown Product';

    // Extract price
    const priceEl = document.querySelector(siteConfig.priceSelector);
    if (priceEl) {
      const priceText = priceEl.textContent.trim();
      productData.price = priceText.replace(/[^0-9]/g, '');
      productData.priceDisplay = priceText;
    }

    // Extract image
    const imageEl = document.querySelector(siteConfig.imageSelector);
    productData.image = imageEl ? imageEl.src : '';

    // Extract brand
    const brandEl = document.querySelector(siteConfig.brandSelector);
    productData.brand = brandEl ? brandEl.textContent.trim() : siteConfig.name;

    console.log('📦 Extracted product data:', productData);
    return productData;
  } catch (error) {
    console.error('Error extracting product data:', error);
    return null;
  }
}

// Send event to backend
async function sendCartEvent(productData) {
  try {
    console.log('📤 Sending cart event to backend...');
    
    const response = await fetch(`${BACKEND_URL}/api/events/cart-addition`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user_id: USER_ID,
        event_type: 'cart_addition',
        product: productData,
        channel: 'chrome_extension'
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ Event sent successfully:', data);
      
      // Show notification
      showNotification('Added to AI Cart!', `${productData.name} - AI recommendations coming soon!`);
      
      // Send to background script for WhatsApp notification
      chrome.runtime.sendMessage({
        type: 'CART_EVENT',
        data: productData
      });
    } else {
      console.error('❌ Failed to send event:', response.statusText);
    }
  } catch (error) {
    console.error('❌ Error sending cart event:', error);
  }
}

// Show in-page notification
function showNotification(title, message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    z-index: 999999;
    font-family: Arial, sans-serif;
    max-width: 300px;
    animation: slideIn 0.3s ease-out;
  `;
  
  notification.innerHTML = `
    <div style="font-weight: bold; font-size: 16px; margin-bottom: 4px;">
      🛍️ ${title}
    </div>
    <div style="font-size: 14px; opacity: 0.9;">
      ${message}
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Listen for "Add to Cart" clicks
function setupCartDetection() {
  console.log('🔍 Setting up cart detection for:', siteConfig.name);
  
  // Use event delegation for dynamically added buttons
  document.addEventListener('click', async (e) => {
    const target = e.target.closest(siteConfig.addToCartSelector);
    
    if (target) {
      console.log('🎯 Add to Cart clicked!');
      
      // Wait a moment for page to update
      setTimeout(async () => {
        const productData = extractProductData();
        if (productData) {
          await sendCartEvent(productData);
        }
      }, 500);
    }
  }, true);
}

// Initialize when page loads
if (siteConfig.name) {
  console.log('✅ OmniAI active on:', siteConfig.name);
  setupCartDetection();
  
  // Send page view event
  chrome.runtime.sendMessage({
    type: 'PAGE_VIEW',
    site: siteConfig.name,
    url: window.location.href
  });
} else {
  console.log('ℹ️ OmniAI: Site not configured for tracking');
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_PRODUCT_DATA') {
    const productData = extractProductData();
    sendResponse({ success: true, data: productData });
  }
  return true;
});
