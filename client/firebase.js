// firebase.js - Firebase конфигурация
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    getDocs,
    updateDoc,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Ваша конфигурация Firebase (замените на свою)
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Инициализация Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Экспорт функций
export { 
    db, 
    auth, 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged 
};

// Функции для работы с данными магазина
export const firebaseAPI = {
    
    // Получить все товары
    async getProducts() {
        try {
            const productsRef = collection(db, "products");
            const snapshot = await getDocs(productsRef);
            const products = [];
            snapshot.forEach(doc => {
                products.push({ id: doc.id, ...doc.data() });
            });
            return products;
        } catch (error) {
            console.error("Ошибка загрузки товаров:", error);
            return [];
        }
    },
    
    // Получить товар по ID
    async getProductById(productId) {
        try {
            const productRef = doc(db, "products", productId);
            const productSnap = await getDoc(productRef);
            if (productSnap.exists()) {
                return { id: productSnap.id, ...productSnap.data() };
            }
            return null;
        } catch (error) {
            console.error("Ошибка загрузки товара:", error);
            return null;
        }
    },
    
    // Сохранить заказ
    async saveOrder(orderData) {
        try {
            const orderId = 'ORD' + Date.now();
            const orderRef = doc(db, "orders", orderId);
            await setDoc(orderRef, {
                ...orderData,
                id: orderId,
                createdAt: new Date().toISOString(),
                status: 'new'
            });
            
            // Отправка уведомления в Telegram (опционально)
            await this.sendTelegramNotification(orderId, orderData);
            
            return orderId;
        } catch (error) {
            console.error("Ошибка сохранения заказа:", error);
            throw error;
        }
    },
    
    // Получить заказы пользователя
    async getUserOrders(userId) {
        try {
            const ordersRef = collection(db, "orders");
            const q = query(ordersRef, where("userId", "==", userId));
            const snapshot = await getDocs(q);
            const orders = [];
            snapshot.forEach(doc => {
                orders.push({ id: doc.id, ...doc.data() });
            });
            return orders;
        } catch (error) {
            console.error("Ошибка загрузки заказов:", error);
            return [];
        }
    },
    
    // Отправить уведомление в Telegram
    async sendTelegramNotification(orderId, orderData) {
        const botToken = 'YOUR_BOT_TOKEN'; // Получите у @BotFather
        const chatId = 'YOUR_CHAT_ID'; // Ваш ID чата
        
        const message = `📦 Новый заказ #${orderId}
👤 Клиент: ${orderData.customer.name}
📞 Телефон: ${orderData.customer.phone}
💰 Сумма: ${orderData.total} ₽
🛒 Товары: ${orderData.items.map(item => `${item.name} x${item.quantity}`).join(', ')}`;
        
        try {
            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    text: message,
                    parse_mode: 'HTML'
                })
            });
        } catch (error) {
            console.error("Ошибка отправки в Telegram:", error);
        }
    }
};