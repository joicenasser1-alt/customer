/**
 * CAVIO - Premium Café Website
 * Interactive JavaScript with Cart & Ordering
 */

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const navbar = document.getElementById('navbar');
    const mobileToggle = document.getElementById('mobileToggle');
    const navLinks = document.getElementById('navLinks');
    const navLinksItems = document.querySelectorAll('.nav-links a');

    // Cart Elements
    const cartBtn = document.getElementById('cartBtn');
    const cartCount = document.getElementById('cartCount');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartFooter = document.getElementById('cartFooter');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const browseMenuBtn = document.getElementById('browseMenuBtn');

    // Checkout Elements
    const checkoutModal = document.getElementById('checkoutModal');
    const modalClose = document.getElementById('modalClose');
    const customerForm = document.getElementById('customerForm');
    const paymentOptions = document.querySelectorAll('.payment-option');
    const backToInfo = document.getElementById('backToInfo');
    const doneBtn = document.getElementById('doneBtn');

    // Toast
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    // Cart State
    let cart = JSON.parse(localStorage.getItem('cavioCart')) || [];
    let customerInfo = {};

    // ===================================
    // NAVBAR SCROLL EFFECT
    // ===================================
    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    // ===================================
    // MOBILE MENU TOGGLE
    // ===================================
    mobileToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        mobileToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    navLinksItems.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileToggle.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navbar.contains(e.target)) {
            navLinks.classList.remove('active');
            mobileToggle.classList.remove('active');
        }
    });

    // ===================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ===================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Close cart if open
                closeCart();
            }
        });
    });

    // ===================================
    // CART FUNCTIONS
    // ===================================
    function openCart() {
        cartOverlay.classList.add('active');
        cartSidebar.classList.add('active');
        document.body.style.overflow = 'hidden';
        renderCart();
    }

    function closeCart() {
        cartOverlay.classList.remove('active');
        cartSidebar.classList.remove('active');
        document.body.style.overflow = '';
    }

    function saveCart() {
        localStorage.setItem('cavioCart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'flex' : 'none';
    }

    function addToCart(id, name, price) {
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                id,
                name,
                price: parseFloat(price),
                quantity: 1
            });
        }

        saveCart();
        updateCartCount();
        showToast(`${name} added to cart!`);
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        renderCart();
    }

    function updateQuantity(id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(id);
            } else {
                saveCart();
                renderCart();
            }
        }
    }

    function getCartTotal() {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    function renderCart() {
        if (cart.length === 0) {
            cartItems.innerHTML = '';
            cartEmpty.classList.add('show');
            cartFooter.classList.add('hidden');
        } else {
            cartEmpty.classList.remove('show');
            cartFooter.classList.remove('hidden');

            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image">☕</div>
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <button class="qty-btn" onclick="window.updateQty('${item.id}', -1)">−</button>
                            <span class="cart-item-qty">${item.quantity}</span>
                            <button class="qty-btn" onclick="window.updateQty('${item.id}', 1)">+</button>
                            <button class="cart-item-remove" onclick="window.removeItem('${item.id}')">Remove</button>
                        </div>
                    </div>
                </div>
            `).join('');

            cartTotal.textContent = `$${getCartTotal().toFixed(2)}`;
        }
    }

    // Global functions for cart actions
    window.updateQty = function (id, change) {
        updateQuantity(id, change);
    };

    window.removeItem = function (id) {
        removeFromCart(id);
    };

    // ===================================
    // TOAST NOTIFICATION
    // ===================================
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    // ===================================
    // CHECKOUT FUNCTIONS
    // ===================================
    function openCheckout() {
        closeCart();
        checkoutModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        renderOrderSummary();
    }

    function closeCheckout() {
        checkoutModal.classList.remove('active');
        document.body.style.overflow = '';
        // Reset to step 1
        document.querySelectorAll('.checkout-step').forEach(s => s.classList.remove('active'));
        document.getElementById('step1').classList.add('active');
    }

    function goToStep(step) {
        document.querySelectorAll('.checkout-step').forEach(s => s.classList.remove('active'));
        document.getElementById('step' + step).classList.add('active');
    }

    function getDeliveryFee() {
        const orderType = document.querySelector('input[name="orderType"]:checked')?.value;
        if (orderType !== 'delivery') return 0;

        const location = document.getElementById('deliveryLocation')?.value;
        if (location === 'portsaid') return 30;
        if (location === 'portfouad') return 20;
        return 0;
    }

    function renderOrderSummary() {
        const summaryItems = document.getElementById('orderSummaryItems');
        const subtotal = getCartTotal();
        const deliveryFee = getDeliveryFee();
        const total = subtotal + deliveryFee;

        summaryItems.innerHTML = cart.map(item => `
            <div class="summary-item">
                <span>${item.name} x${item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)} EGP</span>
            </div>
        `).join('');

        document.getElementById('summarySubtotal').textContent = `${subtotal.toFixed(2)} EGP`;
        document.getElementById('deliveryFee').textContent = `${deliveryFee} EGP`;
        document.getElementById('summaryTotal').textContent = `${total.toFixed(2)} EGP`;
    }

    function generateOrderId() {
        return 'ORD-' + Math.random().toString(36).substr(2, 5).toUpperCase();
    }

    function placeOrder(paymentMethod) {
        const orderId = generateOrderId();
        const deliveryFee = getDeliveryFee();
        const subtotal = getCartTotal();
        const total = subtotal + deliveryFee;

        // Create order object
        const order = {
            id: orderId,
            customer: customerInfo,
            items: [...cart],
            subtotal: subtotal,
            deliveryFee: deliveryFee,
            total: total,
            payment: paymentMethod,
            status: 'pending_cashier',
            acknowledged: false,
            timestamp: Date.now(),
            date: new Date().toISOString()
        };

        // Save to localStorage for admin dashboard
        const orders = JSON.parse(localStorage.getItem('cavioOrders')) || [];
        orders.unshift(order);
        localStorage.setItem('cavioOrders', JSON.stringify(orders));

        // Save customer
        const customers = JSON.parse(localStorage.getItem('cavioCustomers')) || [];
        const existingCustomer = customers.find(c => c.phone === customerInfo.phone);
        if (!existingCustomer) {
            customers.push({
                ...customerInfo,
                orders: 1,
                spent: order.total,
                lastOrder: order.date,
                status: 'ordered'
            });
        } else {
            existingCustomer.orders++;
            existingCustomer.spent += order.total;
            existingCustomer.lastOrder = order.date;
        }
        localStorage.setItem('cavioCustomers', JSON.stringify(customers));

        // Save current order ID for tracking
        localStorage.setItem('cavioLastOrderId', orderId);

        // Save to my orders list for completion notifications
        const myOrders = JSON.parse(localStorage.getItem('cavioMyOrders')) || [];
        myOrders.push(orderId);
        localStorage.setItem('cavioMyOrders', JSON.stringify(myOrders));

        // Clear cart
        cart = [];
        saveCart();

        // Show confirmation
        document.getElementById('orderId').textContent = orderId;
        goToStep(3);
    }

    // ===================================
    // EVENT LISTENERS
    // ===================================

    // Cart toggle
    cartBtn.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    browseMenuBtn.addEventListener('click', () => {
        closeCart();
    });

    // Add to cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.menu-card');
            const id = card.dataset.id;
            const name = card.dataset.name;
            const price = card.dataset.price;
            addToCart(id, name, price);
        });
    });

    // Checkout
    checkoutBtn.addEventListener('click', openCheckout);
    modalClose.addEventListener('click', closeCheckout);

    // Order Type Toggle
    const orderTypeRadios = document.querySelectorAll('input[name="orderType"]');
    const deliveryFields = document.getElementById('deliveryFields');

    orderTypeRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'delivery' && radio.checked) {
                deliveryFields.classList.remove('hidden');
                document.getElementById('deliveryLocation').required = true;
                document.getElementById('customerAddress').required = true;
            } else if ((radio.value === 'dinein' || radio.value === 'takeaway') && radio.checked) {
                deliveryFields.classList.add('hidden');
                document.getElementById('deliveryLocation').required = false;
                document.getElementById('customerAddress').required = false;
            }
        });
    });

    // Customer form
    customerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderType = document.querySelector('input[name="orderType"]:checked').value;

        customerInfo = {
            name: document.getElementById('customerName').value,
            phone: document.getElementById('customerPhone').value,
            orderType: orderType,
            deliveryLocation: orderType === 'delivery' ? document.getElementById('deliveryLocation').value : null,
            address: orderType === 'delivery' ? document.getElementById('customerAddress').value : null
        };

        // Validate delivery fields if delivery is selected
        if (orderType === 'delivery') {
            if (!customerInfo.deliveryLocation) {
                showToast('Please select a delivery location');
                return;
            }
            if (!customerInfo.address) {
                showToast('Please enter your delivery address');
                return;
            }
        }

        renderOrderSummary();
        goToStep(2);
    });

    // Payment options
    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            const method = option.dataset.method;
            paymentOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');

            // Place order after brief delay
            setTimeout(() => {
                placeOrder(method);
            }, 500);
        });
    });

    // Back button
    backToInfo.addEventListener('click', () => goToStep(1));

    // Done button
    doneBtn.addEventListener('click', closeCheckout);

    // ===================================
    // SCROLL ANIMATIONS (Intersection Observer)
    // ===================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Add fade-in class to elements and observe them
    const animateElements = document.querySelectorAll(
        '.feature-card, .menu-card, .testimonial-card, .about-content, .about-image, .contact-info, .contact-map'
    );

    animateElements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });

    // ===================================
    // ACTIVE NAV LINK ON SCROLL
    // ===================================
    const sections = document.querySelectorAll('section[id]');

    const updateActiveLink = () => {
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinksItems.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', updateActiveLink);

    // ===================================
    // PARALLAX EFFECT FOR HERO
    // ===================================
    const heroContent = document.querySelector('.hero-content');

    window.addEventListener('scroll', () => {
        if (window.innerWidth > 768) {
            const scrolled = window.pageYOffset;
            if (heroContent && scrolled < window.innerHeight) {
                heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                heroContent.style.opacity = 1 - (scrolled / window.innerHeight) * 0.5;
            }
        }
    });

    // ===================================
    // CARD HOVER TILT EFFECT
    // ===================================
    const cards = document.querySelectorAll('.menu-card, .testimonial-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (window.innerWidth > 768) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 20;
                const rotateY = (centerX - x) / 20;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // ===================================
    // COUNTER ANIMATION FOR STATS
    // ===================================
    const stats = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    const animateStats = () => {
        if (statsAnimated) return;

        const aboutSection = document.querySelector('.about');
        if (!aboutSection) return;

        const rect = aboutSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
            statsAnimated = true;

            stats.forEach(stat => {
                const text = stat.textContent;
                const hasPlus = text.includes('+');
                const hasPercent = text.includes('%');
                const hasK = text.includes('K');

                let target = parseInt(text.replace(/[^0-9]/g, ''));
                let suffix = '';

                if (hasPlus) suffix = '+';
                if (hasPercent) suffix = '%';
                if (hasK) {
                    suffix = 'K+';
                }

                let current = 0;
                const increment = target / 50;
                const duration = 1500;
                const stepTime = duration / 50;

                const counter = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(counter);
                    }
                    stat.textContent = Math.floor(current) + suffix;
                }, stepTime);
            });
        }
    };

    window.addEventListener('scroll', animateStats);
    animateStats(); // Initial check

    // ===================================
    // LOADING ANIMATION
    // ===================================
    window.addEventListener('load', () => {
        document.body.classList.add('loaded');
        updateCartCount();
        renderCart();
        initOrderTracking();
    });

    // ===================================
    // ORDER TRACKING SYSTEM
    // ===================================
    function initOrderTracking() {
        const trackingSection = document.getElementById('orderTracking');
        const trackingForm = document.getElementById('trackingForm');
        const trackingResult = document.getElementById('trackingResult');

        if (!trackingForm) return;

        // Check for last order automatically
        const lastOrderId = localStorage.getItem('cavioLastOrderId');
        if (lastOrderId) {
            document.getElementById('trackOrderId').value = lastOrderId;
        }

        trackingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const orderId = document.getElementById('trackOrderId').value.trim().toUpperCase();
            trackOrder(orderId);
        });
    }

    function trackOrder(orderId) {
        const trackingResult = document.getElementById('trackingResult');
        const orders = JSON.parse(localStorage.getItem('cavioOrders')) || [];
        const order = orders.find(o => o.id === orderId);

        if (!order) {
            trackingResult.innerHTML = `
                <div class="tracking-error">
                    <span class="error-icon">❌</span>
                    <h4>Order Not Found</h4>
                    <p>Please check your order ID and try again.</p>
                </div>
            `;
            trackingResult.classList.add('show');
            return;
        }

        const orderType = order.customer?.orderType || 'dinein';
        const statusSteps = getStatusSteps(order.status, orderType);
        const locationLabel = order.customer?.deliveryLocation === 'portsaid' ? 'Port Said' : 'Port Fouad';

        // Build delivery details section only for delivery orders
        let deliveryDetails = '';
        if (orderType === 'delivery') {
            deliveryDetails = `
                <div class="tracking-detail-item">
                    <span class="detail-label">📍 Delivery to:</span>
                    <span class="detail-value">${locationLabel}</span>
                </div>
                <div class="tracking-detail-item">
                    <span class="detail-label">🏠 Address:</span>
                    <span class="detail-value">${order.customer?.address || 'N/A'}</span>
                </div>
            `;
        } else {
            deliveryDetails = `
                <div class="tracking-detail-item">
                    <span class="detail-label">🍽️ Order Type:</span>
                    <span class="detail-value">Dine In</span>
                </div>
            `;
        }

        trackingResult.innerHTML = `
            <div class="tracking-card">
                <div class="tracking-header">
                    <h4>Order ${order.id}</h4>
                    <span class="tracking-date">${new Date(order.date).toLocaleDateString('en-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })}</span>
                </div>
                
                <div class="tracking-progress">
                    ${statusSteps}
                </div>

                <div class="tracking-details">
                    ${deliveryDetails}
                    <div class="tracking-detail-item">
                        <span class="detail-label">💰 Total:</span>
                        <span class="detail-value">${order.total.toFixed(2)} EGP</span>
                    </div>
                </div>

                <div class="tracking-items">
                    <h5>Order Items:</h5>
                    ${order.items.map(item => `
                        <div class="tracking-item">
                            <span>${item.name} x${item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)} EGP</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        trackingResult.classList.add('show');
    }

    function getStatusSteps(currentStatus, orderType = 'dinein') {
        let statuses;

        if (orderType === 'delivery') {
            // Delivery orders: show all steps including "With Delivery"
            statuses = [
                { key: 'pending_cashier', label: 'Order Received', icon: '📝' },
                { key: 'preparing', label: 'Preparing', icon: '👨‍🍳' },
                { key: 'ready_for_pickup', label: 'Ready', icon: '✨' },
                { key: 'on_the_way', label: 'With Delivery', icon: '🛵' },
                { key: 'delivered', label: 'Delivered', icon: '✅' }
            ];
        } else {
            // Dine-in orders: skip "With Delivery" step
            statuses = [
                { key: 'pending_cashier', label: 'Order Received', icon: '📝' },
                { key: 'preparing', label: 'Preparing', icon: '👨‍🍳' },
                { key: 'ready_for_pickup', label: 'Ready', icon: '✨' },
                { key: 'delivered', label: 'Served', icon: '🍽️' }
            ];
        }

        const currentIndex = statuses.findIndex(s => s.key === currentStatus);

        return `
            <div class="progress-steps">
                ${statuses.map((status, index) => {
            let stepClass = '';
            if (index < currentIndex) stepClass = 'completed';
            else if (index === currentIndex) stepClass = 'active';

            return `
                        <div class="progress-step ${stepClass}">
                            <div class="step-icon">${status.icon}</div>
                            <span class="step-label">${status.label}</span>
                        </div>
                        ${index < statuses.length - 1 ? '<div class="step-line ' + (index < currentIndex ? 'completed' : '') + '"></div>' : ''}
                    `;
        }).join('')}
            </div>
        `;
    }

    // Make trackOrder available globally
    window.trackOrder = trackOrder;

    // ===================================
    // FULL MENU MODAL
    // ===================================
    const fullMenuModal = document.getElementById('fullMenuModal');
    const seeMoreBtn = document.getElementById('seeMoreBtn');
    const closeMenuModal = document.getElementById('closeMenuModal');
    const fullMenuGrid = document.getElementById('fullMenuGrid');
    const categoryBtns = document.querySelectorAll('.category-btn');

    // All products data - 4 products per category
    const allProducts = [
        // Coffee (4 items)
        { id: 101, name: 'Turkish Coffee', price: 45.00, category: 'coffee', badge: 'Popular', desc: 'Rich, bold, and perfectly balanced with notes of dark chocolate and caramel.', image: './image/Hotcoffee/turkish.jpg' },
        { id: 102, name: 'Macchiato', price: 55.00, category: 'coffee', desc: 'Silky steamed milk with espresso and a touch of Madagascar vanilla.', image: './image/Hotcoffee/macchiato.jpg' },
        { id: 103, name: 'Cortado', price: 57.50, category: 'coffee', badge: 'New', desc: 'Espresso layered with vanilla, milk foam, and house-made caramel drizzle.', image: './image/Hotcoffee/cortado.jpg' },
        { id: 104, name: 'Mocha', price: 60.00, category: 'coffee', badge: 'Best Seller', desc: 'Rich espresso with dark chocolate and steamed milk topped with whipped cream.', image: './image/Hotcoffee/turkish.jpg' },

        // Drinks (4 items)
        { id: 201, name: 'Hot Chocolate with Marshmallows', price: 45.00, category: 'drinks', badge: 'Popular', desc: 'Creamy hot chocolate topped with fluffy marshmallows.', image: './image/Drinks/hotchocolate.jpg' },
        { id: 202, name: 'Hot Chocolate', price: 47.50, category: 'drinks', desc: 'Premium Belgian chocolate melted with steamed milk.', image: './image/Drinks/chocolate.jpg' },
        { id: 203, name: 'Latte', price: 50.00, category: 'drinks', desc: 'Smooth espresso with steamed milk and light foam.', image: './image/Drinks/latte.jpg' },
        { id: 204, name: 'Americano', price: 40.00, category: 'drinks', badge: 'Classic', desc: 'Bold espresso with hot water for a smooth finish.', image: './image/Drinks/americano.jpg' },

        // Food (4 items)
        { id: 301, name: 'Chocolate Box', price: 75.00, category: 'food', badge: 'Popular', desc: 'Layered chocolate dessert with crispy cereal topping.', image: './image/Food/chocolate_box.jpg' },
        { id: 302, name: 'Strawberry Cheesecake', price: 85.00, category: 'food', badge: 'Best Seller', desc: 'Creamy cheesecake with fresh strawberry sauce.', image: './image/Food/strawberry_cheesecake.jpg' },
        { id: 303, name: 'Brownies Mix', price: 55.00, category: 'food', desc: 'Assorted chocolate and vanilla brownies with chips.', image: './image/Food/brownies.jpg' },
        { id: 304, name: 'Blueberry Cheesecake', price: 90.00, category: 'food', badge: 'Chef\'s Pick', desc: 'Our signature cheesecake with blueberry drizzle.', image: './image/Food/blueberry_cheesecake.jpg' },

        // Desserts (4 items)
        { id: 401, name: 'Classic Waffle', price: 60.00, category: 'desserts', badge: 'Popular', desc: 'Golden crispy waffle, perfect on its own or with toppings.', image: './image/Desserts/waffle1.jpg' },
        { id: 402, name: 'Belgian Waffle', price: 65.00, category: 'desserts', desc: 'Traditional Belgian waffle with a light, fluffy texture.', image: './image/Desserts/waffle2.jpg' },
        { id: 403, name: 'Chocolate Waffle Sundae', price: 85.00, category: 'desserts', badge: "Chef's Pick", desc: 'Waffle with rich chocolate sauce and vanilla ice cream.', image: './image/Desserts/waffle_chocolate.jpg' },
        { id: 404, name: 'Waffle Special', price: 70.00, category: 'desserts', badge: 'New', desc: 'Our signature waffle with your choice of toppings.', image: './image/Desserts/waffle1.jpg' },
    ];

    function renderFullMenu(category = 'coffee') {
        if (!fullMenuGrid) return;

        // Filter by category and limit to 3 products per category
        const filteredProducts = allProducts.filter(p => p.category === category).slice(0, 3);

        fullMenuGrid.innerHTML = filteredProducts.map(product => {
            // Use image if available, otherwise use gradient
            const bgStyle = product.image
                ? `background-image: url('${product.image}'); background-size: cover; background-position: center;`
                : `background: ${product.gradient};`;

            return `
            <div class="full-menu-card" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                <div class="full-menu-image" style="${bgStyle}">
                    ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                    <span class="product-price-badge">${product.price.toFixed(2)} EGP</span>
                    <button class="add-cart-btn" onclick="addProductToCart(${product.id}, '${product.name}', ${product.price})">
                        <span>🛒</span> Add
                    </button>
                </div>
                <div class="full-menu-card-content">
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-desc">${product.desc}</p>
                </div>
            </div>
        `}).join('');
    }

    // Global function to add product to cart
    window.addProductToCart = function (id, name, price) {
        addToCart(id.toString(), name, price);
    };

    // Open modal
    if (seeMoreBtn) {
        seeMoreBtn.addEventListener('click', () => {
            fullMenuModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            renderFullMenu('coffee');
        });
    }

    // Close modal
    if (closeMenuModal) {
        closeMenuModal.addEventListener('click', () => {
            fullMenuModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Close on overlay click
    if (fullMenuModal) {
        fullMenuModal.addEventListener('click', (e) => {
            if (e.target === fullMenuModal) {
                fullMenuModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Category filter
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderFullMenu(btn.dataset.category);
        });
    });

    // ===================================
    // ORDER COMPLETION NOTIFICATION
    // ===================================
    const completionModal = document.getElementById('completionModal');
    const completedOrderId = document.getElementById('completedOrderId');
    const starRating = document.getElementById('starRating');
    const ratingText = document.getElementById('ratingText');
    const submitRating = document.getElementById('submitRating');
    const completionSound = document.getElementById('completionSound');

    let currentRating = 0;
    let notifiedOrders = JSON.parse(localStorage.getItem('cavioNotifiedOrders')) || [];

    // Rating text labels
    const ratingLabels = {
        1: '😞 ضعيف',
        2: '😐 مقبول',
        3: '🙂 جيد',
        4: '😊 جيد جداً',
        5: '🤩 ممتاز!'
    };

    // Star Rating Interaction
    if (starRating) {
        const stars = starRating.querySelectorAll('.star');

        stars.forEach(star => {
            star.addEventListener('mouseenter', () => {
                const rating = parseInt(star.dataset.rating);
                highlightStars(rating);
                ratingText.textContent = ratingLabels[rating];
            });

            star.addEventListener('mouseleave', () => {
                highlightStars(currentRating);
                ratingText.textContent = currentRating ? ratingLabels[currentRating] : 'اختر تقييمك';
            });

            star.addEventListener('click', () => {
                currentRating = parseInt(star.dataset.rating);
                highlightStars(currentRating);
                ratingText.textContent = ratingLabels[currentRating];
            });
        });
    }

    function highlightStars(rating) {
        const stars = starRating.querySelectorAll('.star');
        stars.forEach(star => {
            const starRating = parseInt(star.dataset.rating);
            if (starRating <= rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    // Submit Rating
    if (submitRating) {
        submitRating.addEventListener('click', () => {
            // Save rating if needed
            if (currentRating > 0) {
                console.log('Rating submitted:', currentRating);
                // Could save to localStorage or send to server
            }
            closeCompletionModal();
        });
    }

    function showCompletionModal(orderId) {
        if (completionModal && completedOrderId) {
            completedOrderId.textContent = orderId;
            completionModal.classList.add('show');
            document.body.style.overflow = 'hidden';

            // Play sound
            if (completionSound) {
                completionSound.currentTime = 0;
                completionSound.play().catch(() => {
                    // Audio play failed (autoplay policy)
                    console.log('Audio autoplay blocked');
                });
            }

            // Reset rating
            currentRating = 0;
            highlightStars(0);
            ratingText.textContent = 'اختر تقييمك';
        }
    }

    function closeCompletionModal() {
        if (completionModal) {
            completionModal.classList.remove('show');
            document.body.style.overflow = '';
        }
    }

    // Monitor order status changes
    function checkOrderStatus() {
        const orders = JSON.parse(localStorage.getItem('cavioOrders')) || [];
        const myOrders = JSON.parse(localStorage.getItem('cavioMyOrders')) || [];

        // Check if any of my orders are now delivered/ready
        myOrders.forEach(myOrderId => {
            const order = orders.find(o => o.id === myOrderId);
            if (order && (order.status === 'delivered' || order.status === 'ready_for_pickup')) {
                // Check if we haven't notified for this order yet
                if (!notifiedOrders.includes(myOrderId)) {
                    notifiedOrders.push(myOrderId);
                    localStorage.setItem('cavioNotifiedOrders', JSON.stringify(notifiedOrders));
                    showCompletionModal(myOrderId);
                }
            }
        });
    }

    // Check every 2 seconds for order updates
    setInterval(checkOrderStatus, 2000);

    // Also listen for storage changes from other tabs
    window.addEventListener('storage', (e) => {
        if (e.key === 'cavioOrders') {
            checkOrderStatus();
        }
    });
});
