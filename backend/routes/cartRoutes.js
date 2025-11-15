const express = require('express');
const router = express.Router();
const {
  getUserCart,
  addItemToCart,
  updateCartItem,
  removeItemFromCart,
  clearCart
} = require('../controllers/cartController');
const protect = require('../middlewares/authMiddleware');

// Helista Cart-ka user-ka logged in-ka ah
// GET /api/cart
router.get('/', protect, getUserCart);

// Ku darista badeecad Cart-ka
// POST /api/cart
router.post('/', protect, addItemToCart);

// Bedelida tirada badeecad ku jirta Cart-ka
// PUT /api/cart/:id (id waa Product ID)
router.put('/:id', protect, updateCartItem);

// Ka saarista badeecad Cart-ka
// DELETE /api/cart/:id (id waa Product ID)
router.delete('/:id', protect, removeItemFromCart);

// Nadiifinta Cart-ka oo dhan
// DELETE /api/cart/clear
router.delete('/clear', protect, clearCart);

module.exports = router;