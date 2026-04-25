// ===== PRELOADER =====
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        initScrollAnimations();
    }, 1500);
});

document.body.style.overflow = 'hidden';

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const allNavLinks = document.querySelectorAll('.nav-link');

// Scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    updateActiveSection();
});

// Mobile toggle
navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu on link click
allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Active section highlight
function updateActiveSection() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;

    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
            allNavLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + id) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===== COUNTER ANIMATION =====
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    counters.forEach(counter => {
        if (counter.dataset.animated) return;

        const target = parseInt(counter.dataset.count);
        const duration = 2000;
        const step = Math.ceil(target / (duration / 16));
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            counter.textContent = current.toLocaleString();
        }, 16);

        counter.dataset.animated = 'true';
    });
}

// Start counter when hero is visible
const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            setTimeout(animateCounters, 500);
            heroObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObserver.observe(heroStats);

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    const animElements = document.querySelectorAll(
        '.about-feature, .comparison-card, .product-card, .process-step, ' +
        '.testimonial-card, .trust-item, .farm-highlight, .contact-item, ' +
        '.section-header, .about-grid, .farm-grid, .contact-grid'
    );

    animElements.forEach(el => el.classList.add('animate-on-scroll'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 80);
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -30px 0px'
    });

    animElements.forEach(el => observer.observe(el));
}

// ===== CART FUNCTIONALITY =====
let cart = []; // [{name, price, qty}]

const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartToggle = document.getElementById('cartToggle');
const cartClose = document.getElementById('cartClose');
const cartCountEl = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartEmptyEl = document.getElementById('cartEmpty');
const cartFooterEl = document.getElementById('cartFooter');
const cartTotalEl = document.getElementById('cartTotal');

function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
}

cartToggle.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

function updatePrice(productId) {
    const selectBox = document.getElementById(`weight-${productId}`);
    if (!selectBox) return;

    const selectedOption = selectBox.options[selectBox.selectedIndex];
    const price = selectedOption.dataset.price;
    const priceElement = document.getElementById(`price-${productId}`);

    if (priceElement) {
        priceElement.textContent = '₹' + parseInt(price).toLocaleString('en-IN');
    }
}

function addFromSelect(selectId, btn) {
    const selectBox = document.getElementById(selectId);
    if (!selectBox) return;

    const selectedOption = selectBox.options[selectBox.selectedIndex];
    const name = selectedOption.dataset.name;
    const price = parseInt(selectedOption.dataset.price);

    addToCart(name, price, btn);
}

function addToCart(name, price, btn) {
    const existing = cart.find(i => i.name === name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ name, price, qty: 1 });
    }
    renderCart();
    bumpCartBadge();
    showCartNotification(name);
    openCart();

    // Button pulse
    if (btn) {
        btn.style.transform = 'scale(0.92)';
        setTimeout(() => { btn.style.transform = ''; }, 150);
    }
}

function changeQty(name, delta) {
    const item = cart.find(i => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
    renderCart();
}

function renderCart() {
    const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);

    // Update badge
    cartCountEl.textContent = totalItems;
    cartCountEl.style.display = totalItems === 0 ? 'none' : 'flex';

    if (cart.length === 0) {
        cartEmptyEl.style.display = 'flex';
        cartItemsEl.style.display = 'none';
        cartFooterEl.style.display = 'none';
        return;
    }

    cartEmptyEl.style.display = 'none';
    cartItemsEl.style.display = 'flex';
    cartFooterEl.style.display = 'block';
    cartTotalEl.textContent = '₹' + total.toLocaleString('en-IN');

    cartItemsEl.innerHTML = cart.map(item => {
        const icon = item.name.toLowerCase().includes('rice') ? '🌾'
            : item.name.toLowerCase().includes('banana') ? '🍌'
                : item.name.toLowerCase().includes('lemon') ? '🍋'
                    : item.name.toLowerCase().includes('coconut') ? '🥥'
                        : '🥭';
        return `
        <div class="cart-item">
            <div class="cart-item-icon">${icon}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="changeQty('${item.name}', -1)">−</button>
                <span class="qty-value">${item.qty}</span>
                <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
            </div>
        </div>`;
    }).join('');
}

