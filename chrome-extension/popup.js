/**
 * OmniAI Popup Script
 */

console.log('🎨 Popup loaded');

// Load cart events
function loadCartEvents() {
  chrome.runtime.sendMessage({ type: 'GET_CART_EVENTS' }, (response) => {
    const events = response.events || [];
    const container = document.getElementById('cartEvents');
    const emptyState = document.getElementById('emptyState');
    
    document.getElementById('itemsTracked').textContent = events.length;
    document.getElementById('recommendations').textContent = events.length * 2;
    
    if (events.length === 0) {
      container.style.display = 'none';
      emptyState.style.display = 'block';
      return;
    }
    
    container.style.display = 'block';
    emptyState.style.display = 'none';
    
    container.innerHTML = events.slice(-5).reverse().map(event => `
      <div class="event-item">
        <h3>${event.name || 'Product'}</h3>
        <p>${event.brand || event.site} • ${event.priceDisplay || 'Price not available'}</p>
        <p style="font-size: 11px; margin-top: 4px;">${new Date(event.timestamp).toLocaleString()}</p>
      </div>
    `).join('');
  });
}

// Open dashboard
document.getElementById('openDashboard').addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:3000' });
});

// Clear events
document.getElementById('clearEvents').addEventListener('click', () => {
  if (confirm('Clear all tracked items?')) {
    chrome.runtime.sendMessage({ type: 'CLEAR_EVENTS' }, () => {
      loadCartEvents();
    });
  }
});

// Load on open
loadCartEvents();

// Refresh every 2 seconds
setInterval(loadCartEvents, 2000);
