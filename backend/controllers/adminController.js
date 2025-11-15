const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');
const Product = require('../models/productModel');
const Order = require('../models/orderModel');

// @desc    Return dashboard statistics for admin
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProducts, orders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.find({}).sort({ createdAt: -1 }),
  ]);

  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.totalPrice || 0),
    0
  );

  const recentOrders = orders.slice(0, 5).map((order) => ({
    _id: order._id,
    status: order.status,
    totalPrice: order.totalPrice,
    createdAt: order.createdAt,
  }));

  res.json({
    totalUsers,
    totalProducts,
    totalOrders: orders.length,
    totalRevenue,
    recentOrders,
  });
});

// @desc    Return all users for admin management
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({})
    .select('-password')
    .sort({ createdAt: -1 });

  res.json(users);
});

module.exports = {
  getDashboardStats,
  getAllUsers,
};
