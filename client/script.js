
/// Основной JavaScript для сайта с API интеграцией
import { db } from './firebase-config.js';

// Функция для загрузки товаров из Firebase
async function loadProductsFromFirebase() {
    try {
        const productsRef = db.collection('products');
        const snapshot = await productsRef.get();
        
        const products = [];
        snapshot.forEach(doc => {
            products.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        return products;
    } catch (error) {
        console.error('Ошибка загрузки из Firebase:', error);
        return [];
    }
}

// Функция для сохранения заказа в Firebase
async function saveOrderToFirebase(orderData) {
    try {
        const ordersRef = db.collection('orders');
        const orderId = 'ORD' + Date.now();
        
        await ordersRef.doc(orderId).set({
            ...orderData,
            id: orderId,
            createdAt: new Date().toISOString(),
            status: 'pending'
        });
        
        return orderId;
    } catch (error) {
        console.error('Ошибка сохранения заказа:', error);
        throw error;
    }
}
<script src="firebase-config.js" type="module"></script>
// Конфигурация API
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api'
    : 'https://ваш-домен.ру/api';

// Глобальные переменные
let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentFilters = {
    search: '',
    minPrice: 0,
    maxPrice: 5000,
    brands: ['apple', 'samsung', 'xiaomi', 'google', 'poco'],
    memory: ['64', '128', '256', '512'],
    availability: ['in_stock', 'limited']
};

// Функции для работы с API
const api = {
    
    // Получить все товары
    async getProducts() {
        try {
            const response = await fetch(`${API_BASE_URL}/products`);
            const data = await response.json();
            return data.success ? data.products : [];
        } catch (error) {
            console.error('API error:', error);
            return [];
        }
    },
    
    // Создать заказ
    async createOrder(orderData) {
        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderData)
            });
            return await response.json();
        } catch (error) {
            console.error('Order creation error:', error);
            throw error;
        }
    },
    
    // Создать платеж
    async createPayment(paymentData) {
        try {
            const response = await fetch(`${API_BASE_URL}/payments/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentData)
            });
            return await response.json();
        } catch (error) {
            console.error('Payment creation error:', error);
            throw error;
        }
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async function() {
    console.log('Главная страница загружена');
    
    try {
        // Загрузка товаров из API
        products = await api.getProducts();
        console.log('Загружено товаров из API:', products.length);
        
        // Если API не вернул товары, загружаем из data.json
        if (products.length === 0) {
            const response = await fetch('data.json');
            const data = await response.json();
            products = data.products;
            console.log('Загружено товаров из data.json:', products.length);
        }
        
        initApp();
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        showNotification('Ошибка загрузки товаров', 'error');
        
        // Fallback: загружаем из data.json
        try {
            const response = await fetch('data.json');
            const data = await response.json();
            products = data.products;
            initApp();
        } catch (fallbackError) {
            console.error('Fallback error:', fallbackError);
            products = [];
            initApp();
        }
    }
});

function initApp() {
    // Инициализация корзины
    updateCartCount();
    
    // Инициализация навигации
    initNavigation();
    
    // Инициализация фильтров
    initFilters();
    
    // Загрузка товаров
    loadProducts();
    
    // Инициализация модальных окон
    initModals();
    
    // Инициализация кнопки наверх
    initScrollTop();
    
    // Инициализация контактной формы
    initContactForm();
    
    // Инициализация WhatsApp и звонков
    initContactButtons();
}

// Навигация
function initNavigation() {
    // Плавная прокрутка
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            if (targetId.startsWith('#')) {
                e.preventDefault();
                
                if (targetId === '#catalog') {
                    loadProducts();
                }
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Активное меню при прокрутке
    window.addEventListener('scroll', function() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 150;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    });
}

// Фильтры и сортировка
function initFilters() {
    // Переключение расширенных фильтров
    const filterToggle = document.getElementById('filterToggle');
    const advancedFilters = document.getElementById('advancedFilters');
    
    if (filterToggle && advancedFilters) {
        filterToggle.addEventListener('click', function() {
            advancedFilters.classList.toggle('show');
            this.innerHTML = advancedFilters.classList.contains('show') 
                ? '<i class="fas fa-times"></i> Скрыть фильтры' 
                : '<i class="fas fa-filter"></i> Фильтры';
        });
    }
    
    // Слайдер цены
    const priceRange = document.getElementById('priceRange');
    const maxPrice = document.getElementById('maxPrice');
    
    if (priceRange && maxPrice) {
        priceRange.addEventListener('input', function() {
            maxPrice.textContent = this.value;
            currentFilters.maxPrice = parseInt(this.value);
        });
    }
    
    // Фильтры по брендам
    document.querySelectorAll('.brand-filters input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                if (!currentFilters.brands.includes(this.value)) {
                    currentFilters.brands.push(this.value);
                }
            } else {
                currentFilters.brands = currentFilters.brands.filter(b => b !== this.value);
            }
        });
    });
    
    // Фильтры по памяти
    document.querySelectorAll('.memory-filters input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                if (!currentFilters.memory.includes(this.value)) {
                    currentFilters.memory.push(this.value);
                }
            } else {
                currentFilters.memory = currentFilters.memory.filter(m => m !== this.value);
            }
        });
    });
    
    // Фильтры по наличию
    document.querySelectorAll('.availability-filters input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                if (!currentFilters.availability.includes(this.value)) {
                    currentFilters.availability.push(this.value);
                }
            } else {
                currentFilters.availability = currentFilters.availability.filter(a => a !== this.value);
            }
        });
    });
    
    // Поиск
    const searchFilter = document.getElementById('searchFilter');
    if (searchFilter) {
        let searchTimeout;
        searchFilter.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentFilters.search = this.value.toLowerCase();
                loadProducts();
            }, 300);
        });
    }
    
    // Глобальный поиск
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        let globalSearchTimeout;
        globalSearch.addEventListener('input', function() {
            clearTimeout(globalSearchTimeout);
            globalSearchTimeout = setTimeout(() => {
                currentFilters.search = this.value.toLowerCase();
                loadProducts();
            }, 300);
        });
    }
    
    // Сортировка
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            loadProducts();
        });
    }
    
    // Применение фильтров
    const applyFilters = document.getElementById('applyFilters');
    if (applyFilters) {
        applyFilters.addEventListener('click', function() {
            loadProducts();
            if (advancedFilters) {
                advancedFilters.classList.remove('show');
            }
            if (filterToggle) {
                filterToggle.innerHTML = '<i class="fas fa-filter"></i> Фильтры';
            }
        });
    }
    
    // Сброс фильтров
    const resetFilters = document.getElementById('resetFilters');
    if (resetFilters) {
        resetFilters.addEventListener('click', function() {
            currentFilters = {
                search: '',
                minPrice: 0,
                maxPrice: 5000,
                brands: ['apple', 'samsung', 'xiaomi', 'google', 'poco'],
                memory: ['64', '128', '256', '512'],
                availability: ['in_stock', 'limited']
            };
            
            // Сброс UI
            if (priceRange) priceRange.value = 5000;
            if (maxPrice) maxPrice.textContent = '5000';
            if (searchFilter) searchFilter.value = '';
            if (globalSearch) globalSearch.value = '';
            if (sortSelect) sortSelect.value = 'default';
            
            document.querySelectorAll('.brand-filters input[type="checkbox"]').forEach(cb => {
                if (cb.value !== 'out_of_stock') cb.checked = true;
            });
            document.querySelectorAll('.memory-filters input[type="checkbox"]').forEach(cb => cb.checked = true);
            document.querySelectorAll('.availability-filters input[type="checkbox"]').forEach(cb => {
                cb.checked = cb.value !== 'out_of_stock';
            });
            
            loadProducts();
        });
    }
}

// Загрузка и отображение товаров
function loadProducts() {
    const container = document.getElementById('productsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Загрузка товаров...</p>
        </div>
    `;
    
    setTimeout(() => {
        // Фильтрация товаров
        let filteredProducts = products.filter(product => {
            // Поиск по названию
            if (currentFilters.search && !product.name.toLowerCase().includes(currentFilters.search)) {
                return false;
            }
            
            // Фильтр по цене
            if (product.price < currentFilters.minPrice || product.price > currentFilters.maxPrice) {
                return false;
            }
            
            // Фильтр по бренду
            if (!currentFilters.brands.includes(product.brand)) {
                return false;
            }
            
            // Фильтр по памяти
            if (!currentFilters.memory.includes(product.specs.memory)) {
                return false;
            }
            
            // Фильтр по наличию
            if (!currentFilters.availability.includes(product.availability)) {
                return false;
            }
            
            return true;
        });
        
        // Сортировка
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            switch (sortSelect.value) {
                case 'price_asc':
                    filteredProducts.sort((a, b) => a.price - b.price);
                    break;
                case 'price_desc':
                    filteredProducts.sort((a, b) => b.price - a.price);
                    break;
                case 'brand':
                    filteredProducts.sort((a, b) => a.brand.localeCompare(b.brand));
                    break;
                case 'name':
                    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case 'availability':
                    const order = { 'in_stock': 1, 'limited': 2, 'out_of_stock': 3 };
                    filteredProducts.sort((a, b) => order[a.availability] - order[b.availability]);
                    break;
            }
        }
        
        // Очистка контейнера
        container.innerHTML = '';
        
        if (filteredProducts.length === 0) {
            container.innerHTML = `
                <div class="empty-products" style="grid-column: 1/-1; text-align: center; padding: 60px;">
                    <i class="fas fa-search" style="font-size: 60px; color: var(--gray); margin-bottom: 20px; opacity: 0.5;"></i>
                    <h3 style="color: var(--light); margin-bottom: 10px;">Товары не найдены</h3>
                    <p style="color: var(--gray);">Попробуйте изменить параметры фильтрации</p>
                    <button class="btn btn-primary" onclick="document.getElementById('resetFilters').click()" style="margin-top: 20px;">
                        Сбросить фильтры
                    </button>
                </div>
            `;
            return;
        }
        
        // Отображение товаров
        filteredProducts.forEach(product => {
            const productCard = createProductCard(product);
            container.appendChild(productCard);
        });
    }, 300);
}

// Функция создания карточки товара
function createProductCard(product) {
    const div = document.createElement('div');
    div.className = `product-card ${product.availability === 'out_of_stock' ? 'out-of-stock' : ''}`;
    
    const badgeText = getBadgeText(product.badge);
    const availabilityText = getAvailabilityText(product.availability);
    
    const imagePath = product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300x300/333/fff?text=Нет+фото';
    
    div.innerHTML = `
        ${badgeText ? `<span class="product-badge badge-${product.badge}">${badgeText}</span>` : ''}
        
        <img src="${imagePath}" alt="${product.name}" class="product-image"
             onerror="this.src='https://via.placeholder.com/300x300/333/fff?text=Ошибка+загрузки'">
        
        <h3 class="product-title">${product.name}</h3>
        
        <p class="product-description">${product.description}</p>
        
        <div class="product-specs">
            <span class="product-spec">${product.specs.memory} ГБ</span>
            <span class="product-spec">${product.specs.color}</span>
        </div>
        
        <div class="${product.availability} product-availability">
            ${availabilityText}
        </div>
        
        <div class="product-price">
            ${product.price} ₽
            ${product.oldPrice ? `<span class="product-old-price">${product.oldPrice} ₽</span>` : ''}
        </div>
        
        <div class="product-actions">
            <button class="btn-add-to-cart" onclick="addToCart(${product.id})" 
                    ${product.availability === 'out_of_stock' ? 'disabled' : ''}>
                <i class="fas fa-cart-plus"></i>
                В корзину
            </button>
            <a href="product.html?id=${product.id}" class="btn btn-view">
                <i class="fas fa-eye"></i>
            </a>
        </div>
    `;
    return div;
}

function getBadgeText(badge) {
    switch(badge) {
        case 'new': return 'Новинка';
        case 'sale': return 'Скидка';
        case 'hit': return 'Хит';
        default: return '';
    }
}

function getAvailabilityText(availability) {
    switch(availability) {
        case 'in_stock': return 'В наличии';
        case 'limited': return 'Мало в наличии';
        case 'out_of_stock': return 'Нет в наличии';
        default: return '';
    }
}

// Корзина
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) {
        showNotification('Товар не найден!', 'error');
        return;
    }
    
    if (product.availability === 'out_of_stock') {
        showNotification('Этот товар временно отсутствует!', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300x300/333/fff?text=Нет+фото',
            quantity: 1
        });
    }
    
    updateCart();
    showNotification('Товар добавлен в корзину!', 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    showNotification('Товар удален из корзины', 'info');
}

