const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  loginUser, 
  getUserProfile,
  updateUserProfile,
} = require('../controllers/authController');
const protect = require('../middlewares/authMiddleware');
const avatarUpload = require('../middlewares/avatarUpload');

// Route-ka Register-ka user-ka cusub (Client)
// POST /api/auth/register
router.post('/register', registerUser);

// Route-ka Login-ka user-ka (Client ama Admin)
// POST /api/auth/login
router.post('/login', loginUser);

// Route-ka Helista Xogta User-ka (Profile)
// GET /api/auth/profile
// Waxaan isticmaalaynaa 'protect' si aan u hubinno inuu user-ku logged in yahay
router.get('/profile', protect, getUserProfile);

// Cusboonaysiinta profile-ka user-ka
router.put('/profile', protect, avatarUpload.single('avatar'), updateUserProfile);

module.exports = router;
