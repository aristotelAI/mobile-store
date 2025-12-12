// yookassa.js - Интеграция с ЮKassa
class YooKassaPayment {
    constructor() {
        this.shopId = 'YOUR_SHOP_ID'; // Замените на ваш Shop ID
        this.secretKey = 'YOUR_SECRET_KEY'; // Замените на ваш секретный ключ
        this.baseUrl = 'https://api.yookassa.ru/v3/';
        this.testMode = true; // Тестовый режим
    }
    
    // Создание платежа
    async createPayment(orderId, amount, description = 'Оплата заказа') {
        try {
            const paymentData = {
                amount: {
                    value: amount.toFixed(2),
                    currency: "RUB"
                },
                payment_method_data: {
                    type: "bank_card"
                },
                confirmation: {
                    type: "redirect",
                    return_url: `${window.location.origin}/order-success.html?order=${orderId}`
                },
                capture: true,
                description: `Заказ #${orderId}: ${description}`,
                metadata: {
                    order_id: orderId,
                    timestamp: new Date().toISOString()
                }
            };
            
            const response = await fetch('https://your-server.com/create-payment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Basic ' + btoa(`${this.shopId}:${this.secretKey}`)
                },
                body: JSON.stringify(paymentData)
            });
            
            if (!response.ok) {
                throw new Error('Ошибка создания платежа');
            }
            
            const payment = await response.json();
            
            if (payment.confirmation && payment.confirmation.confirmation_url) {
                window.location.href = payment.confirmation.confirmation_url;
            }
            
            return payment;
            
        } catch (error) {
            console.error('Ошибка ЮKassa:', error);
            
            // Для демо-режима используем симуляцию
            if (this.testMode) {
                return this.simulatePayment(orderId, amount);
            }
            
            throw error;
        }
    }
    
    // Симуляция платежа для тестов
    simulatePayment(orderId, amount) {
        return new Promise((resolve) => {
            showNotification('Тестовый режим: Платеж успешно обработан', 'success');
            
            // Имитация успешного платежа
            setTimeout(() => {
                resolve({
                    id: 'test_payment_' + Date.now(),
                    status: 'succeeded',
                    amount: {
                        value: amount.toFixed(2),
                        currency: 'RUB'
                    }
                });
                
                // Обновляем статус заказа
                updateOrderStatus(orderId, 'paid');
                
                // Перенаправляем на страницу успеха
                setTimeout(() => {
                    window.location.href = `/order-success.html?order=${orderId}`;
                }, 1500);
            }, 2000);
        });
    }
    
    // Проверка статуса платежа
    async checkPaymentStatus(paymentId) {
        try {
            const response = await fetch(`https://your-server.com/payment-status/${paymentId}`, {
                headers: {
                    'Authorization': 'Basic ' + btoa(`${this.shopId}:${this.secretKey}`)
                }
            });
            
            if (!response.ok) {
                throw new Error('Ошибка проверки статуса');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Ошибка проверки статуса:', error);
            return { status: 'unknown' };
        }
    }
}

// Глобальная функция для создания платежа
window.createYooKassaPayment = async function(orderId, amount) {
    const yooKassa = new YooKassaPayment();
    
    // Показываем окно подтверждения
    const proceed = confirm(`Перейти к оплате ${amount} ₽ за заказ #${orderId}?`);
    
    if (proceed) {
        showNotification('Перенаправление на страницу оплаты...', 'info');
        
        try {
            await yooKassa.createPayment(orderId, amount);
        } catch (error) {
            console.error('Ошибка оплаты:', error);
            showNotification('Ошибка при создании платежа', 'error');
        }
    }
};

// Обновление статуса заказа
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch('https://your-server.com/update-order-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId, status })
        });
        
        if (response.ok) {
            console.log(`Статус заказа ${orderId} обновлен на: ${status}`);
        }
    } catch (error) {
        console.error('Ошибка обновления статуса:', error);
    }
}