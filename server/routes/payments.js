const express = require('express');
const router = express.Router();

// Создание платежа (демо-режим)
router.post('/create', (req, res) => {
    try {
        const { orderId, amount } = req.body;
        
        // Демо-режим - возвращаем успешный ответ
        res.json({
            success: true,
            message: 'Платеж создан (демо-режим)',
            payment: {
                id: 'demo_' + Date.now(),
                amount: amount,
                orderId: orderId,
                status: 'success'
            },
            demoMode: true
        });
        
    } catch (error) {
        console.error('Payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка создания платежа'
        });
    }
});

module.exports = router;