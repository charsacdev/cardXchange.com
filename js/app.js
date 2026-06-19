// --- CONFIGURATION ---
// Replace this with your actual WhatsApp phone number (with country code, e.g. '1234567890' or '2348012345678')
const WHATSAPP_NUMBER = '+2349112880829';

// --- GIFT CARD DATABASE ---
const GIFT_CARDS = [
  {
    id: 'steam',
    name: 'Steam Gift Card',
    category: 'gaming',
    brand: 'Steam',
    desc: 'Unlock millions of PC games, hardware, and community items instantly.',
    defaultPrice: 50,
    values: [20, 50, 100],
    artClass: 'art-steam',
    bgImage: 'assets/steam_bg.png'
  },
  {
    id: 'apple',
    name: 'Apple Gift Card',
    category: 'entertainment',
    brand: 'Apple',
    desc: 'One card for apps, games, music, movies, and Apple Store products.',
    defaultPrice: 100,
    values: [25, 50, 100],
    artClass: 'art-apple',
    bgImage: 'assets/apple_bg.png'
  },
  {
    id: 'playstation',
    name: 'PlayStation Network',
    category: 'gaming',
    brand: 'PlayStation',
    desc: 'Purchase games, add-ons, and PS Plus subscriptions on PS4 & PS5.',
    defaultPrice: 50,
    values: [25, 50, 100],
    artClass: 'art-playstation',
    bgImage: 'assets/playstation_bg.png'
  },
  {
    id: 'xbox',
    name: 'Xbox Live & Games',
    category: 'gaming',
    brand: 'Xbox',
    desc: 'Get full games, digital content, and Xbox Game Pass memberships.',
    defaultPrice: 50,
    values: [25, 50, 100],
    artClass: 'art-xbox',
    bgImage: 'assets/xbox_bg.png'
  },
  {
    id: 'amazon',
    name: 'Amazon Gift Card',
    category: 'shopping',
    brand: 'Amazon',
    desc: 'Shop millions of products with fast shipping and secure checkout.',
    defaultPrice: 50,
    values: [15, 25, 50, 100],
    artClass: 'art-amazon',
    bgImage: 'assets/amazon_bg.png'
  },
  {
    id: 'googleplay',
    name: 'Google Play Gift Card',
    category: 'entertainment',
    brand: 'Google Play',
    desc: 'Get millions of Android apps, games, movies, books, and more.',
    defaultPrice: 25,
    values: [10, 25, 50, 100],
    artClass: 'art-googleplay',
    bgImage: 'assets/googleplay_bg.png'
  },
  {
    id: 'spotify',
    name: 'Spotify Premium',
    category: 'entertainment',
    brand: 'Spotify',
    desc: 'Stream music and podcasts ad-free with offline playback.',
    defaultPrice: 30,
    values: [10, 30, 60],
    artClass: 'art-spotify',
    bgImage: 'assets/spotify_bg.png'
  },
  {
    id: 'netflix',
    name: 'Netflix Gift Card',
    category: 'entertainment',
    brand: 'Netflix',
    desc: 'Enjoy unlimited movies, TV shows, and award-winning originals.',
    defaultPrice: 50,
    values: [25, 50, 100],
    artClass: 'art-netflix',
    bgImage: 'assets/netflix_bg.png'
  }
];

// --- APP STATE ---
let cart = [];
let selectedValues = {};

GIFT_CARDS.forEach(card => {
  selectedValues[card.id] = card.defaultPrice;
});

// --- LOAD CART FROM STORAGE ---
function loadCart() {
  const storedCart = localStorage.getItem('cx_cart');
  if (storedCart) {
    try {
      cart = JSON.parse(storedCart);
    } catch (e) {
      cart = [];
    }
  }
}

// --- SAVE CART TO STORAGE ---
function saveCart() {
  localStorage.setItem('cx_cart', JSON.stringify(cart));
}