function bumpCartBadge() {
    cartCountEl.classList.remove('bump');
    void cartCountEl.offsetWidth; // reflow
    cartCountEl.classList.add('bump');
    setTimeout(() => cartCountEl.classList.remove('bump'), 400);
}

function showCartNotification(name) {
    const notification = document.getElementById('cartNotification');
    const message = document.getElementById('cartMessage');
    const total = cart.reduce((s, i) => s + i.qty, 0);
    message.textContent = `${name} added to cart! (${total} item${total > 1 ? 's' : ''})`;
    notification.classList.add('show');
    setTimeout(() => notification.classList.remove('show'), 2500);
}

// ===== CONTACT FORM =====
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.innerHTML;

        // Loading state
        submitBtn.innerHTML = '<span>Sending...</span>';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        // Simulate form submission
        setTimeout(() => {
            submitBtn.innerHTML = '<span>✓ Message Sent!</span>';
            submitBtn.style.background = 'linear-gradient(135deg, #2D6A4F, #1B4332)';

            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                submitBtn.style.background = '';
                contactForm.reset();
            }, 2500);
        }, 1500);
    });
}

// ===== NEWSLETTER FORM =====
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input');
        const btn = newsletterForm.querySelector('button');

        btn.textContent = '✓ Subscribed!';
        btn.style.background = 'linear-gradient(135deg, #2D6A4F, #1B4332)';

        setTimeout(() => {
            btn.textContent = 'Subscribe';
            btn.style.background = '';
            input.value = '';
        }, 2500);
    });
}

// ===== SMOOTH SCROLL FOR ALL ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ===== PARALLAX EFFECT ON HERO =====
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero-bg-img');
    if (hero && window.scrollY < window.innerHeight) {
        hero.style.transform = `scale(${1 + window.scrollY * 0.0001}) translateY(${window.scrollY * 0.3}px)`;
    }
});

// ===== IMAGE LAZY LOADING =====
if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '1';
                imgObserver.unobserve(img);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.product-image img, .about-img-main img, .farm-image img').forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.6s ease';

        if (img.complete) {
            img.style.opacity = '1';
        } else {
            imgObserver.observe(img);
            img.addEventListener('load', () => {
                img.style.opacity = '1';
            });
        }
    });
}

// ===== PRODUCT CARD TILT EFFECT =====
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 30;
        const rotateY = (centerX - x) / 30;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

console.log('🥭 Reddy Farms website loaded successfully!');

// ===== AUTH & PAYMENT =====

const API = '/api';
let currentOrderId = null;

// --- API helper ---
async function apiCall(endpoint, method = 'GET', body = null) {
    const token = localStorage.getItem('rf_token');
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };
    if (token) opts.headers['Authorization'] = `Bearer ${token}`;
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(API + endpoint, opts);
    return res.json();
}

// --- Auth state on page load ---
(function initAuth() {
    const token = localStorage.getItem('rf_token');
    const user = JSON.parse(localStorage.getItem('rf_user') || 'null');
    if (token && user) {
        showLoggedIn(user);
    }
})();

function showLoggedIn(user) {
    const loginBtn = document.getElementById('loginNavBtn');
    const userInfo = document.getElementById('userNavInfo');
    if (loginBtn) loginBtn.style.display = 'none';
    if (userInfo) {
        userInfo.style.display = 'inline';
        userInfo.innerHTML = `👤 ${user.name} &nbsp;<a href="#" onclick="userLogout()" style="color:rgba(255,255,255,0.7);font-weight:400;font-size:0.8rem;">Logout</a>`;
    }
}

function userLogout() {
    localStorage.removeItem('rf_token');
    localStorage.removeItem('rf_user');
    const loginBtn = document.getElementById('loginNavBtn');
    const userInfo = document.getElementById('userNavInfo');
    if (loginBtn) loginBtn.style.display = 'inline';
    if (userInfo) userInfo.style.display = 'none';
}

