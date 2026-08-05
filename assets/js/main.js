// OSSERVER Web Hosting & VPS Platform Interactive Logic

// State Management
const appState = {
  currency: 'UZS', // 'UZS' or 'USD'
  exchangeRate: 12800, // 1 USD = 12,800 UZS
  billingCycle: 'monthly', // 'monthly' or 'yearly' (20% discount)
  vpsConfig: {
    cpu: 2,        // Cores
    ram: 4,        // GB
    ssd: 50,       // GB NVMe
    bandwidth: 2,  // TB
    os: 'Ubuntu 24.04 LTS',
    datacenter: 'Toshkent (TAS-1 Datacenter)'
  },
  cart: []
};

// Formatting helpers
function formatPrice(amountInUSD) {
  let discountMultiplier = appState.billingCycle === 'yearly' ? 0.8 : 1.0;
  let finalUSD = amountInUSD * discountMultiplier;
  
  if (appState.currency === 'UZS') {
    let uzsPrice = Math.round(finalUSD * appState.exchangeRate);
    return uzsPrice.toLocaleString('uz-UZ') + " UZS";
  } else {
    return "$" + finalUSD.toFixed(2);
  }
}

function formatRawPrice(amountInUSD) {
  if (appState.currency === 'UZS') {
    let uzsPrice = Math.round(amountInUSD * appState.exchangeRate);
    return uzsPrice.toLocaleString('uz-UZ') + " UZS";
  } else {
    return "$" + amountInUSD.toFixed(2);
  }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initLucideIcons();
  initVPSCalculator();
  initDomainChecker();
  initBillingCycleToggle();
  initCurrencyToggle();
  initCart();
  initPingSimulator();
  initFAQAccordion();
  initLiveChat();
});

function initLucideIcons() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

// 1. VPS Custom Configurator
function initVPSCalculator() {
  const cpuSlider = document.getElementById('cpu-slider');
  const ramSlider = document.getElementById('ram-slider');
  const ssdSlider = document.getElementById('ssd-slider');
  const bwSlider = document.getElementById('bw-slider');

  if (!cpuSlider) return;

  function updateVPSPrice() {
    const cpu = parseInt(cpuSlider.value);
    const ram = parseInt(ramSlider.value);
    const ssd = parseInt(ssdSlider.value);
    const bw = parseInt(bwSlider.value);
    const osSelect = document.getElementById('vps-os-select');
    const os = osSelect ? osSelect.value : 'Ubuntu 24.04 LTS';

    // Base prices in USD/month
    const cpuCost = cpu * 3.5;
    const ramCost = ram * 2.0;
    const ssdCost = (ssd / 10) * 0.8;
    const bwCost = bw * 1.5;
    let osExtra = os.includes('Windows') ? 12 : 0;

    const totalUSD = cpuCost + ramCost + ssdCost + bwCost + osExtra;

    // Update UI elements
    document.getElementById('cpu-val').textContent = `${cpu} Core${cpu > 1 ? 's' : ''}`;
    document.getElementById('ram-val').textContent = `${ram} GB RAM`;
    document.getElementById('ssd-val').textContent = `${ssd} GB NVMe`;
    document.getElementById('bw-val').textContent = `${bw} TB Trafig`;

    appState.vpsConfig = { cpu, ram, ssd, bandwidth: bw, os, priceUSD: totalUSD };

    const calculatedPriceElement = document.getElementById('vps-total-price');
    if (calculatedPriceElement) {
      calculatedPriceElement.textContent = formatPrice(totalUSD);
      const cycleUnit = document.getElementById('vps-price-unit');
      if (cycleUnit) cycleUnit.textContent = appState.billingCycle === 'yearly' ? '/ oy (yillik to\'lov)' : '/ oy';
    }
  }

  [cpuSlider, ramSlider, ssdSlider, bwSlider].forEach(slider => {
    slider.addEventListener('input', updateVPSPrice);
  });

  const osSelect = document.getElementById('vps-os-select');
  if (osSelect) osSelect.addEventListener('change', updateVPSPrice);

  updateVPSPrice();

  // Add Custom VPS to Cart
  const addVpsBtn = document.getElementById('add-custom-vps-btn');
  if (addVpsBtn) {
    addVpsBtn.addEventListener('click', () => {
      const cfg = appState.vpsConfig;
      const itemName = `OSServer Custom VPS (${cfg.cpu} vCPU, ${cfg.ram}GB RAM, ${cfg.ssd}GB NVMe, ${cfg.os})`;
      addToCart({
        id: 'vps-custom-' + Date.now(),
        name: itemName,
        type: 'VPS Server',
        priceUSD: cfg.priceUSD,
        cycle: appState.billingCycle
      });
      showNotification("Savatga qo'shildi!", `${itemName} savatchangizga kiritildi.`, 'success');
    });
  }
}

