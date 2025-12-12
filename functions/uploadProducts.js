const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json");

// Инициализация Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// ТВОЙ JSON
const data = {
  "products": [
    {
      "id": 1,
      "name": "iPhone 13 Pro",
      "brand": "apple",
      "price": 2899,
      "oldPrice": 3299,
      "description": "Процессор A15 Bionic, 6.1\" Super Retina XDR, 256 ГБ памяти",
      "specs": {
        "memory": "256",
        "color": "Графитовый",
        "screen": "6.1\" Super Retina XDR",
        "camera": "12 МП тройная",
        "battery": "3095 мАч",
        "os": "iOS 15"
      },
      "images": [
        "images/phones/iphone13pro-3.jpg"
      ],
      "availability": "in_stock",
      "rating": 4.8,
      "reviews": 128,
      "badge": "hit"
    },
    {
      "id": 2,
      "name": "iPhone 14",
      "brand": "apple",
      "price": 2499,
      "oldPrice": 2799,
      "description": "Процессор A15 Bionic, 6.1\" OLED, 128 ГБ памяти",
      "specs": {
        "memory": "128",
        "color": "Синий",
        "screen": "6.1\" OLED",
        "camera": "12 МП двойная",
        "battery": "3279 мАч",
        "os": "iOS 16"
      },
      "images": [
        "images/phones/iphone14-1.jpg"
      ],
      "availability": "in_stock",
      "rating": 4.7,
      "reviews": 95,
      "badge": "new"
    },
    {
      "id": 3,
      "name": "Samsung Galaxy S25",
      "brand": "samsung",
      "price": 3199,
      "description": "Экран 6.2\" Dynamic AMOLED 2X, 256 ГБ памяти",
      "specs": {
        "memory": "256",
        "color": "Черный",
        "screen": "6.2\" Dynamic AMOLED 2X",
        "camera": "200 МП основная",
        "battery": "4000 мАч",
        "os": "Android 14"
      },
      "images": [
        "images/phones/samsung-s25-1.jpg"
      ],
      "availability": "limited",
      "rating": 4.9,
      "reviews": 67,
      "badge": "new"
    },
    {
      "id": 4,
      "name": "Samsung S24 Ultra Gold",
      "brand": "samsung",
      "price": 3799,
      "oldPrice": 4199,
      "description": "Экран 6.8\" Dynamic AMOLED 2X, 512 ГБ памяти",
      "specs": {
        "memory": "512",
        "color": "Золотой",
        "screen": "6.8\" Dynamic AMOLED 2X",
        "camera": "200 МП + S-Pen",
        "battery": "5000 мАч",
        "os": "Android 14"
      },
      "images": [
        "images/phones/samsung-s24-ultra-1.jpg"
      ],
      "availability": "out_of_stock",
      "rating": 4.8,
      "reviews": 142,
      "badge": "hit"
    },
    {
      "id": 5,
      "name": "Samsung Galaxy A52",
      "brand": "samsung",
      "price": 899,
      "description": "Экран 6.5\" Super AMOLED, 128 ГБ памяти",
      "specs": {
        "memory": "128",
        "color": "Фиолетовый",
        "screen": "6.5\" Super AMOLED",
        "camera": "64 МП квадро",
        "battery": "4500 мАч",
        "os": "Android 11"
      },
      "images": [
        "images/phones/samsung-a52-1.jpg"
      ],
      "availability": "in_stock",
      "rating": 4.3,
      "reviews": 89,
      "badge": "sale"
    },
    {
      "id": 6,
      "name": "Xiaomi Mi 11",
      "brand": "xiaomi",
      "price": 1299,
      "oldPrice": 1499,
      "description": "Экран 6.81\" AMOLED 120 Гц, 256 ГБ памяти",
      "specs": {
        "memory": "256",
        "color": "Серый",
        "screen": "6.81\" AMOLED 120 Гц",
        "camera": "108 МП основная",
        "battery": "4600 мАч",
        "os": "Android 11"
      },
      "images": [
        "images/phones/xiomi-mi-11-1.jpg"
      ],
      "availability": "in_stock",
      "rating": 4.5,
      "reviews": 76,
      "badge": "sale"
    },
    {
      "id": 7,
      "name": "Redmi Note 11",
      "brand": "xiaomi",
      "price": 699,
      "description": "Экран 6.43\" AMOLED 90 Гц, 128 ГБ памяти",
      "specs": {
        "memory": "128",
        "color": "Голубой",
        "screen": "6.43\" AMOLED 90 Гц",
        "camera": "50 МП квадро",
        "battery": "5000 мАч",
        "os": "Android 11"
      },
      "images": [
        "images/phones/redmi-note-11-1.jpg"
      ],
      "availability": "out_of_stock",
      "rating": 4.2,
      "reviews": 112,
      "badge": null
    },
    {
      "id": 8,
      "name": "Poco X3 Pro",
      "brand": "poco",
      "price": 849,
      "oldPrice": 999,
      "description": "Экран 6.67\" IPS 120 Гц, 256 ГБ памяти",
      "specs": {
        "memory": "256",
        "color": "Черный",
        "screen": "6.67\" IPS 120 Гц",
        "camera": "48 МП основная",
        "battery": "5160 мАч",
        "os": "Android 11"
      },
      "images": [
        "images/phones/poco-x3-1.jpg"
      ],
      "availability": "limited",
      "rating": 4.4,
      "reviews": 134,
      "badge": "sale"
    },
    {
      "id": 9,
      "name": "Google Pixel 7",
      "brand": "google",
      "price": 1899,
      "description": "Процессор Tensor G2, 6.3\" OLED 90 Гц, 128 ГБ памяти",
      "specs": {
        "memory": "128",
        "color": "Белый",
        "screen": "6.3\" OLED 90 Гц",
        "camera": "50 МП основная",
        "battery": "4355 мАч",
        "os": "Android 13"
      },
      "images": [
        "images/phones/google-pixel7-1.jpg"
      ],
      "availability": "in_stock",
      "rating": 4.6,
      "reviews": 88,
      "badge": "new"
    }
  ]
};

// Загрузка в Firestore
async function upload() {
  for (const product of data.products) {
    await db.collection("products").doc(String(product.id)).set(product);
    console.log(`✅ Загружено: ${product.name}`);
  }

  console.log("✅ Все товары успешно загружены!");
  process.exit();
}

upload();

