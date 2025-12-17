// Mobile Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!hamburger.contains(event.target) && !navMenu.contains(event.target)) {
                navMenu.classList.remove('active');
            }
        });
    }

    // Check URL parameters for tire filtering
    const urlParams = new URLSearchParams(window.location.search);
    const carParam = urlParams.get('car');
    if (carParam && document.getElementById('carSelect')) {
        document.getElementById('carSelect').value = carParam;
        filterTiresByCar();
    }
});

// Search Tires Function
function searchTires() {
    const searchTerm = document.getElementById('carSearch').value.toLowerCase();
    if (searchTerm) {
        window.location.href = `tires.html?car=${encodeURIComponent(searchTerm)}`;
    } else {
        window.location.href = 'tires.html';
    }
}

// Filter Cars
function filterCars() {
    const searchTerm = document.getElementById('carFilter').value.toLowerCase();
    const brandFilter = document.getElementById('brandFilter').value;
    const carCards = document.querySelectorAll('.car-card');

    carCards.forEach(card => {
        const carName = card.getAttribute('data-name').toLowerCase();
        const carBrand = card.getAttribute('data-brand');
        
        const matchesSearch = carName.includes(searchTerm);
        const matchesBrand = !brandFilter || carBrand === brandFilter;

        if (matchesSearch && matchesBrand) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Filter Tires by Car
function filterTiresByCar() {
    const carSelect = document.getElementById('carSelect');
    if (!carSelect) return;

    const selectedCar = carSelect.value;
    const tireCards = document.querySelectorAll('.tire-card');

    if (!selectedCar) {
        tireCards.forEach(card => {
            card.style.display = 'block';
        });
        return;
    }

    tireCards.forEach(card => {
        const carData = card.getAttribute('data-car');
        if (carData === selectedCar) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Filter Tires
function filterTires() {
    const searchTerm = document.getElementById('tireFilter').value.toLowerCase();
    const brandFilter = document.getElementById('brandFilter').value;
    const tireCards = document.querySelectorAll('.tire-card');

    tireCards.forEach(card => {
        const tireSize = card.getAttribute('data-size').toLowerCase();
        const tireBrand = card.getAttribute('data-brand');
        
        const matchesSearch = tireSize.includes(searchTerm);
        const matchesBrand = !brandFilter || tireBrand === brandFilter;

        if (matchesSearch && matchesBrand) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Add to Cart Function
function addToCart(tireName, price) {
    // Check if user is logged in
    const user = localStorage.getItem('user');
    if (!user) {
        alert('Iltimos, avval ro\'yxatdan o\'ting yoki kiring!');
        window.location.href = 'login.html';
        return;
    }

    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item already exists in cart
    const existingItem = cart.find(item => item.name === tireName);
    
    if (existingItem) {
        // Increase quantity if item exists
        existingItem.quantity += 1;
    } else {
        // Add new item
        cart.push({
            id: Date.now(), // Unique ID
            name: tireName,
            price: price,
            quantity: 1
        });
    }
    
    // Save to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Show notification
    alert(`${tireName} savatga qo'shildi!`);
    
    // Update cart count
    updateCartCount();
}

// Update Cart Count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Update cart badge in navbar
    const cartBadges = document.querySelectorAll('#cartCountBadge, .cart-badge');
    cartBadges.forEach(badge => {
        if (badge) {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
    });
}

// Remove from Cart
function removeFromCart(itemId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== itemId);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart();
    updateCartCount();
}

// Update Quantity
function updateQuantity(itemId, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const item = cart.find(item => item.id === itemId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
            return;
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCart();
        updateCartCount();
    }
}

// Load Cart
function loadCart() {
    // Check if user is logged in
    const user = localStorage.getItem('user');
    if (!user) {
        alert('Iltimos, avval ro\'yxatdan o\'ting yoki kiring!');
        window.location.href = 'login.html';
        return;
    }
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartContent = document.getElementById('cartContent');
    const emptyCart = document.getElementById('emptyCart');
    
    if (!cartContent) return;
    
    if (cart.length === 0) {
        cartContent.innerHTML = '';
        if (emptyCart) emptyCart.style.display = 'block';
        return;
    }
    
    if (emptyCart) emptyCart.style.display = 'none';
    
    let total = 0;
    let cartHTML = '<div class="cart-items">';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        cartHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p class="cart-item-price">${formatPrice(item.price)} so'm</p>
                </div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button onclick="updateQuantity(${item.id}, -1)" class="qty-btn">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)" class="qty-btn">+</button>
                    </div>
                    <p class="cart-item-total">${formatPrice(itemTotal)} so'm</p>
                    <button onclick="removeFromCart(${item.id})" class="btn-remove">O'chirish</button>
                </div>
            </div>
        `;
    });
    
    cartHTML += '</div>';
    cartHTML += `
        <div class="cart-summary">
            <div class="cart-total">
                <h2>Jami: ${formatPrice(total)} so'm</h2>
            </div>
            <div class="cart-actions">
                <a href="tires.html" class="btn-secondary">Davom Etish</a>
                <a href="checkout.html" class="btn-primary">Sotib Olish</a>
            </div>
        </div>
    `;
    
    cartContent.innerHTML = cartHTML;
}

// Load Checkout
function loadCheckout() {
    // Check if user is logged in
    const user = localStorage.getItem('user');
    if (!user) {
        alert('Iltimos, avval ro\'yxatdan o\'ting yoki kiring!');
        window.location.href = 'login.html';
        return;
    }
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const checkoutItems = document.getElementById('checkoutItems');
    const totalAmount = document.getElementById('totalAmount');
    
    if (cart.length === 0) {
        alert('Savat bo\'sh! Iltimos, avval mahsulot qo\'shing.');
        window.location.href = 'tires.html';
        return;
    }
    
    // Pre-fill form with user data
    const userData = JSON.parse(user);
    const fullNameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phone');
    
    if (fullNameInput && userData.name) {
        fullNameInput.value = userData.name;
    }
    if (phoneInput && userData.phone) {
        phoneInput.value = userData.phone;
    }
    
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsHTML += `
            <div class="checkout-item">
                <div class="checkout-item-name">
                    <h4>${item.name}</h4>
                    <p>Miqdor: ${item.quantity} x ${formatPrice(item.price)}</p>
                </div>
                <div class="checkout-item-price">
                    ${formatPrice(itemTotal)} so'm
                </div>
            </div>
        `;
    });
    
    if (checkoutItems) {
        checkoutItems.innerHTML = itemsHTML;
    }
    
    if (totalAmount) {
        totalAmount.textContent = formatPrice(total) + ' so\'m';
    }
}

// Handle Checkout
function handleCheckout(event) {
    event.preventDefault();
    
    const user = localStorage.getItem('user');
    if (!user) {
        alert('Iltimos, avval ro\'yxatdan o\'ting yoki kiring!');
        window.location.href = 'login.html';
        return;
    }
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Savat bo\'sh!');
        return;
    }
    
    const formData = {
        fullName: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        paymentMethod: document.getElementById('paymentMethod').value,
        notes: document.getElementById('notes').value,
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        orderDate: new Date().toISOString()
    };
    
    // Save order
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push({
        id: Date.now(),
        ...formData
    });
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    localStorage.removeItem('cart');
    updateCartCount();
    
    // Show success message
    alert('Buyurtmangiz muvaffaqiyatli qabul qilindi! Tez orada siz bilan bog\'lanamiz.');
    
    // Redirect to home
    window.location.href = 'index.html';
}

// Format Price
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Check Auth Status
function checkAuthStatus() {
    const user = localStorage.getItem('user');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const cartLinkParent = document.querySelector('li.cart-link-hidden');
    
    if (user) {
        const userData = JSON.parse(user);
        // Show cart link if user is logged in
        if (cartLinkParent) {
            cartLinkParent.classList.remove('cart-link-hidden');
        }
        
        if (loginBtn) {
            loginBtn.textContent = userData.name || 'Profil';
            loginBtn.href = '#';
            loginBtn.className = 'btn-login';
            loginBtn.onclick = function(e) {
                e.preventDefault();
                if (confirm('Chiqishni xohlaysizmi?')) {
                    localStorage.removeItem('user');
                    localStorage.removeItem('cart'); // Clear cart on logout
                    window.location.reload();
                }
            };
        }
        if (registerBtn && registerBtn.parentElement) {
            registerBtn.parentElement.style.display = 'none';
        }
    } else {
        // Hide cart link if user is not logged in
        if (cartLinkParent) {
            cartLinkParent.classList.add('cart-link-hidden');
        }
        
        // Reset login button
        if (loginBtn) {
            loginBtn.textContent = 'Kirish';
            loginBtn.href = 'login.html';
            loginBtn.className = 'btn-login';
            loginBtn.onclick = null;
        }
        
        // Show register button
        if (registerBtn && registerBtn.parentElement) {
            registerBtn.parentElement.style.display = 'list-item';
        }
    }
}

// Handle Login Form
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Simple validation
    if (!email || !password) {
        alert('Iltimos, barcha maydonlarni to\'ldiring!');
        return;
    }
    
    // Check if user exists in localStorage (simple check)
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const user = registeredUsers.find(u => u.email === email && u.password === password);
    
    if (!user) {
        alert('Email yoki parol noto\'g\'ri!');
        return;
    }
    
    // Save logged in user
    const userData = {
        name: user.name,
        email: email,
        phone: user.phone,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('user', JSON.stringify(userData));
    alert('Muvaffaqiyatli kirildi!');
    
    // Update UI and redirect
    checkAuthStatus();
    window.location.href = 'index.html';
}

// Handle Register Form
function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Validation
    if (!name || !email || !phone || !password || !confirmPassword) {
        alert('Iltimos, barcha maydonlarni to\'ldiring!');
        return;
    }
    
    if (password !== confirmPassword) {
        alert('Parollar mos kelmaydi!');
        return;
    }
    
    if (password.length < 6) {
        alert('Parol kamida 6 ta belgidan iborat bo\'lishi kerak!');
        return;
    }
    
    // Check if email already exists
    const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    if (registeredUsers.find(u => u.email === email)) {
        alert('Bu email allaqachon ro\'yxatdan o\'tgan!');
        return;
    }
    
    // Save registered user
    const newUser = {
        name: name,
        email: email,
        phone: phone,
        password: password, // In real app, this should be hashed
        registerTime: new Date().toISOString()
    };
    
    registeredUsers.push(newUser);
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
    
    // Auto login after registration
    const userData = {
        name: name,
        email: email,
        phone: phone,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('user', JSON.stringify(userData));
    alert('Muvaffaqiyatli ro\'yxatdan o\'tdingiz va kirildi!');
    
    // Update UI and redirect
    checkAuthStatus();
    window.location.href = 'index.html';
}

// Handle Contact Form
function handleContactSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const message = document.getElementById('message').value;
    
    // Validation
    if (!name || !email || !phone || !message) {
        alert('Iltimos, barcha maydonlarni to\'ldiring!');
        return;
    }
    
    // Simulate form submission (in real app, this would be an API call)
    console.log('Contact form submitted:', { name, email, phone, message });
    alert('Xabaringiz yuborildi! Tez orada sizga javob beramiz.');
    
    // Reset form
    document.getElementById('contactForm').reset();
}

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem('user');
    if (user) {
        // User is logged in, you can show user menu or update UI
        console.log('User is logged in:', JSON.parse(user));
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    updateCartCount();
    checkAuthStatus();
});


