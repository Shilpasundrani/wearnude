document.addEventListener('DOMContentLoaded', () => {
    // State
    let cart = JSON.parse(localStorage.getItem('wearnude_cart')) || [];

    // DOM Elements
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCount = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const featuredProductsContainer = document.getElementById('featured-products');
    const productGridContainer = document.getElementById('product-grid'); // For PLP
    const productDetailContainer = document.getElementById('product-detail'); // For PDP
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');

    // --- Mobile Menu ---
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        });
    }

    // --- Cart Functions ---

    function updateCartUI() {
        // Update count
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) cartCount.textContent = totalCount;

        // Update items in drawer
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';
            let total = 0;

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<p class="text-center" style="margin-top: 2rem; color: var(--color-text-muted);">Your bag is empty.</p>';
            } else {
                cart.forEach(item => {
                    total += item.price * item.quantity;
                    const itemEl = document.createElement('div');
                    itemEl.className = 'cart-item';
                    itemEl.innerHTML = `
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-item-details">
                            <h4 class="cart-item-title">${item.name}</h4>
                            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                            <div class="flex justify-between items-center" style="margin-top: 8px;">
                                <div class="flex items-center gap-sm" style="border: 1px solid var(--color-border); padding: 2px 8px;">
                                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                                    <span style="font-size: 12px;">${item.quantity}</span>
                                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                                </div>
                                <button onclick="removeFromCart(${item.id})" style="font-size: 12px; text-decoration: underline;">Remove</button>
                            </div>
                        </div>
                    `;
                    cartItemsContainer.appendChild(itemEl);
                });
            }

            if (cartTotalElement) cartTotalElement.textContent = `$${total.toFixed(2)}`;
        }

        // Save to local storage
        localStorage.setItem('wearnude_cart', JSON.stringify(cart));
    }

    function openCart() {
        document.body.classList.add('cart-open');
    }

    function closeCart() {
        document.body.classList.remove('cart-open');
    }

    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        updateCartUI();
        openCart();
    }

    // Expose functions to global scope for inline onclick handlers
    window.updateQuantity = (id, change) => {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                updateCartUI();
            }
        }
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    };

    window.addToCartById = (id) => {
        const product = window.products.find(p => p.id === id);
        if (product) addToCart(product);
    };

    // Event Listeners
    if (cartBtn) cartBtn.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // --- Page Specific Logic ---

    // Home Page: Render Featured Products
    if (featuredProductsContainer && window.products) {
        const featured = window.products.slice(0, 4); // Show first 4
        featured.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card reveal-text';
            card.innerHTML = `
                <a href="product.html?id=${product.id}" style="display: block; position: relative; overflow: hidden;" class="scale-hover">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 450px; object-fit: cover;">
                </a>
                <div style="padding-top: 16px; text-align: center;">
                    <h3 class="h3" style="font-size: 14px; margin-bottom: 6px; font-weight: 500; letter-spacing: 0.05em;">
                        <a href="product.html?id=${product.id}">${product.name}</a>
                    </h3>
                    <p style="color: var(--color-text-light); font-size: 14px;">$${product.price.toFixed(2)}</p>
                </div>
            `;
            featuredProductsContainer.appendChild(card);
        });
    }

    // Product Listing Page
    if (productGridContainer && window.products) {
        window.products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card reveal-text';
            card.innerHTML = `
                <a href="product.html?id=${product.id}" style="display: block; position: relative; overflow: hidden;" class="scale-hover">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 500px; object-fit: cover;">
                    <div style="position: absolute; bottom: 0; left: 0; width: 100%; padding: 16px; background: linear-gradient(to top, rgba(0,0,0,0.1), transparent); opacity: 0; transition: opacity 0.3s;">
                        <button class="btn btn-primary" style="width: 100%; padding: 12px;">Quick Add</button>
                    </div>
                </a>
                <div style="padding-top: 20px;">
                    <h3 class="h3" style="font-size: 15px; margin-bottom: 6px; font-weight: 500; letter-spacing: 0.02em;">
                        <a href="product.html?id=${product.id}">${product.name}</a>
                    </h3>
                    <p style="color: var(--color-text-light); font-size: 14px;">$${product.price.toFixed(2)}</p>
                </div>
            `;
            productGridContainer.appendChild(card);
        });
    }

    // Product Detail Page
    if (productDetailContainer && window.products) {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = parseInt(urlParams.get('id'));
        const product = window.products.find(p => p.id === productId);

        if (product) {
            productDetailContainer.innerHTML = `
                <div class="grid gap-xl" style="grid-template-columns: 1.2fr 0.8fr; align-items: start;">
                    <div class="grid gap-sm">
                        <img src="${product.image}" alt="${product.name}" style="width: 100%; height: auto; object-fit: cover;">
                        <div class="grid gap-sm" style="grid-template-columns: 1fr 1fr;">
                             <img src="${product.image}" alt="Detail 1" style="width: 100%; height: auto; object-fit: cover;">
                             <img src="${product.image}" alt="Detail 2" style="width: 100%; height: auto; object-fit: cover;">
                        </div>
                    </div>
                    <div style="position: sticky; top: 120px; padding-left: var(--spacing-md);">
                        <span style="text-transform: uppercase; font-size: 11px; letter-spacing: 0.2em; color: var(--color-text-light); display: block; margin-bottom: var(--spacing-sm);">${product.category}</span>
                        <h1 class="h2" style="margin-bottom: var(--spacing-sm); font-weight: 400;">${product.name}</h1>
                        <p class="h3" style="margin-bottom: var(--spacing-md); font-size: 1.2rem;">$${product.price.toFixed(2)}</p>
                        
                        <p style="margin-bottom: var(--spacing-lg); line-height: 1.7; color: var(--color-text-main); opacity: 0.9;">${product.description}</p>
                        
                        <div style="margin-bottom: var(--spacing-lg);">
                            <span style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px; display: block;">Color: Nude</span>
                            <div class="flex gap-sm">
                                <div style="width: 30px; height: 30px; border-radius: 50%; background-color: #F3E5DC; border: 1px solid var(--color-border); cursor: pointer;"></div>
                                <div style="width: 30px; height: 30px; border-radius: 50%; background-color: #D8C3B5; border: 1px solid var(--color-primary); cursor: pointer;"></div>
                                <div style="width: 30px; height: 30px; border-radius: 50%; background-color: #8D7B6F; border: 1px solid var(--color-border); cursor: pointer;"></div>
                            </div>
                        </div>

                        <button onclick="addToCartById(${product.id})" class="btn btn-primary" style="width: 100%; margin-bottom: var(--spacing-md);">Add to Cart</button>
                        
                        <div style="border-top: 1px solid var(--color-border);">
                            <div style="padding: 16px 0; border-bottom: 1px solid var(--color-border); cursor: pointer;" onclick="this.nextElementSibling.hidden = !this.nextElementSibling.hidden">
                                <div class="flex justify-between items-center">
                                    <span style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em;">Description</span>
                                    <i class="fa-solid fa-plus" style="font-size: 10px;"></i>
                                </div>
                                <div hidden style="padding-top: 12px; font-size: 14px; color: var(--color-text-light);">
                                    Designed for seamless comfort. Made with medical-grade silicone and premium fabrics.
                                </div>
                            </div>
                            <div style="padding: 16px 0; border-bottom: 1px solid var(--color-border); cursor: pointer;" onclick="this.nextElementSibling.hidden = !this.nextElementSibling.hidden">
                                <div class="flex justify-between items-center">
                                    <span style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em;">Shipping & Returns</span>
                                    <i class="fa-solid fa-plus" style="font-size: 10px;"></i>
                                </div>
                                <div hidden style="padding-top: 12px; font-size: 14px; color: var(--color-text-light);">
                                    Free shipping on orders over $50. 30-day returns on unworn items.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            productDetailContainer.innerHTML = '<p class="text-center">Product not found.</p>';
        }
    }

    // Scroll Animation Observer
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-text').forEach(el => observer.observe(el));

    // Parallax Effect
    window.addEventListener('scroll', () => {
        const parallaxBg = document.querySelector('.parallax-bg');
        if (parallaxBg) {
            const scrolled = window.pageYOffset;
            parallaxBg.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });

    // Initial Cart Load
    updateCartUI();
});