// 2. Domain Checker Logic
function initDomainChecker() {
  const form = document.getElementById('domain-search-form');
  const input = document.getElementById('domain-input');
  const resultsContainer = document.getElementById('domain-results');

  if (!form || !input) return;

  const mockTLDs = [
    { ext: '.uz', basePriceUSD: 9.38, status: 'available', popularity: 'Eng Ommabop' },
    { ext: '.com', basePriceUSD: 12.50, status: 'available', popularity: 'Xalqaro Standard' },
    { ext: '.net', basePriceUSD: 13.99, status: 'available', popularity: 'Tarmoq va Texnologiya' },
    { ext: '.org', basePriceUSD: 14.20, status: 'taken', popularity: 'Tashkilotlar uchun' },
    { ext: '.io', basePriceUSD: 38.00, status: 'available', popularity: 'IT & Startup' },
    { ext: '.ai', basePriceUSD: 69.00, status: 'available', popularity: 'Sun\'iy Intellekt' }
  ];

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let query = input.value.trim().toLowerCase();
    if (!query) return;

    // Clean query (remove www or existing tld)
    query = query.replace(/^https?:\/\//, '').replace(/^www\./, '').split('.')[0];
    if (!query) query = "mybrand";

    resultsContainer.classList.remove('hidden');
    resultsContainer.innerHTML = `
      <div class="p-8 text-center glass-panel rounded-2xl animate-pulse">
        <div class="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p class="text-slate-300 font-medium">${query}.* domenlari mavjudligi tekshirilmoqda...</p>
      </div>
    `;

    setTimeout(() => {
      renderDomainResults(query, mockTLDs);
    }, 750);
  });
}

function renderDomainResults(domainName, tlds) {
  const container = document.getElementById('domain-results');
  if (!container) return;

  let html = `
    <div class="space-y-3">
      <div class="flex items-center justify-between mb-4">
        <h4 class="text-xl font-bold text-white flex items-center gap-2">
          <span>Qidiruv natijalari:</span>
          <span class="text-cyan-400 font-mono font-extrabold">${domainName}</span>
        </h4>
        <span class="text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">6 ta TLD ko'rib chiqildi</span>
      </div>
  `;

  tlds.forEach((tld, idx) => {
    // Randomize availability based on domain name seed for realism
    const isTaken = (domainName.length % (idx + 2) === 0 && tld.ext !== '.uz');
    const fullDomain = domainName + tld.ext;
    const priceText = formatRawPrice(tld.basePriceUSD);

    html += `
      <div class="glass-panel p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 transition hover:border-slate-600">
        <div class="flex items-center gap-3 w-full md:w-auto">
          <div class="w-10 h-10 rounded-lg ${isTaken ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'} flex items-center justify-center font-bold font-mono">
            ${tld.ext}
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="font-bold text-lg text-white font-mono">${fullDomain}</span>
              ${tld.popularity ? `<span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">${tld.popularity}</span>` : ''}
            </div>
            <span class="text-xs ${isTaken ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'}">
              ${isTaken ? '✖ Band qilingan' : '✔ Ro\'yxatdan o\'tish uchun bo\'sh!'}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div class="text-right">
            <div class="font-extrabold text-white text-lg font-mono">${priceText}</div>
            <div class="text-[11px] text-slate-400">/ 1-yil uchun</div>
          </div>
          ${isTaken ? `
            <button disabled class="px-4 py-2 bg-slate-800 text-slate-500 rounded-lg text-sm font-semibold cursor-not-allowed border border-slate-700">
              Band
            </button>
          ` : `
            <button onclick="addDomainToCart('${fullDomain}', ${tld.basePriceUSD})" class="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-lg text-sm font-semibold shadow-lg shadow-cyan-500/20 transition transform active:scale-95 flex items-center gap-2">
              <i data-lucide="shopping-cart" class="w-4 h-4"></i>
              Savatga
            </button>
          `}
        </div>
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
  initLucideIcons();
}

function addDomainToCart(domainName, priceUSD) {
  addToCart({
    id: 'domain-' + domainName,
    name: `Domen: ${domainName}`,
    type: 'Domen Ro\'yxati',
    priceUSD: priceUSD,
    cycle: 'yearly'
  });
  showNotification("Domen qo'shildi!", `${domainName} savatga joylandi.`, 'success');
}

// 3. Billing Cycle & Currency Switchers
function initBillingCycleToggle() {
  const toggleBtn = document.getElementById('billing-toggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('change', (e) => {
    appState.billingCycle = e.target.checked ? 'yearly' : 'monthly';
    updateAllPricesUI();
  });
}

function initCurrencyToggle() {
  const currencyBtns = document.querySelectorAll('.currency-btn');
  currencyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-currency');
      appState.currency = selected;

      currencyBtns.forEach(b => {
        if (b.getAttribute('data-currency') === selected) {
          b.classList.add('bg-cyan-500', 'text-slate-950', 'font-bold');
          b.classList.remove('bg-slate-800', 'text-slate-300');
        } else {
          b.classList.remove('bg-cyan-500', 'text-slate-950', 'font-bold');
          b.classList.add('bg-slate-800', 'text-slate-300');
        }
      });

      updateAllPricesUI();
    });
  });
}

