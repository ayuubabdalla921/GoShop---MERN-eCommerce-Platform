const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'please provide your name'],
      trim: true,
      maxlength: [50, 'Name cannot be longer than 50 characters']
    },
    email: {
      type: String,
      required: [true, 'please provide your email'],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, 'please provide a valid email address']
    },
    password: {
      type: String,
      required: [true, 'please provide your password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false // Kani wuxuu hubinayaa in password-ku uusan kasoo muuqan natiijada query-ga
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
    },
    role: {
      type: String,
      enum: ['client', 'admin'], // Kaliya wuxuu noqon karaa 'client' ama 'admin'
      default: 'client'
    }
  },
  {
    timestamps: true // Wuxuu si toos ah u darayaa createdAt iyo updatedAt
  }
);

// Mongoose Pre-save Hook
// Kani wuxuu hubinayaa in password-ka la hash-gareeyo inta aan Database-ka la galin
userSchema.pre('save', async function (next) {
  // Haddii password-ka la bedelin, u gudub tallaabada xigta
  if (!this.isModified('password')) {
    return next();
  }
  
  // Hash-garee password-ka
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Mongoose Method
// Kani wuxuu is barbar dhigayaa password-ka user-ku soo geliyay iyo kan Database-ka ku jira
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


const User = mongoose.model('User', userSchema);

module.exports = User;
