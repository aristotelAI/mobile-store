const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

// Путь к файлу заказов
const ordersPath = path.join(__dirname, '../data/orders.json');

// Создать заказ
router.post('/', async (req, res) => {
    try {
        const orderData = req.body;
        
        // Генерация ID заказа
        const orderId = 'ORD' + Date.now();
        
        const order = {
            id: orderId,
            ...orderData,
            createdAt: new Date().toISOString(),
            status: 'pending'
        };
        
        // Чтение существующих заказов
        let orders = [];
        try {
            const data = await fs.readFile(ordersPath, 'utf8');
            orders = JSON.parse(data);
        } catch (error) {
            orders = [];
        }
        
        // Добавление нового заказа
        orders.push(order);
        
        // Сохранение в файл
        await fs.writeFile(ordersPath, JSON.stringify(orders, null, 2));
        
        console.log('📦 Новый заказ:', orderId);
        
        res.json({
            success: true,
            message: 'Заказ успешно создан',
            orderId: order.id
        });
        
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка создания заказа'
        });
    }
});

module.exports = router;