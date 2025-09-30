// index.js

//1. Imprort thu vien express
const express = require('express');

//2. Khoi tao ung dung express
const app = express();
const port = 3000; // Cong server thuong dung

//3. Xay dung Route/Endpoint dau tien (API chao mung)
// Phuong thuc GET, duong dan '/'
app.get('/', (req, res) => {
    // Tra ve phan hoi JSON
    res.json({ message: 'Hello, welcome to the User Data Backend!' });
});

//4. Lang nghe cac yeu cau tai cong da dinh nghia
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});