// --- DOM ELEMENTS ---
let cartDrawer, cartItemsContainer, cartTotalElement, cartBadge;
let searchInput, filterSelect, modalOverlay, modalContent;
let menuDrawer, menuToggle, menuCloseBtn, drawerOverlay;

function setupDOMElements() {
  cartDrawer = document.getElementById('cartDrawer');
  cartItemsContainer = document.getElementById('cartItems');
  cartTotalElement = document.getElementById('cartTotal');
  cartBadge = document.querySelector('.cart-badge');
  searchInput = document.getElementById('searchInput');
  filterSelect = document.getElementById('filterSelect');
  modalOverlay = document.getElementById('modalOverlay');
  modalContent = document.getElementById('modalContent');
  menuDrawer = document.getElementById('menuDrawer');
  menuToggle = document.getElementById('menuToggle');
  menuCloseBtn = document.getElementById('menuCloseBtn');
  drawerOverlay = document.getElementById('drawerOverlay');
}

// --- LIGHT / DARK THEME TOGGLER ---
function initTheme() {
  const savedTheme = localStorage.getItem('cx_theme') || 'dark';
  document.body.setAttribute('data-theme', savedTheme);

  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.body.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.body.setAttribute('data-theme', newTheme);
      localStorage.setItem('cx_theme', newTheme);
    });
  }
}

