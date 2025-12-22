const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

/// ===============================
/// JWT TOKEN
/// ===============================
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

/// ===============================
/// REGISTER
/// ===============================
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, profile, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    const newUser = await User.create({
      username,
      email,
      password,
      profile,
      role,
    });

    res.status(201).json({
      message: 'Tạo User thành công',
      data: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      token: generateToken(newUser._id),
    });
  } catch (err) {
    res.status(400).json({
      message: 'Tạo User thất bại',
      error: err.message,
    });
  }
});

/// ===============================
/// LOGIN
/// ===============================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không đúng',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Email hoặc mật khẩu không đúng',
      });
    }

    res.status(200).json({
      message: 'Đăng nhập thành công',
      data: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({
      message: 'Lỗi Server',
      error: err.message,
    });
  }
});

/// ===============================
/// FORGOT PASSWORD
/// ===============================
router.post('/forgot-password', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({
        message: 'Không tìm thấy email trong hệ thống',
      });
    }

    // Tạo token reset
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${req.protocol}://${req.get('host')}/api/auth/reset-password/${resetToken}`;

    const message = `
Bạn đã yêu cầu đặt lại mật khẩu.

Gửi PUT request đến link sau:
${resetUrl}

Link sẽ hết hạn sau 10 phút.
`;

    await sendEmail({
      email: user.email,
      subject: 'Reset mật khẩu',
      message,
    });

    res.status(200).json({
      message: 'Đã gửi email hướng dẫn đặt lại mật khẩu',
    });
  } catch (err) {
    res.status(500).json({
      message: 'Không thể gửi email',
      error: err.message,
    });
  }
});

/// ===============================
/// RESET PASSWORD
/// ===============================
router.put('/reset-password/:token', async (req, res) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: 'Token không hợp lệ hoặc đã hết hạn',
      });
    }

    // Đặt mật khẩu mới
    user.password = req.body.password;

    // Xóa token
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      message: 'Đổi mật khẩu thành công, vui lòng đăng nhập lại',
    });
  } catch (err) {
    res.status(500).json({
      message: 'Reset mật khẩu thất bại',
      error: err.message,
    });
  }
});

module.exports = router;