function updateAllPricesUI() {
  // Update Shared Hosting prices
  document.querySelectorAll('[data-plan-usd]').forEach(el => {
    const usdVal = parseFloat(el.getAttribute('data-plan-usd'));
    el.textContent = formatPrice(usdVal);
  });

  // Re-run VPS price calculation
  const cpuSlider = document.getElementById('cpu-slider');
  if (cpuSlider) {
    cpuSlider.dispatchEvent(new Event('input'));
  }

  // Update Cart total if visible
  renderCartUI();
}

// 4. Shopping Cart System
function initCart() {
  const cartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cartBtn && cartDrawer) {
    cartBtn.addEventListener('click', () => openCartDrawer(true));
  }
  if (closeCartBtn && cartDrawer) {
    closeCartBtn.addEventListener('click', () => openCartDrawer(false));
  }
  if (cartOverlay) {
    cartOverlay.addEventListener('click', () => openCartDrawer(false));
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (appState.cart.length === 0) {
        showNotification("Savatingiz bo'sh!", "Iltimos, avval xizmat yoki domen tanlang.", "warning");
        return;
      }
      openCheckoutModal();
    });
  }
}

function openCartDrawer(isOpen) {
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  if (!cartDrawer || !cartOverlay) return;

  if (isOpen) {
    cartDrawer.classList.remove('translate-x-full');
    cartOverlay.classList.remove('hidden');
    renderCartUI();
  } else {
    cartDrawer.classList.add('translate-x-full');
    cartOverlay.classList.add('hidden');
  }
}

function addToCart(item) {
  const existingIdx = appState.cart.findIndex(i => i.id === item.id);
  if (existingIdx > -1) {
    appState.cart[existingIdx] = item;
  } else {
    appState.cart.push(item);
  }
  updateCartBadge();
  renderCartUI();
}

function removeFromCart(itemId) {
  appState.cart = appState.cart.filter(i => i.id !== itemId);
  updateCartBadge();
  renderCartUI();
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  badges.forEach(b => {
    b.textContent = appState.cart.length;
    if (appState.cart.length > 0) {
      b.classList.remove('hidden');
    } else {
      b.classList.add('hidden');
    }
  });
}