// --- Auth Modal ---
function openAuthModal(tab = 'login') {
    document.getElementById('authModalOverlay').style.display = 'flex';
    switchAuthTab(tab);
}
function closeAuthModal() {
    document.getElementById('authModalOverlay').style.display = 'none';
}
function switchAuthTab(tab) {
    const isLogin = tab === 'login';
    document.getElementById('loginForm').style.display = isLogin ? 'block' : 'none';
    document.getElementById('registerForm').style.display = isLogin ? 'none' : 'block';
    document.getElementById('tabLogin').style.background = isLogin ? '#1B4332' : 'white';
    document.getElementById('tabLogin').style.color = isLogin ? 'white' : '#1B4332';
    document.getElementById('tabRegister').style.background = isLogin ? 'white' : '#1B4332';
    document.getElementById('tabRegister').style.color = isLogin ? '#1B4332' : 'white';
}

// --- Login submit ---
async function submitLogin(e) {
    e.preventDefault();
    const errEl = document.getElementById('loginError');
    errEl.textContent = '';
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPass').value;
    const data = await apiCall('/auth/login', 'POST', { email, password });
    if (!data.success) { errEl.textContent = data.message; return; }
    localStorage.setItem('rf_token', data.token);
    localStorage.setItem('rf_user', JSON.stringify(data.user));
    showLoggedIn(data.user);
    closeAuthModal();
}

// --- Register submit ---
async function submitRegister(e) {
    e.preventDefault();
    const errEl = document.getElementById('regError');
    errEl.textContent = '';
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPass').value;
    const data = await apiCall('/auth/register', 'POST', { name, email, phone, password });
    if (!data.success) { errEl.textContent = data.message; return; }
    localStorage.setItem('rf_token', data.token);
    localStorage.setItem('rf_user', JSON.stringify(data.user));
    showLoggedIn(data.user);
    closeAuthModal();
}

// --- Packaging charges by weight ---
const PACKAGING = { 3: 40, 5: 60, 10: 80 };

// --- Payment Modal ---
function openPaymentModal(orderId, variety, weightKg, productPrice, packagingCharge, tokenAmount) {
    currentOrderId = orderId;
    const grandTotal = productPrice + packagingCharge;
    document.getElementById('paymentModalOverlay').style.display = 'flex';
    document.getElementById('orderSummaryBox').innerHTML =
        `<table style="width:100%;font-size:0.9rem;border-collapse:collapse;">
      <tr><td>🥭 <strong>${variety}</strong> (${weightKg} kg)</td><td style="text-align:right;">₹${productPrice.toLocaleString('en-IN')}</td></tr>
      <tr><td>📦 Packaging (${weightKg} kg box)</td><td style="text-align:right;">₹${packagingCharge}</td></tr>
      <tr style="border-top:1px solid #ddd;"><td><strong>Grand Total</strong></td><td style="text-align:right;"><strong>₹${grandTotal.toLocaleString('en-IN')}</strong></td></tr>
      <tr><td colspan="2" style="padding-top:8px;color:#2D6A4F;font-weight:700;">✅ Token to pay now (50%): ₹${tokenAmount.toLocaleString('en-IN')}</td></tr>
      <tr><td colspan="2" style="font-size:0.8rem;color:#888;">Balance ₹${(grandTotal - tokenAmount).toLocaleString('en-IN')} due at delivery</td></tr>
    </table>`;
    // Clear fields
    document.getElementById('upiRefInput').value = '';
    document.getElementById('addrHouseStreet').value = '';
    document.getElementById('addrArea').value = '';
    document.getElementById('addrCity').value = '';
    document.getElementById('addrPincode').value = '';
    document.getElementById('addrPhone').value = '';
    document.getElementById('orderNotes').value = '';
    document.getElementById('paymentError').textContent = '';
    generateUpiLink(orderId, tokenAmount);
}
function closePaymentModal() {
    document.getElementById('paymentModalOverlay').style.display = 'none';
}

