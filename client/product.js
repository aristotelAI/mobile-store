// product.js - ИСПРАВЛЕННАЯ версия для работы в браузере
document.addEventListener('DOMContentLoaded', function() {
    console.log('Страница товара загружена');

    // Получаем ID товара из URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    console.log('Product ID из URL:', productId);

    if (!productId || isNaN(productId)) {
        showError('Товар не найден!');
        return;
    }

    // Загружаем данные товаров
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            const product = data.products.find(p => p.id === productId);
            if (product) {
                displayProduct(product);
                document.title = `${product.name} - MOBILE STORE`;
                updateBreadcrumb(product.name);
                loadRelatedProducts(data.products, product);
            } else {
                showError('Товар не найден в базе данных');
            }
        })
        .catch(error => {
            console.error('Ошибка загрузки данных:', error);
            showError('Ошибка загрузки информации о товаре');
        });
});

// ... Остальные функции (displayProduct, updateBreadcrumb и т.д.)
// Оставьте их КАК ЕСТЬ, они уже правильные.

function displayProduct(product) {
    const productPage = document.getElementById('productPage');
    if (!productPage) {
        console.error('Элемент #productPage не найден!');
        return;
    }
    
    console.log('Отображаю товар:', product.name);
    
    productPage.innerHTML = `
        <div class="product-gallery">
            <img src="${product.images[0]}" 
                 alt="${product.name}" 
                 class="product-main-image">
        </div>
        
        <div class="product-info">
            <h1>${product.name}</h1>
            
            <div class="product-rating">
                <div class="stars">
                    ${getStarRating(product.rating)}
                </div>
                <span>${product.rating} (${product.reviews} отзывов)</span>
            </div>
            
            <div class="${product.availability} product-availability">
                ${getAvailabilityText(product.availability)}
            </div>
            
            <div class="product-price-large">
                ${product.price} ₽
                ${product.oldPrice ? `<span class="product-old-price-large">${product.oldPrice} ₽</span>` : ''}
            </div>
            
            <div class="product-description">
                <h4>Описание</h4>
                <p>${product.description}</p>
            </div>
            
            <div class="product-specs-list">
                <h4>Характеристики</h4>
                <div class="spec-item">
                    <span class="spec-label">Бренд:</span>
                    <span class="spec-value">${getBrandName(product.brand)}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Память:</span>
                    <span class="spec-value">${product.specs.memory} ГБ</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Цвет:</span>
                    <span class="spec-value">${product.specs.color}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Экран:</span>
                    <span class="spec-value">${product.specs.screen}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Камера:</span>
                    <span class="spec-value">${product.specs.camera}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Аккумулятор:</span>
                    <span class="spec-value">${product.specs.battery}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Операционная система:</span>
                    <span class="spec-value">${product.specs.os}</span>
                </div>
            </div>
            
            <div class="product-actions-large">
                <button class="btn-add-to-cart btn-add-to-cart-large" onclick="addToCartSimple(${product.id})" 
                        ${product.availability === 'out_of_stock' ? 'disabled' : ''}>
                    <i class="fas fa-cart-plus"></i>
                    Добавить в корзину
                </button>
            </div>
        </div>
    `;
}

function updateBreadcrumb(productName) {
    const breadcrumb = document.getElementById('productBreadcrumb');
    if (breadcrumb) {
        breadcrumb.textContent = productName;
    }
}

// Вспомогательные функции
function getStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += '<i class="fas fa-star" style="color: #ffc107;"></i>';
        } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
            stars += '<i class="fas fa-star-half-alt" style="color: #ffc107;"></i>';
        } else {
            stars += '<i class="far fa-star" style="color: #ffc107;"></i>';
        }
    }
    return stars;
}

function getBrandName(brand) {
    const brands = {
        'apple': 'Apple',
        'samsung': 'Samsung', 
        'xiaomi': 'Xiaomi',
        'google': 'Google',
        'poco': 'Poco'
    };
    return brands[brand] || brand;
}

function getAvailabilityText(availability) {
    const texts = {
        'in_stock': 'В наличии',
        'limited': 'Мало в наличии',
        'out_of_stock': 'Нет в наличии'
    };
    return texts[availability] || '';
}

function showError(message) {
    const productPage = document.getElementById('productPage');
    if (productPage) {
        productPage.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 100px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 60px; color: #f72585; margin-bottom: 20px;"></i>
                <h2 style="color: white; margin-bottom: 10px;">Ошибка</h2>
                <p style="color: #b0b0b0; margin-bottom: 30px;">${message}</p>
                <a href="index.html" class="btn btn-primary">Вернуться в каталог</a>
            </div>
        `;
    }
}

// Простая функция корзины
function addToCartSimple(productId) {
    console.log('Добавление в корзину:', productId);
    
    // Находим товар
    const product = productsData.products.find(p => p.id === productId);
    if (!product) {
        showNotification('Товар не найден!', 'error');
        return;
    }
    
    // Проверяем наличие
    if (product.availability === 'out_of_stock') {
        showNotification('Этот товар временно отсутствует!', 'warning');
        return;
    }
    
    // Показываем уведомление
    showNotification(`"${product.name}" добавлен в корзину!`, 'success');
    
    // Обновляем счетчик
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        let count = parseInt(cartCount.textContent) || 0;
        count++;
        cartCount.textContent = count;
        cartCount.style.display = 'flex';
    }
}
// ФУНКЦИЯ ДЛЯ УВЕДОМЛЕНИЙ
function showNotification(message, type = 'success') {
    console.log('Показываю уведомление:', message);
    
    // Удаляем старые уведомления
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // Настройки для разных типов
    let icon = 'check-circle';
    let bgColor = 'rgba(0, 200, 83, 0.9)'; // зеленый для success
    
    if (type === 'error') {
        icon = 'exclamation-circle';
        bgColor = 'rgba(244, 67, 54, 0.9)'; // красный
    } else if (type === 'info') {
        icon = 'info-circle';
        bgColor = 'rgba(76, 201, 240, 0.9)'; // синий
    } else if (type === 'warning') {
        icon = 'exclamation-triangle';
        bgColor = 'rgba(255, 193, 7, 0.9)'; // желтый
    }
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Стили для уведомления
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 1002;
        animation: slideIn 0.3s ease;
        max-width: 400px;
        font-family: 'Poppins', sans-serif;
        display: flex;
        align-items: center;
        gap: 15px;
    `;
    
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