const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto'); // ✅ THÊM

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters long'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false,
    },

    profile: {
      fullName: {
        type: String,
        default: '',
        trim: true,
      },
      phone: {
        type: String,
        default: '',
        trim: true,
      },
      avatarUrl: {
        type: String,
        default: '',
        trim: true,
      },
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    cart: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cart',
    },

    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
      },
    ],

    wishlist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wishlist',
    },

    // ===============================
    // 🔐 FORGOT PASSWORD
    // ===============================
    resetPasswordToken: {
      type: String,
      select: false, // ❗ không trả token khi query
    },

    resetPasswordExpire: {
      type: Date,
    },
  },
  { timestamps: true }
);

/// ===============================
/// MIDDLEWARE: HASH PASSWORD
/// ===============================
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/// ===============================
/// METHOD: CREATE RESET TOKEN
/// ===============================
userSchema.methods.getResetPasswordToken = function () {
  // 1️⃣ Tạo token ngẫu nhiên
  const resetToken = crypto.randomBytes(20).toString('hex');

  // 2️⃣ Hash token để lưu DB
  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // 3️⃣ Hết hạn sau 10 phút
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  // 4️⃣ Trả token gốc để gửi email
  return resetToken;
};

module.exports = mongoose.model('User', userSchema);