async function generateUpiLink(orderId, amount) {
    const data = await apiCall('/payment/upi-link', 'POST', { order_id: orderId, amount });
    if (data.upi_link) {
        document.getElementById('upiIdDisplay').textContent = data.upi_id;
        document.getElementById('upiDeepLink').href = data.upi_link;
        document.getElementById('upiDeepLink').textContent = `Open UPI App — Pay ₹${amount.toLocaleString('en-IN')} →`;
        document.getElementById('upiAmountLabel').textContent = `📱 Pay ₹${amount.toLocaleString('en-IN')} via UPI`;
    }
}

async function confirmPayment() {
    const errEl = document.getElementById('paymentError');
    errEl.textContent = '';

    const houseStreet = document.getElementById('addrHouseStreet').value.trim();
    const area        = document.getElementById('addrArea').value.trim();
    const city        = document.getElementById('addrCity').value.trim();
    const pincode     = document.getElementById('addrPincode').value.trim();
    const phone       = document.getElementById('addrPhone').value.trim();
    const notes       = document.getElementById('orderNotes').value.trim();
    const upiRef      = document.getElementById('upiRefInput').value.trim();

    if (!houseStreet) { errEl.textContent = '📍 Please enter your House/Street'; return; }
    if (!area)        { errEl.textContent = '📍 Please enter your Area/Locality'; return; }
    if (!city)        { errEl.textContent = '📍 Please enter your City'; return; }
    if (!pincode || pincode.length < 6) { errEl.textContent = '📍 Please enter a valid 6-digit Pincode'; return; }
    if (!phone || phone.length < 10)    { errEl.textContent = '📞 Please enter a valid 10-digit Phone Number'; return; }

    // If no order placed yet, place it now
    if (!currentOrderId) {
        const p = window._pendingOrder;
        if (!p) { errEl.textContent = 'Something went wrong. Please try again.'; return; }

        const fullAddress = `${houseStreet}, ${area}, ${city} - ${pincode}`;
        const orderData = await apiCall('/orders', 'POST', {
            variety: p.name, weight_kg: p.weight, price_per_kg: p.pricePerKg,
            total_price: p.grandTotal, packaging_charge: p.packaging,
            token_amount: p.tokenAmount, delivery_address: fullAddress, notes
        });
        if (!orderData.success) { errEl.textContent = orderData.message || 'Could not place order.'; return; }
        currentOrderId = orderData.order_id;
        addToCart(p.name, p.grandTotal, p.btn);

        // Save structured address with phone
        await apiCall('/address', 'POST', {
            order_id: currentOrderId,
            house_street: houseStreet, area, city, pincode, phone
        });

        // Generate UPI link
        const upiData = await apiCall('/payment/upi-link', 'POST', { order_id: currentOrderId, amount: p.tokenAmount });
        if (upiData.upi_link) {
            document.getElementById('upiIdDisplay').textContent = upiData.upi_id;
            document.getElementById('upiDeepLink').href = upiData.upi_link;
            document.getElementById('upiDeepLink').textContent = `Open UPI App — Pay ₹${p.tokenAmount.toLocaleString('en-IN')} →`;
        }
    }

    if (!upiRef) { errEl.textContent = '📱 Please enter your UPI transaction ID after paying'; return; }

    const data = await apiCall('/payment/confirm', 'POST', { order_id: currentOrderId, upi_ref: upiRef });
    if (!data.success) { errEl.textContent = data.message; return; }
    closePaymentModal();
    showCartNotification('Reservation confirmed! 🎉 We\'ll contact you on WhatsApp.');
}
// --- Override addFromSelect to first place order, then show payment ---
const _origAddFromSelect = addFromSelect;
window.addFromSelect = async function (selectId, btn) {
    const token = localStorage.getItem('rf_token');
    if (!token) {
        openAuthModal('login');
        return;
    }
    const selectBox = document.getElementById(selectId);
    if (!selectBox) return;
    const opt = selectBox.options[selectBox.selectedIndex];
    const name = opt.dataset.name;
    const productPrice = parseInt(opt.dataset.price);
    const weight = parseInt(opt.value);
    const pricePerKg = Math.round(productPrice / weight);
    const packaging = PACKAGING[weight] || 60;
    const grandTotal = productPrice + packaging;
    const tokenAmount = Math.ceil(grandTotal / 2);

    // Show payment modal first to collect address
    // Temporarily store pending order data
    window._pendingOrder = { selectId, btn, name, productPrice, weight, pricePerKg, packaging, grandTotal, tokenAmount };

    // Open modal with summary (orderId will be set after address is filled)
    currentOrderId = null;
    const p = window._pendingOrder;
    document.getElementById('paymentModalOverlay').style.display = 'flex';
    document.getElementById('orderSummaryBox').innerHTML =
        `<table style="width:100%;font-size:0.9rem;border-collapse:collapse;">
      <tr><td>🥭 <strong>${p.name}</strong> (${p.weight} kg)</td><td style="text-align:right;">₹${p.productPrice.toLocaleString('en-IN')}</td></tr>
      <tr><td>📦 Packaging (${p.weight} kg box)</td><td style="text-align:right;">₹${p.packaging}</td></tr>
      <tr style="border-top:1px solid #ddd;"><td><strong>Grand Total</strong></td><td style="text-align:right;"><strong>₹${p.grandTotal.toLocaleString('en-IN')}</strong></td></tr>
      <tr><td colspan="2" style="padding-top:8px;color:#2D6A4F;font-weight:700;">✅ Token to pay now (50%): ₹${p.tokenAmount.toLocaleString('en-IN')}</td></tr>
      <tr><td colspan="2" style="font-size:0.8rem;color:#888;">Balance ₹${(p.grandTotal - p.tokenAmount).toLocaleString('en-IN')} due at delivery</td></tr>
    </table>`;
    document.getElementById('upiRefInput').value = '';
    document.getElementById('deliveryAddress').value = '';
    document.getElementById('orderNotes').value = '';
    document.getElementById('paymentError').textContent = '';
    document.getElementById('upiIdDisplay').textContent = '';
    document.getElementById('upiDeepLink').href = '#';
    document.getElementById('upiDeepLink').textContent = 'Confirm address first ↓';
    document.getElementById('upiAmountLabel').textContent = `📱 Pay ₹${p.tokenAmount.toLocaleString('en-IN')} via UPI`;
};

