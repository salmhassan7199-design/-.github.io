// Initial sample data if no products are in localStorage
const defaultProducts = [
    {
        id: '1',
        name: 'مخور الزمرد الملكي',
        price: '1,200',
        desc: 'مخور ملكي مصمم بعناية من أفضل أنواع الحرير، يتميز بتطريز دقيق باللون الذهبي ليناسب المناسبات الراقية.',
        image: 'assets/alfakhama_photography_1776722244142.png',
        sizes: ['S', 'M', 'L', 'XL']
    },
    {
        id: '2',
        name: 'مخور الياقوت الأزرق',
        price: '1,500',
        desc: 'تصميم يدمج بين الأصالة والتفاصيل العصرية، قماش خفيف ومريح بألوان مستوحاة من أعماق البحار.',
        image: 'assets/makhawer_petrol_blue_1776724005129.png',
        sizes: ['S', 'M', 'L', 'XL']
    },
    {
        id: '3',
        name: 'مخور الرمال الذهبية',
        price: '1,350',
        desc: 'لون رملي دافئ يناسب جميع ألوان البشرة، يأتي مع تطريز كثيف على الصدر والأكمام لطلة مبهرة.',
        image: 'assets/makhawer_sand_beige_1776724020622.png',
        sizes: ['S', 'M', 'L', 'XL']
    }
];

// Initialize localStorage if empty
if (!localStorage.getItem('alfakhama_products')) {
    localStorage.setItem('alfakhama_products', JSON.stringify(defaultProducts));
}

let cart = JSON.parse(localStorage.getItem('alfakhama_cart')) || [];
let currentQuickViewProduct = null;

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// Scroll Reveal effect
const revealOnScroll = () => {
    const revealElements = document.querySelectorAll('.reveal');
    const windowHeight = window.innerHeight;
    const elementVisible = 100;

    revealElements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('active');
        }
    });
};

window.addEventListener('scroll', revealOnScroll);

// Toast Notification
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> ${message}`;

    container.appendChild(toast);

    // Trigger reflow
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// Load Products dynamically
function loadProducts(searchTerm = '') {
    let products = JSON.parse(localStorage.getItem('alfakhama_products')) || [];

    if (searchTerm) {
        products = products.filter(p => p.name.includes(searchTerm));
    }

    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';

    if (products.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">لا توجد منتجات مطابقة للبحث.</p>';
        return;
    }

    products.forEach(product => {
        const sizesHtml = product.sizes.map(size => `<button class="size-btn" onclick="selectSize(this)">${size}</button>`).join('');

        // Escape quotes in JSON for the onclick handler
        const productJson = JSON.stringify(product).replace(/"/g, '&quot;');

        const card = document.createElement('div');
        card.className = 'product-card reveal active';
        card.innerHTML = `
            <div class="product-image" style="background-image: url('${product.image}');" onclick="openQuickView(${productJson})"></div>
            <div class="product-info">
                <h4 class="product-name">${product.name}</h4>
                <span class="product-price">${product.price} درهم</span>
                
                <div class="product-options">
                    <span class="options-label">المقاس:</span>
                    <div class="size-selector">
                        ${sizesHtml}
                    </div>
                </div>
                
                <button class="btn btn-primary btn-full" onclick="addToCartFromCard('${product.id}', '${product.name}', '${product.price}', '${product.image}', this)">أضف إلى السلة</button>
            </div>
        `;
        grid.appendChild(card);
    });

    revealOnScroll();
}

function filterProducts() {
    const searchTerm = document.getElementById('search-input').value.trim();
    loadProducts(searchTerm);
}

function selectSize(btn) {
    const parent = btn.parentElement;
    parent.querySelectorAll('.size-btn').forEach(s => s.classList.remove('selected'));
    btn.classList.add('selected');
}

// Quick View Modal
function openQuickView(product) {
    currentQuickViewProduct = product;

    document.getElementById('qv-image').style.backgroundImage = `url('${product.image}')`;
    document.getElementById('qv-title').innerText = product.name;
    document.getElementById('qv-price').innerText = `${product.price} درهم`;
    document.getElementById('qv-desc').innerText = product.desc || 'تفاصيل المنتج غير متوفرة.';

    const sizesHtml = product.sizes.map(size => `<button class="size-btn" onclick="selectSize(this)">${size}</button>`).join('');
    document.getElementById('qv-sizes').innerHTML = sizesHtml;

    // Setup add button
    const addBtn = document.getElementById('qv-add-btn');
    addBtn.onclick = () => addToCartFromQuickView(product);

    document.getElementById('quickview-modal').classList.add('open');
    document.getElementById('quickview-overlay').classList.add('active');
}

function closeQuickView() {
    document.getElementById('quickview-modal').classList.remove('open');
    document.getElementById('quickview-overlay').classList.remove('active');
    currentQuickViewProduct = null;
}

// Cart Functionality
function toggleCart() {
    const modal = document.getElementById('cart-modal');
    const overlay = document.getElementById('quickview-overlay'); // Reuse overlay
    modal.classList.toggle('open');
    if (modal.classList.contains('open')) {
        overlay.classList.add('active');
        overlay.onclick = toggleCart;
    } else {
        overlay.classList.remove('active');
        overlay.onclick = closeQuickView;
    }
    updateCartUI();
}

function addToCartFromCard(id, name, price, image, btn) {
    const card = btn.closest('.product-card');
    const sizeSelected = card.querySelector('.size-btn.selected');

    if (!sizeSelected) {
        showToast('الرجاء اختيار المقاس قبل الإضافة للسلة.');
        return;
    }
    const size = sizeSelected.innerText;
    processAddToCart(id, name, price, image, size);
}

function addToCartFromQuickView(product) {
    const sizeSelected = document.getElementById('qv-sizes').querySelector('.size-btn.selected');
    if (!sizeSelected) {
        showToast('الرجاء اختيار المقاس قبل الإضافة للسلة.');
        return;
    }
    const size = sizeSelected.innerText;
    processAddToCart(product.id, product.name, product.price, product.image, size);
    closeQuickView();
}

function processAddToCart(id, name, price, image, size) {
    const existingItem = cart.find(item => item.id === id && item.size === size);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, image, size, quantity: 1 });
    }

    saveCart();

    // Animate cart icon
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.3) translateY(-2px)';
    setTimeout(() => {
        cartIcon.style.transform = '';
    }, 300);

    document.getElementById('cart-count').innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    showToast(`تمت إضافة "${name}" للسلة!`);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('alfakhama_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');

    cartItems.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach((item, index) => {
        const numericPrice = parseFloat(item.price.replace(/,/g, ''));
        total += numericPrice * item.quantity;
        count += item.quantity;

        cartItems.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-img" style="background-image: url('${item.image}')"></div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-size">المقاس: ${item.size} | العدد: ${item.quantity}</div>
                    <div class="cart-item-price">${item.price} درهم</div>
                    <span class="remove-item" onclick="removeFromCart(${index})">حذف</span>
                </div>
            </div>
        `;
    });

    cartCount.innerText = count;
    cartTotalPrice.innerText = total.toLocaleString() + ' درهم';
}

