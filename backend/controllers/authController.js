const asyncHandler = require('express-async-handler'); // Wuxuu qabtaa khaladaadka async-ga ah
const path = require('path');
const fs = require('fs');
const User = require('../models/userModel');
const jwt = require('jsonwebtoken');

// Function u gaar ah abuurista JWT Token-ka
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // Wuxuu dhacayaa 30 maalmood ka dib
  });
};

// @desc    Isdiiwaangelinta User-ka cusub
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Hubinta in User-ku hore u jiray iyo inkale
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User-kaan email-kiisa hore ayaa loo diiwaangeliyay');
  }

  // Abuurista User cusub
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password, // Password-ka waxa si toos ah u hash-gareeya Model-ka (pre-save hook)
    role: 'client' // Marka hore waa 'client'
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      avatar: user.avatar || '',
      token: generateToken(user._id), // U dirida Token-ka
    });
  } else {
    res.status(400);
    throw new Error('Xogta User-ka ma saxna');
  }
});

// @desc    Soo gelista User-ka & Helista Token-ka
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Helista User-ka (password: select: false, laakin query: select('+password'))
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Hubinta in user-ku jiro iyo in password-ku sax yahay (matchPassword wuxuu isticmaalayaa bcrypt.compare)
  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      avatar: user.avatar || '',
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Email ama Password-ku ma saxna');
  }
});

// @desc    Helista Xogta User-ka (Profile)
// @route   GET /api/auth/profile
// @access  Private (Wuxuu u baahan yahay Token)
const getUserProfile = asyncHandler(async (req, res) => {
  // Waxaanu isticmaalaynaa req.user oo laga helay authMiddleware.js
  const user = req.user; 

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
      avatar: user.avatar || '',
    });
  } else {
    res.status(404);
    throw new Error('User-ka lama helin');
  }
});

// @desc    Cusboonaysiinta profile-ka user-ka
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User-ka lama helin');
  }

  const { name, email, phone } = req.body;

  if (email && email.toLowerCase() !== user.email) {
    const emailExists = await User.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      res.status(400);
      throw new Error('Email-kan hore ayaa loo isticmaalay');
    }
    user.email = email.toLowerCase();
  }

  if (name) {
    user.name = name.trim();
  }

  if (phone !== undefined) {
    user.phone = phone;
  }

  if (req.file) {
    if (user.avatar) {
      const currentPath = path.join(__dirname, '..', user.avatar);
      fs.unlink(currentPath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Failed to remove existing avatar:', err);
        }
      });
    }
    user.avatar = path
      .join('uploads', 'avatars', req.file.filename)
      .replace(/\\/g, '/');
  }

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    phone: updatedUser.phone || '',
    avatar: updatedUser.avatar || '',
  });
});

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
};