// Called when user clicks "I Have Paid"
async function confirmPayment() {
    const errEl = document.getElementById('paymentError');
    errEl.textContent = '';

    const address = document.getElementById('deliveryAddress').value.trim();
    const notes = document.getElementById('orderNotes').value.trim();
    const upiRef = document.getElementById('upiRefInput').value.trim();

    if (!address) { errEl.textContent = '📍 Please enter your delivery address'; return; }

    // If no order placed yet, place it now with address
    if (!currentOrderId) {
        const p = window._pendingOrder;
        if (!p) { errEl.textContent = 'Something went wrong. Please try again.'; return; }

        const orderData = await apiCall('/orders', 'POST', {
            variety: p.name,
            weight_kg: p.weight,
            price_per_kg: p.pricePerKg,
            total_price: p.grandTotal,
            packaging_charge: p.packaging,
            token_amount: p.tokenAmount,
            delivery_address: address,
            notes: notes
        });

        if (!orderData.success) { errEl.textContent = orderData.message || 'Could not place order.'; return; }
        currentOrderId = orderData.order_id;
        addToCart(p.name, p.grandTotal, p.btn);

        // Now generate UPI link
        const upiData = await apiCall('/payment/upi-link', 'POST', { order_id: currentOrderId, amount: p.tokenAmount });
        if (upiData.upi_link) {
            document.getElementById('upiIdDisplay').textContent = upiData.upi_id;
            document.getElementById('upiDeepLink').href = upiData.upi_link;
            document.getElementById('upiDeepLink').textContent = `Open UPI App — Pay ₹${p.tokenAmount.toLocaleString('en-IN')} →`;
        }
    }

    if (!upiRef) { errEl.textContent = '📱 Please enter your UPI transaction ID after paying'; return; }

    const data = await apiCall('/payment/confirm', 'POST', { order_id: currentOrderId, upi_ref: upiRef });
    if (!data.success) { errEl.textContent = data.message; return; }
    closePaymentModal();
    showCartNotification('Reservation confirmed! 🎉 We\'ll contact you on WhatsApp.');
}