function updateQuantity(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity < 1) {
            removeFromCart(productId);
            return;
        }
        updateCart();
    }
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    window.cart = cart;
    updateCartCount();
    updateCartModal();
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCounts = document.querySelectorAll('.cart-count');
    cartCounts.forEach(cartCount => {
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'flex' : 'none';
    });
}

function updateCartModal() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (!cartItems || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Корзина пуста</p>
            </div>
        `;
        cartTotal.textContent = '0';
        return;
    }
    
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <div class="cart-item-price">${item.price} ₽ × ${item.quantity} = ${itemTotal} ₽</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
    });
    
    cartItems.innerHTML = itemsHTML;
    cartTotal.textContent = total;
}

// Модальные окна
function initModals() {
    // Корзина
    const cartBtn = document.getElementById('cartBtn');
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = cartModal?.querySelector('.close-btn');
    const continueShopping = document.getElementById('continueShopping');
    
    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', () => {
            updateCartModal();
            cartModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
        
        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', () => {
                cartModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            });
        }
        
        if (continueShopping) {
            continueShopping.addEventListener('click', () => {
                cartModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            });
        }
        
        cartModal.addEventListener('click', (e) => {
            if (e.target === cartModal) {
                cartModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            }
        });
    }
    
    // Оформление заказа
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutModal = document.getElementById('checkoutModal');
    const backToCart = document.getElementById('backToCart');
    const checkoutForm = document.getElementById('checkoutForm');
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    const deliveryAddress = document.getElementById('deliveryAddress');
    
    if (checkoutBtn && checkoutModal) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showNotification('Корзина пуста!', 'error');
                return;
            }
            updateOrderSummary();
            if (cartModal) cartModal.classList.remove('show');
            checkoutModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
        
        if (backToCart) {
            backToCart.addEventListener('click', () => {
                checkoutModal.classList.remove('show');
                if (cartModal) cartModal.classList.add('show');
            });
        }
        
        const closeCheckoutBtn = checkoutModal.querySelector('.close-btn');
        if (closeCheckoutBtn) {
            closeCheckoutBtn.addEventListener('click', () => {
                checkoutModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            });
        }
        
        checkoutModal.addEventListener('click', (e) => {
            if (e.target === checkoutModal) {
                checkoutModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            }
        });
        
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                await submitOrder();
            });
        }
    }
    
    // Показ адреса доставки
    if (deliveryRadios && deliveryAddress) {
        deliveryRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                deliveryAddress.style.display = radio.value === 'delivery' ? 'flex' : 'none';
            });
        });
    }
    
    // Подтверждение заказа
    const closeConfirmModal = document.getElementById('closeConfirmModal');
    const orderConfirmModal = document.getElementById('orderConfirmModal');
    
    if (closeConfirmModal && orderConfirmModal) {
        closeConfirmModal.addEventListener('click', () => {
            orderConfirmModal.classList.remove('show');
            document.body.style.overflow = 'auto';
        });
        
        orderConfirmModal.addEventListener('click', (e) => {
            if (e.target === orderConfirmModal) {
                orderConfirmModal.classList.remove('show');
                document.body.style.overflow = 'auto';
            }
        });
    }
}

function updateOrderSummary() {
    const orderItems = document.getElementById('orderItems');
    const orderTotal = document.getElementById('orderTotal');
    
    if (!orderItems || !orderTotal) return;
    
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsHTML += `
            <div class="order-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>${itemTotal} ₽</span>
            </div>
        `;
    });
    
    orderItems.innerHTML = itemsHTML;
    orderTotal.textContent = total;
}

// Обновленная функция submitOrder с API
async function submitOrder() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;
    
    const nameInput = form.querySelector('input[placeholder="Фамилия Имя Отчество"]');
    const phoneInput = form.querySelector('input[placeholder="Номер телефона"]');
    const emailInput = form.querySelector('input[placeholder="Email"]');
    
    if (!nameInput.value || !phoneInput.value) {
        showNotification('Пожалуйста, заполните обязательные поля', 'error');
        return;
    }
    
    // Показываем загрузку
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Оформление...';
    submitBtn.disabled = true;
    
    const orderData = {
        orderNumber: generateOrderId(),
        date: new Date().toISOString(),
        items: [...cart],
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        customer: {
            name: nameInput.value,
            phone: phoneInput.value,
            email: emailInput.value || ''
        },
        delivery: document.querySelector('input[name="delivery"]:checked')?.value || 'pickup',
        payment: document.querySelector('input[name="payment"]:checked')?.value || 'cash',
        comment: form.querySelector('textarea')?.value || '',
        status: 'pending'
    };
    
    try {
        // Сохраняем заказ через API
        const orderResponse = await api.createOrder(orderData);
        
        if (orderResponse.success) {
            const orderId = orderResponse.orderId;
            
            // Если выбрана онлайн-оплата
            const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value;
            if (paymentMethod === 'card') {
                // Создаем платеж в ЮKassa
                const paymentResponse = await api.createPayment({
                    orderId: orderId,
                    amount: orderData.total,
                    description: `Оплата заказа #${orderId}`
                });
                
                if (paymentResponse.success) {
                    if (paymentResponse.payment?.confirmation?.confirmation_url) {
                        // Перенаправляем на страницу оплаты
                        window.location.href = paymentResponse.payment.confirmation.confirmation_url;
                    } else {
                        // Демо-режим
                        showOrderConfirmation(orderId, orderData);
                    }
                }
            } else {
                // Для других способов оплаты
                showOrderConfirmation(orderId, orderData);
            }
            
            // Очистка корзины
            cart = [];
            window.cart = cart;
            updateCart();
            
        } else {
            showNotification('Ошибка создания заказа', 'error');
        }
        
    } catch (error) {
        console.error('Order error:', error);
        showNotification('Ошибка оформления заказа', 'error');
        
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function showOrderConfirmation(orderId, orderData) {
    // Обновление номера заказа
    document.getElementById('orderNumber').textContent = orderId;
    
    // Обновление деталей заказа
    const orderDetails = document.getElementById('orderDetails');
    if (orderDetails) {
        orderDetails.innerHTML = `
            <h4>Детали заказа</h4>
            <p><strong>Номер заказа:</strong> ${orderId}</p>
            <p><strong>Дата:</strong> ${new Date(orderData.date).toLocaleString()}</p>
            <p><strong>Итого:</strong> ${orderData.total} ₽</p>
            <p><strong>Способ доставки:</strong> ${orderData.delivery === 'pickup' ? 'Самовывоз' : 'Доставка'}</p>
            <p><strong>Способ оплаты:</strong> ${getPaymentMethod(orderData.payment)}</p>
        `;
    }
    
    // Закрытие модальных окон
    const checkoutModal = document.getElementById('checkoutModal');
    const orderConfirmModal = document.getElementById('orderConfirmModal');
    
    if (checkoutModal) checkoutModal.classList.remove('show');
    if (orderConfirmModal) {
        orderConfirmModal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    // Очистка формы
    const form = document.getElementById('checkoutForm');
    if (form) form.reset();
}

function generateOrderId() {
    return 'ORD' + Date.now().toString().slice(-6);
}

function getPaymentMethod(payment) {
    switch(payment) {
        case 'cash': return 'Наличными при получении';
        case 'card': return 'Картой онлайн';
        case 'card_receipt': return 'Картой при получении';
        default: return 'Не указан';
    }
}

// Контактная форма
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = this.querySelector('input[placeholder="Ваше имя"]');
            const phone = this.querySelector('input[placeholder="Ваш телефон"]');
            
            if (!name.value || !phone.value) {
                showNotification('Пожалуйста, заполните обязательные поля', 'error');
                return;
            }
            
            showNotification('Сообщение отправлено! Мы ответим в течение 24 часов.', 'success');
            this.reset();
        });
    }
}