function checkout() {
    if (cart.length === 0) {
        showToast('السلة فارغة!');
        return;
    }

    const whatsappNum = localStorage.getItem('alfakhama_whatsapp');
    if (whatsappNum) {
        let message = 'مرحباً، أود طلب المشتريات التالية:%0a%0a';
        let total = 0;
        cart.forEach((item, index) => {
            message += `${index + 1}. ${item.name} - مقاس: ${item.size} - كمية: ${item.quantity}%0a`;
            const numericPrice = parseFloat(item.price.replace(/,/g, ''));
            total += numericPrice * item.quantity;
        });
        message += `%0aالإجمالي: ${total.toLocaleString()} درهم`;

        window.open(`https://wa.me/${whatsappNum}?text=${message}`, '_blank');

        cart = [];
        saveCart();
        toggleCart();
    } else {
        showToast('تم إرسال طلبك بنجاح! شكراً لاختيارك الفخامة.');
        cart = [];
        saveCart();
        toggleCart();
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartUI();

    // Load custom hero image if set
    const savedHeroImage = localStorage.getItem('alfakhama_hero_image');
    if (savedHeroImage) {
        const heroBg = document.querySelector('.hero-bg');
        if (heroBg) {
            heroBg.style.backgroundImage = `url('${savedHeroImage}')`;
        }
    }

    // Load dynamic texts
    const savedTitle = localStorage.getItem('alfakhama_hero_title');
    const savedSubtitle = localStorage.getItem('alfakhama_hero_subtitle');
    if (savedTitle) {
        const titleEl = document.querySelector('.hero-title');
        if (titleEl) titleEl.innerText = savedTitle;
    }
    if (savedSubtitle) {
        const subtitleEl = document.querySelector('.hero-subtitle');
        if (subtitleEl) subtitleEl.innerText = savedSubtitle;
    }

    // Load contact info
    const whatsappNum = localStorage.getItem('alfakhama_whatsapp');
    const phoneNum = localStorage.getItem('alfakhama_phone');

    if (whatsappNum) {
        const waBtn = document.getElementById('floating-whatsapp');
        if (waBtn) {
            waBtn.style.display = 'flex';
            waBtn.href = `https://wa.me/${whatsappNum}`;
        }
    }

    if (phoneNum) {
        const contactLink = document.getElementById('footer-contact');
        if (contactLink) {
            contactLink.href = `tel:${phoneNum}`;
        }
    }

    // Load About section
    const savedAboutTitle = localStorage.getItem('alfakhama_about_title');
    const savedAboutText = localStorage.getItem('alfakhama_about_text');
    const savedAboutImage = localStorage.getItem('alfakhama_about_image');

    if (savedAboutTitle) {
        const aTitle = document.getElementById('about-title');
        if (aTitle) aTitle.innerText = savedAboutTitle;
    }
    if (savedAboutText) {
        const aText = document.getElementById('about-text');
        if (aText) aText.innerText = savedAboutText;
    }
    if (savedAboutImage) {
        const aImage = document.getElementById('about-image');
        if (aImage) aImage.src = savedAboutImage;
    }
});
