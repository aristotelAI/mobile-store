// Основной сервер
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы из папки client
app.use(express.static(path.join(__dirname, '../client')));

// Импорт маршрутов
const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const paymentsRouter = require('./routes/payments');

// API маршруты
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/payments', paymentsRouter);

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Страница товара
app.get('/product', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/product.html'));
});

// Загрузка data.json
app.get('/data.json', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/data.json'));
});

// 404 обработчик
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});