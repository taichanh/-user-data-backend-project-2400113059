// ================== IMPORT THƯ VIỆN ==================
const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// ================== IMPORT FILE NỘI BỘ ==================
const connectDB = require('./db');

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Middleware xử lý lỗi
const errorMiddleware = require('./middleware/errorMiddleware');

// ================== CẤU HÌNH ENV ==================
dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// ================== KHỞI TẠO APP ==================
const app = express();

// ================== MIDDLEWARE ==================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================== ROUTES ==================
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);

// ================== ROUTE KIỂM TRA TRẠNG THÁI ==================
app.get('/api/v1/status', (req, res) => {
    const dbState = mongoose.connection.readyState;

    const dbStatus =
        dbState === 0 ? 'Disconnected' :
        dbState === 1 ? 'Connected' :
        dbState === 2 ? 'Connecting' :
        'Disconnecting';

    res.status(200).json({
        service: 'User Data API',
        version: '1.0.0',
        status: 'Server is running',
        database_status: dbStatus,
        timestamp: new Date().toISOString()
    });
});

// Route gốc
app.get('/', (req, res) => {
    res.send('🚀 Chào mừng bạn đến với User Data API!');
});

// ================== MIDDLEWARE XỬ LÝ LỖI ==================
app.use(errorMiddleware);

// ================== KHỞI ĐỘNG SERVER ==================
const startServer = async () => {
    if (!MONGO_URI) {
        console.error('❌ MONGO_URI chưa được cấu hình trong file .env');
        process.exit(1);
    }

    try {
        console.log('⏳ Đang kết nối MongoDB...');
        await connectDB(MONGO_URI);
        console.log('✅ MongoDB Connected');

        app.listen(PORT, () => {
            console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('❌ Không thể khởi động server');
        console.error(error.message);
        process.exit(1);
    }
};

startServer();
