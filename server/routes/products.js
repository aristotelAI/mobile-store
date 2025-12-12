const express = require('express');
const router = express.Router();
const path = require('path');

// Получить все товары
router.get('/', (req, res) => {
    try {
        const dataPath = path.join(__dirname, '../../data.json');
        const data = require(dataPath);
        res.json({
            success: true,
            products: data.products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки товаров'
        });
    }
});

// Получить товар по ID
router.get('/:id', (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        const dataPath = path.join(__dirname, '../../data.json');
        const data = require(dataPath);
        const product = data.products.find(p => p.id === productId);
        
        if (product) {
            res.json({
                success: true,
                product
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Товар не найден'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Ошибка загрузки товара'
        });
    }
});

module.exports = router;