// --- DYNAMIC CATALOG RENDERING ---
function renderCatalog() {
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;

  const query = searchInput.value.toLowerCase();
  const category = filterSelect.value;

  const filteredCards = GIFT_CARDS.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(query) || card.desc.toLowerCase().includes(query);
    const matchesCategory = category === 'all' || card.category === category;
    return matchesSearch && matchesCategory;
  });

  if (filteredCards.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 48px; height: 48px; margin: 0 auto 1rem; opacity: 0.5;">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <h3>No gift cards found matching your search.</h3>
        <p style="font-size: 0.85rem; margin-top: 0.5rem;">Try choosing another category or clearing your query.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filteredCards.map((card, idx) => {
    const currentVal = selectedValues[card.id];

    // Set background image directly on the container itself with linear-gradient overlay mask for text contrast
    const bgStyle = card.bgImage
      ? `style="background-image: linear-gradient(to bottom, rgba(5, 7, 17, 0.15) 0%, rgba(5, 7, 17, 0) 100%), url('${card.bgImage}')"`
      : '';

    const valButtonsHTML = card.values.map(val => `
      <button class="glass-btn val-btn ${val === currentVal ? 'active-val' : ''}" 
              data-id="${card.id}" 
              data-val="${val}">
        $${val}
      </button>
    `).join('');

    const aosFade = `data-aos="fade-up" data-aos-delay="${(idx % 4) * 100}"`;

    return `
      <article class="giftcard-card ${card.artClass}" ${bgStyle} ${aosFade} data-id="${card.id}">
        <div class="card-visual-preview">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <div class="brand-badge">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75-3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5h15a2.25 2.25 0 002.25-2.25V14.1" />
              </svg>
              ${card.brand}
            </div>
            <div style="width: 28px; height: 20px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); border-radius: 4px; box-shadow: inset 0 1px 2px rgba(255,255,255,0.3); opacity: 0.85;"></div>
          </div>
          <span style="font-size: 0.6rem; background: rgba(16, 185, 129, 0.2); color: #10b981; border: 1px solid rgba(16,185,129,0.35); padding: 0.2rem 0.5rem; border-radius: 20px; align-self: flex-start; margin-top: 0.5rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; display: inline-flex; align-items: center; gap: 0.25rem; backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);">
            <span style="width: 5px; height: 5px; background: #10b981; border-radius: 50%; display: inline-block; box-shadow: 0 0 4px #10b981;"></span>
            Instant Delivery
          </span>
          <div class="preview-value" id="preview-val-${card.id}">$${currentVal}</div>
        </div>
        
        <div class="card-info-panel">
          <h3 class="card-title">${card.name}</h3>
          
          <div class="denomination-selector" style="display: flex; gap: 0.4rem; margin-bottom: 0.5rem; flex-wrap: wrap;">
            ${valButtonsHTML}
          </div>
          
          <div class="card-purchase">
            <div class="card-price-info">
              <span class="price-label">Price</span>
              <span class="price-value" id="price-val-${card.id}">$${currentVal}.00</span>
            </div>
            <button class="add-cart-btn" onclick="triggerAddToCart('${card.id}')" title="Add to Cart">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" style="width: 18px; height: 18px;">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('.val-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cardId = e.currentTarget.getAttribute('data-id');
      const val = parseInt(e.currentTarget.getAttribute('data-val'));

      selectedValues[cardId] = val;

      document.getElementById(`preview-val-${cardId}`).innerText = `$${val}`;
      document.getElementById(`price-val-${cardId}`).innerText = `$${val}.00`;

      const parent = e.currentTarget.closest('.denomination-selector');
      parent.querySelectorAll('.val-btn').forEach(b => b.classList.remove('active-val'));
      e.currentTarget.classList.add('active-val');
    });
  });

  grid.querySelectorAll('.giftcard-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);
    });
  });
}

// --- CART ACTIONS ---
function triggerAddToCart(cardId) {
  const card = GIFT_CARDS.find(c => c.id === cardId);
  if (!card) return;

  const value = selectedValues[cardId] || card.defaultPrice;
  const existingItem = cart.find(item => item.id === cardId && item.value === value);

  if (existingItem) {
    existingItem.qty++;
  } else {
    cart.push({
      id: card.id,
      name: card.name,
      brand: card.brand,
      value: value,
      qty: 1,
      artClass: card.artClass,
      bgImage: card.bgImage
    });
  }

  saveCart();
  updateCartUI();
  openCart();
}

function changeQty(index, amount) {
  cart[index].qty += amount;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  updateCartUI();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  if (!cartBadge) return;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.innerText = totalQty;
  cartBadge.style.display = totalQty > 0 ? 'flex' : 'none';

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart-message">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
        <p>Your cart is empty</p>
      </div>
    `;
    cartTotalElement.innerText = '$0.00';
    return;
  }

  const totalCost = cart.reduce((sum, item) => sum + (item.value * item.qty), 0);
  cartTotalElement.innerText = `$${totalCost.toFixed(2)}`;

  cartItemsContainer.innerHTML = cart.map((item, index) => {
    const bgStyle = item.bgImage ? `style="background-image: url('${item.bgImage}')"` : '';
    return `
      <div class="cart-item">
        <div class="cart-item-image ${item.artClass}" ${bgStyle}></div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.brand} ($${item.value})</div>
          <div class="cart-item-price">$${(item.value * item.qty).toFixed(2)}</div>
          <div class="cart-item-quantity">
            <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="removeCartItem(${index})" title="Remove item">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width: 18px; height: 18px;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>
    `;
  }).join('');
}

function openCart() {
  if (cartDrawer) cartDrawer.classList.add('open');
  if (drawerOverlay) drawerOverlay.classList.add('open');
}

function closeCart() {
  if (cartDrawer) cartDrawer.classList.remove('open');
  if (drawerOverlay) drawerOverlay.classList.remove('open');
}

function openMenu() {
  if (menuDrawer) menuDrawer.classList.add('open');
  if (drawerOverlay) drawerOverlay.classList.add('open');
}

function closeMenu() {
  if (menuDrawer) menuDrawer.classList.remove('open');
  if (drawerOverlay) drawerOverlay.classList.remove('open');
}

// --- MODALS FLOW ---
function openModal(bodyContentHTML) {
  if (!modalContent || !modalOverlay) return;
  modalContent.innerHTML = bodyContentHTML;
  modalOverlay.classList.add('open');
}

function closeModal() {
  if (modalOverlay) modalOverlay.classList.remove('open');
}

// Checkout Dialogue Form Redirecting to WhatsApp
function triggerCheckout() {
  if (cart.length === 0) return;
  closeCart();

  const totalCost = cart.reduce((sum, item) => sum + (item.value * item.qty), 0);
  const itemsSummaryHTML = cart.map(item => `
    <div class="summary-row">
      <span>${item.brand} Gift Card ($${item.value}) x${item.qty}</span>
      <span>$${(item.value * item.qty).toFixed(2)}</span>
    </div>
  `).join('');

  const bodyHTML = `
    <button class="modal-close" onclick="closeModal()">✕</button>
    <h2 class="modal-title">Secure Checkout via WhatsApp</h2>
    <div class="modal-body">
      <div class="checkout-details-summary">
        ${itemsSummaryHTML}
        <div class="summary-row total">
          <span>Total Price</span>
          <span>$${totalCost.toFixed(2)}</span>
        </div>
      </div>
      
      <form id="checkoutForm" onsubmit="handleCheckoutSubmit(event)">
        <div class="form-group">
          <label for="checkoutEmail">Delivery Email Address</label>
          <input type="email" id="checkoutEmail" required class="form-input" placeholder="you@example.com">
          <span style="font-size: 0.75rem; color: var(--text-muted-dark); margin-top: 0.25rem; display: block;">
            Your email is used to verify and log your order records.
          </span>
        </div>
        
        <div class="form-group">
          <label for="checkoutCardName">Your Name</label>
          <input type="text" id="checkoutCardName" required class="form-input" placeholder="John Doe">
        </div>
        
        <p style="font-size: 0.825rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 1.5rem; background: rgba(0, 242, 254, 0.05); padding: 0.75rem; border-radius: 8px; border: 1px solid rgba(0, 242, 254, 0.15);">
          <strong>Note:</strong> We route our order checking directly to the secure secure admin chat on WhatsApp to prevent credit card fraud. Clicking the button below will immediately open WhatsApp to finish the transaction.
        </p>
        
        <button type="submit" class="glass-btn btn-primary" style="width: 100%; padding: 1.1rem; justify-content: center;">
          Connect to Admin on WhatsApp
        </button>
      </form>
    </div>
  `;

  openModal(bodyHTML);
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('checkoutEmail').value;
  const name = document.getElementById('checkoutCardName').value;
  const totalCost = cart.reduce((sum, item) => sum + (item.value * item.qty), 0);

  openModal(`
    <h2 class="modal-title" style="text-align: center;">Routing Secure Gateway</h2>
    <div class="modal-body" style="text-align: center; padding: 2rem 0;">
      <div class="loading-ring" style="width: 60px; height: 60px; border: 4px solid rgba(0, 242, 254, 0.1); border-top-color: var(--accent-cyan); border-radius: 50%; margin: 0 auto 2rem; animation: spin 1s infinite linear;"></div>
      <p style="color: var(--text-muted);">Packaging your order catalog details...</p>
    </div>
  `);

  if (!document.getElementById('loadingSpinnerStyles')) {
    const s = document.createElement('style');
    s.id = 'loadingSpinnerStyles';
    s.innerText = `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`;
    document.head.appendChild(s);
  }

  let orderSummary = '';
  cart.forEach(item => {
    orderSummary += `• ${item.brand} Gift Card ($${item.value}) x${item.qty} = $${(item.value * item.qty).toFixed(2)}\n`;
  });

  const msgText = `Hello CardXchange Admin!\n\nI would like to purchase the following gift cards:\n${orderSummary}\nTotal Price: $${totalCost.toFixed(2)}\n\nMy Details:\n- Name: ${name}\n- Delivery Email: ${email}\n\nPlease provide me with payment details to complete this transaction. Thank you!`;

  setTimeout(() => {
    const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msgText)}`;
    window.open(waUrl, '_blank');

    openModal(`
      <button class="modal-close" onclick="closeModal()">✕</button>
      <div class="success-checkmark">✓</div>
      <h2 class="modal-title" style="text-align: center; margin-bottom: 0.5rem;">Redirected successfully!</h2>
      <p style="text-align: center; color: var(--text-muted); margin-bottom: 1.5rem;">We have opened WhatsApp in a new tab.</p>
      
      <div class="modal-body" style="background: rgba(128, 128, 128, 0.05); border: 1px solid var(--glass-border); border-radius: 20px; padding: 1.5rem;">
        <h4 style="color: var(--text-main); margin-bottom: 0.5rem;">What happens next?</h4>
        <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5;">
          1. Send the pre-filled message inside the WhatsApp chat tab.<br>
          2. The admin will immediately verify your order and provide payment directions.<br>
          3. Once paid, your codes will be delivered directly to <strong>${email}</strong>.
        </p>
      </div>
      
      <button class="glass-btn btn-primary" onclick="closeModal()" style="width: 100%; padding: 1.1rem; justify-content: center; margin-top: 2rem;">
        Back to Catalog
      </button>
    `);

    cart = [];
    saveCart();
    updateCartUI();
  }, 1500);
}

// Sell Quote Calculations (INDEX ONLY)
function updateSellQuote() {
  const brandEl = document.getElementById('sellBrand');
  const valueInputEl = document.getElementById('sellValue');
  const quoteValue = document.getElementById('quoteValue');
  const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');

  if (!brandEl || !valueInputEl) return;

  const brand = brandEl.value;
  const valueInput = valueInputEl.value;

  if (!valueInput || isNaN(valueInput) || parseFloat(valueInput) <= 0) {
    quoteValue.innerText = '$0.00';
    quoteSubmitBtn.disabled = true;
    quoteSubmitBtn.style.opacity = 0.5;
    return;
  }

  const faceValue = parseFloat(valueInput);
  let payoutRate = 0.85;

  if (brand === 'apple') payoutRate = 0.82;
  else if (brand === 'steam') payoutRate = 0.88;
  else if (brand === 'amazon') payoutRate = 0.90;
  else if (brand === 'playstation') payoutRate = 0.83;
  else if (brand === 'xbox') payoutRate = 0.82;

  const payout = faceValue * payoutRate;
  quoteValue.innerText = `$${payout.toFixed(2)}`;
  quoteSubmitBtn.disabled = false;
  quoteSubmitBtn.style.opacity = 1;
}

// Exchange Redirecting to WhatsApp
function handleSellSubmit(event) {
  event.preventDefault();
  const brand = document.getElementById('sellBrand').value;
  const faceVal = parseFloat(document.getElementById('sellValue').value);
  const code = document.getElementById('sellCode').value;
  const pMethod = document.getElementById('sellPaymentMethod').value;
  const pDetail = document.getElementById('sellPaymentDetail').value;

  const brandCard = GIFT_CARDS.find(c => c.id === brand) || { brand: brand.toUpperCase() };

  let rate = 0.85;
  if (brand === 'apple') rate = 0.82;
  else if (brand === 'steam') rate = 0.88;
  else if (brand === 'amazon') rate = 0.90;
  else if (brand === 'playstation') rate = 0.83;
  else if (brand === 'xbox') rate = 0.82;
  const payout = faceVal * rate;

  openModal(`
    <h2 class="modal-title" style="text-align: center;">Packaging Exchange Request</h2>
    <div class="modal-body" style="text-align: center; padding: 2rem 0;">
      <div class="loading-ring" style="width: 60px; height: 60px; border: 4px solid rgba(243, 85, 218, 0.1); border-top-color: var(--accent-magenta); border-radius: 50%; margin: 0 auto 2rem; animation: spin 1.2s infinite linear;"></div>
      <p style="color: var(--text-muted);">Routing code credentials to verification admin...</p>
    </div>
  `);

  const msgText = `Hello CardXchange Admin!\n\nI want to sell/exchange a gift card for instant cash:\n- Gift Card Brand: ${brandCard.brand}\n- Face Value: $${faceVal}\n- Payout Quote Rate: $${payout.toFixed(2)}\n- Card Code / PIN: ${code}\n- Preferred Payment Payout Method: ${pMethod.toUpperCase()}\n- Payout Wallet/Account Details: ${pDetail}\n\nPlease verify my card credentials and process the payout request. Thank you!`;

  setTimeout(() => {
    const waUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msgText)}`;
    window.open(waUrl, '_blank');

    openModal(`
      <button class="modal-close" onclick="closeModal()">✕</button>
      <div class="success-checkmark" style="background: rgba(243, 85, 218, 0.1); border-color: var(--accent-magenta); color: var(--accent-magenta); box-shadow: var(--shadow-magenta-glow);">✓</div>
      <h2 class="modal-title" style="text-align: center; margin-bottom: 0.5rem;">Redirected successfully!</h2>
      <p style="text-align: center; color: var(--text-muted); margin-bottom: 1.5rem;">We have opened WhatsApp in a new tab.</p>
      
      <div class="modal-body" style="background: rgba(128, 128, 128, 0.05); border: 1px solid var(--glass-border); border-radius: 20px; padding: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem;">
        <div class="summary-row" style="margin-bottom: 0;">
          <span>Gift Card Submitted</span>
          <strong style="color: var(--text-main);">${brandCard.brand} ($${faceVal})</strong>
        </div>
        <div class="summary-row total" style="margin-bottom: 0;">
          <span>Estimated Payout</span>
          <span style="color: var(--accent-magenta); font-size: 1.2rem;">$${payout.toFixed(2)}</span>
        </div>
      </div>
      
      <p style="font-size: 0.8rem; color: var(--text-muted-dark); text-align: center; margin-top: 1rem; line-height: 1.4;">
        Please send the pre-filled message inside the WhatsApp chat. The admin will check the balance and complete the payment within 10-15 minutes.
      </p>
      
      <button class="glass-btn btn-secondary" onclick="closeModal()" style="width: 100%; padding: 1.1rem; justify-content: center; margin-top: 2rem;">
        Close Window
      </button>
    `);

    document.getElementById('sellValue').value = '';
    document.getElementById('sellCode').value = '';
    document.getElementById('sellPaymentDetail').value = '';
    updateSellQuote();
  }, 1500);
}