// Контактные кнопки
function initContactButtons() {
    // WhatsApp
    const whatsappBtn = document.getElementById('whatsappBtn');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => {
            window.open('https://wa.me/375336378503', '_blank');
        });
    }
    
    // Звонок
    const callBtn = document.getElementById('callBtn');
    if (callBtn) {
        callBtn.addEventListener('click', () => {
            window.location.href = 'tel:+375336378503';
        });
    }
    
    // Кнопки в секции контактов
    document.querySelectorAll('.btn-call').forEach(btn => {
        btn.addEventListener('click', () => {
            window.location.href = 'tel:+375336378503';
        });
    });
    
    document.querySelectorAll('.btn-whatsapp').forEach(btn => {
        btn.addEventListener('click', () => {
            window.open('https://wa.me/375336378503', '_blank');
        });
    });
}

// Кнопка наверх
function initScrollTop() {
    const scrollBtn = document.getElementById('scrollTopBtn');
    
    window.addEventListener('scroll', () => {
        if (scrollBtn) {
            if (window.scrollY > 300) {
                scrollBtn.classList.add('show');
            } else {
                scrollBtn.classList.remove('show');
            }
        }
    });
    
    if (scrollBtn) {
        scrollBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// Уведомления
function showNotification(message, type = 'info') {
    // Удаляем старые уведомления
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Создание уведомления
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    let icon = 'info-circle';
    let bgColor = 'rgba(76, 201, 240, 0.9)';
    
    switch(type) {
        case 'success':
            icon = 'check-circle';
            bgColor = 'rgba(0, 200, 83, 0.9)';
            break;
        case 'error':
            icon = 'exclamation-circle';
            bgColor = 'rgba(244, 67, 54, 0.9)';
            break;
    }
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    
    notification.style.background = bgColor;
    
    document.body.appendChild(notification);
    
    // Удаление через 3 секунды
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Анимации для уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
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
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Глобальные функции
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.showNotification = showNotification;
async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    const products = await response.json();
    renderProducts(products);
  } catch (error) {
    console.error('Ошибка загрузки товаров:', error);
  }
}

function renderProducts(products) {
  const container = document.querySelector('.products');
  container.innerHTML = '';

  products.forEach(p => {
    container.innerHTML += `
      <div class="product">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p>${p.price} BYN</p>
      </div>
    `;
  });
}

loadProducts();
// ===============================
// ===============================
// ЗАГРУЗКА ТОВАРОВ ИЗ FIREBASE API
// ===============================

async function loadProducts() {
    const container = document.getElementById("productsContainer");

    if (!container) {
        console.error("❌ Контейнер #productsContainer не найден");
        return;
    }

    // Показываем лоадер
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Загрузка товаров...</p>
        </div>
    `;

    try {
        const response = await fetch("/api/products");
        const products = await response.json();

        console.log("✅ Товары получены:", products);

        if (!Array.isArray(products) || products.length === 0) {
            container.innerHTML = `
                <div class="empty-products">
                    <p>Товары пока не добавлены.</p>
                </div>
            `;
            return;
        }

        renderProducts(products);

    } catch (error) {
        console.error("❌ Ошибка загрузки товаров:", error);
        container.innerHTML = `
            <div class="error-message">
                <p>Ошибка загрузки товаров. Попробуйте позже.</p>
            </div>
        `;
    }
}

// ===============================
// РЕНДЕР ТОВАРОВ
// ===============================

function renderProducts(products) {
    const container = document.getElementById("productsContainer");
    container.innerHTML = "";

    products.forEach(p => {
        const card = document.createElement("div");
        card.classList.add("product-card");

        const image = p.images?.[0] || "https://via.placeholder.com/300x300?text=No+Image";
        const price = p.price ?? "—";
        const memory = p.specs?.memory ?? "";
        const availability = p.availability ?? "in_stock";

        card.innerHTML = `
            <div class="product-image">
                <img src="${image}" alt="${p.name}">
                ${availability === "out_of_stock" ? '<span class="badge badge-out">Нет в наличии</span>' : ""}
                ${availability === "limited" ? '<span class="badge badge-limited">Мало</span>' : ""}
            </div>

            <div class="product-info">
                <h3 class="product-name">${p.name}</h3>
                <p class="product-price">${price} ₽</p>
                ${memory ? `<p class="product-memory">${memory} ГБ</p>` : ""}

                <button class="btn btn-primary add-to-cart-btn" data-id="${p.id}">
                    В корзину
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    initAddToCartButtons();
}

// ===============================
// ЗАПУСК ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
// ===============================

document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
});