function renderCartUI() {
  const cartItemsContainer = document.getElementById('cart-items-list');
  const cartTotalEl = document.getElementById('cart-total-price');

  if (!cartItemsContainer || !cartTotalEl) return;

  if (appState.cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="text-center py-12 text-slate-400">
        <i data-lucide="shopping-bag" class="w-12 h-12 mx-auto mb-3 text-slate-600"></i>
        <p class="font-medium text-lg">Savatingiz hozircha bo'sh</p>
        <p class="text-sm text-slate-500 mt-1">Tariflarimiz yoki domenlar ro'yxatini ko'rib chiqing</p>
      </div>
    `;
    cartTotalEl.textContent = formatPrice(0);
    initLucideIcons();
    return;
  }

  let totalUSD = 0;
  let itemsHTML = '';

  appState.cart.forEach(item => {
    let itemPriceUSD = item.priceUSD;
    if (item.cycle === 'yearly' && item.type !== 'Domen Ro\'yxati') {
      itemPriceUSD = itemPriceUSD * 0.8 * 12; // Annual total with 20% off
    }
    totalUSD += itemPriceUSD;

    itemsHTML += `
      <div class="glass-panel p-4 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
        <div class="space-y-1 overflow-hidden">
          <span class="text-[10px] uppercase tracking-wider text-cyan-400 font-bold font-mono">${item.type}</span>
          <h5 class="text-sm font-semibold text-white truncate">${item.name}</h5>
          <p class="text-xs text-slate-400 font-mono">Davriylik: ${item.cycle === 'yearly' ? '1 Yillik' : 'Oylik'}</p>
        </div>
        <div class="text-right flex-shrink-0">
          <div class="font-bold text-white font-mono text-sm">${formatRawPrice(itemPriceUSD)}</div>
          <button onclick="removeFromCart('${item.id}')" class="text-xs text-rose-400 hover:text-rose-300 hover:underline mt-1">
            O'chirish
          </button>
        </div>
      </div>
    `;
  });

  cartItemsContainer.innerHTML = itemsHTML;
  cartTotalEl.textContent = formatRawPrice(totalUSD);
  initLucideIcons();
}

// 5. Datacenter Ping Simulator
function initPingSimulator() {
  const pings = {
    'tas': { min: 1, max: 4 },
    'fra': { min: 38, max: 48 },
    'sin': { min: 72, max: 85 },
    'usa': { min: 110, max: 130 }
  };

  setInterval(() => {
    Object.keys(pings).forEach(key => {
      const el = document.getElementById(`ping-${key}`);
      if (el) {
        const randPing = Math.floor(Math.random() * (pings[key].max - pings[key].min + 1)) + pings[key].min;
        el.textContent = `${randPing} ms`;
      }
    });
  }, 3000);
}

// 6. FAQ Accordion
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const header = item.querySelector('.faq-header');
    if (header) {
      header.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');

        // Close all
        faqItems.forEach(i => {
          i.classList.remove('active');
          const content = i.querySelector('.faq-content');
          const icon = i.querySelector('.faq-icon');
          if (content) content.classList.add('hidden');
          if (icon) icon.style.transform = 'rotate(0deg)';
        });

        if (!isOpen) {
          item.classList.add('active');
          const content = item.querySelector('.faq-content');
          const icon = item.querySelector('.faq-icon');
          if (content) content.classList.remove('hidden');
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    }
  });
}

// 7. Live Support Chat Drawer
function initLiveChat() {
  const chatToggle = document.getElementById('live-chat-toggle');
  const chatWindow = document.getElementById('live-chat-window');
  const closeChat = document.getElementById('close-chat');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');

  if (!chatToggle || !chatWindow) return;

  chatToggle.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
  });

  if (closeChat) {
    closeChat.addEventListener('click', () => {
      chatWindow.classList.add('hidden');
    });
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;

      // Add user message
      const userMsg = document.createElement('div');
      userMsg.className = 'flex justify-end mb-3';
      userMsg.innerHTML = `
        <div class="bg-cyan-600 text-white p-3 rounded-2xl rounded-tr-none text-xs max-w-[80%] shadow-md">
          ${escapeHTML(text)}
        </div>
      `;
      chatMessages.appendChild(userMsg);
      chatInput.value = '';
      chatMessages.scrollTop = chatMessages.scrollHeight;

      // Simulate bot reply
      setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'flex justify-start mb-3';
        botMsg.innerHTML = `
          <div class="bg-slate-800 text-slate-200 border border-slate-700 p-3 rounded-2xl rounded-tl-none text-xs max-w-[80%] shadow-md">
            Assalomu alaykum! OSSERVER operatori so'rovingizni qabul qildi. Server va domenlar bo'yicha 24/7 yordam berishga tayyormiz!
          </div>
        `;
        chatMessages.appendChild(botMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }, 1000);
    });
  }
}

// Global Modal Handlers
function openCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.remove('hidden');
  }
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

function processOrder(e) {
  e.preventDefault();
  closeCheckoutModal();
  openCartDrawer(false);
  appState.cart = [];
  updateCartBadge();
  showNotification("Buyurtma Qabul Qilindi! 🎉", "Operatorlarimiz 5 daqiqa ichida siz bilan bog'lanishadi.", "success");
}

// Helper Notifications
function showNotification(title, msg, type = 'info') {
  const toast = document.createElement('div');
  const bg = type === 'success' ? 'bg-emerald-950 border-emerald-500 text-emerald-200' :
             type === 'warning' ? 'bg-amber-950 border-amber-500 text-amber-200' :
             'bg-cyan-950 border-cyan-500 text-cyan-200';

  toast.className = `fixed bottom-6 right-6 z-50 p-4 rounded-xl border ${bg} shadow-2xl backdrop-blur-md transform transition-all duration-300 max-w-sm flex items-start gap-3 animate-bounce`;
  toast.innerHTML = `
    <div class="flex-1">
      <h6 class="font-bold text-sm text-white">${title}</h6>
      <p class="text-xs opacity-90 mt-1">${msg}</p>
    </div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-white">&times;</button>
  `;

  document.body.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4500);
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