// --- GLOBAL EVENT LISTENERS & SETUP ---
document.addEventListener('DOMContentLoaded', () => {
  setupDOMElements();
  loadCart();
  initTheme();
  updateCartUI();

  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: 'ease-out-cubic'
    });
  }

  window.addEventListener('scroll', () => {
    const header = document.querySelector('.glass-header');
    if (header) {
      if (window.scrollY > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  });

  if (document.getElementById('cardsGrid')) {
    renderCatalog();
    if (searchInput) searchInput.addEventListener('input', renderCatalog);
    if (filterSelect) filterSelect.addEventListener('change', renderCatalog);

    const sellBrand = document.getElementById('sellBrand');
    const sellValue = document.getElementById('sellValue');
    if (sellBrand) sellBrand.addEventListener('change', updateSellQuote);
    if (sellValue) sellValue.addEventListener('input', updateSellQuote);
    updateSellQuote();
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  const closeBtn = document.getElementById('cartCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', closeCart);

  // Mobile menu and drawer backdrop click handlers
  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', () => {
      closeCart();
      closeMenu();
    });
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', openMenu);
  }

  if (menuCloseBtn) {
    menuCloseBtn.addEventListener('click', closeMenu);
  }

  // Auto-close menu when clicking mobile nav links to navigate
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
});
