/* FILE: middleware/errorMiddleware.js */
const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.statusCode || res.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Lỗi Server',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
};

module.exports = errorMiddleware;
