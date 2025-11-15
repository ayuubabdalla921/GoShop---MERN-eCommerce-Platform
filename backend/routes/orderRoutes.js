const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const protect = require('../middlewares/authMiddleware');
const admin = require('../middlewares/adminMiddleware');

// ----------------------------------------------------
// ROUTES-ka CLIENT-ga
// ----------------------------------------------------

// Abuurista Dalab cusub (Waxaa lagu abuurayaa xogta Cart-ka)
// POST /api/orders
router.post('/', protect, createOrder);

// Helista Dalabaadka user-ka logged in-ka ah
// GET /api/orders/myorders
router.get('/myorders', protect, getUserOrders);


// ----------------------------------------------------
// ROUTES-ka ADMIN-ka
// ----------------------------------------------------

// Helista dhammaan dalabaadka (Kaliya Admin)
// GET /api/orders
router.get('/', protect, admin, getAllOrders);

// Bedelida status-ka dalabka (tusaale: Pending -> Shipped)
// PUT /api/orders/:id/status
router.put('/:id/status', protect, admin, updateOrderStatus);


module.exports = router;