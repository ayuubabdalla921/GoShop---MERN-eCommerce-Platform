const asyncHandler = require('express-async-handler');
const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');

// @desc    Abuurista Dalab cusub (Waxaa laga soo qaadayaa Cart-ka user-ka)
// @route   POST /api/orders
// @access  Private
const buildOrderFromItems = async (itemsPayload, shippingAddress, userId) => {
  if (!Array.isArray(itemsPayload) || itemsPayload.length === 0) {
    throw new Error('Fadlan ku dar products-ka order-ka.');
  }

  const compiledItems = [];
  let computedTotal = 0;

  for (const payloadItem of itemsPayload) {
    const product = await Product.findById(payloadItem.productId);
    if (!product) {
      throw new Error('Badeecad ka mid ah order-ka lama helin.');
    }
    if (payloadItem.quantity > product.stock) {
      throw new Error(
        `Badeecada ${product.name} tirada la dalbaday (${payloadItem.quantity}) waxay ka badan tahay stock-ga (${product.stock}).`
      );
    }

    compiledItems.push({
      product: product._id,
      name: payloadItem.name || product.name,
      imageUrl: payloadItem.imageUrl || product.imageUrl,
      price: product.price,
      quantity: payloadItem.quantity,
    });

    computedTotal += product.price * payloadItem.quantity;
  }

  const order = await Order.create({
    user: userId,
    orderItems: compiledItems,
    shippingAddress,
    totalPrice: computedTotal,
  });

  for (const compiled of compiledItems) {
    await Product.updateOne(
      { _id: compiled.product },
      { $inc: { stock: -compiled.quantity } }
    );
  }

  return order;
};

const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, items } = req.body;
  const userId = req.user._id;

  if (
    !shippingAddress ||
    !shippingAddress.address ||
    !shippingAddress.city ||
    !shippingAddress.country
  ) {
    res.status(400);
    throw new Error('Fadlan ku dar cinwaanka gaarsiinta oo dhammaystiran.');
  }

  // Haddii frontend-ku soo diro items, isticmaal habka cusub
  if (Array.isArray(items) && items.length > 0) {
    const createdOrder = await buildOrderFromItems(
      items,
      shippingAddress,
      userId
    );
    return res.status(201).json(createdOrder);
  }

  // Haddii aan items la soo dirin, isticmaal Cart-ka backend-ka
  const cart = await Cart.findOne({ user: userId });

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart-ku madhan yahay, fadlan alaabo ku dar.');
  }

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || product.stock < item.quantity) {
      res.status(400);
      throw new Error(
        `Badeecada ${item.name} tirada la rabo ma ahan mid diyaar ah (Waxa jira ${product ? product.stock : 0} kaliya).`
      );
    }
  }

  const order = new Order({
    user: userId,
    orderItems: cart.items,
    shippingAddress,
    totalPrice: cart.totalPrice,
  });

  const createdOrder = await order.save();

  for (const item of cart.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: -item.quantity } }
    );
  }
  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(201).json(createdOrder);
});

// ------------------------------------------------------------------

// @desc    Helista Dalabaadka user-ka logged in-ka ah
// @route   GET /api/orders/myorders
// @access  Private
const getUserOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.json(orders);
});

// ------------------------------------------------------------------
// ADMIN FUNCTIONS
// ------------------------------------------------------------------

// @desc    Helista dhammaan dalabaadka (Kaliya Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  // Ku dar xogta user-ka (magaca iyo email-ka) order kasta
  const orders = await Order.find({}).populate('user', 'id name email').sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Bedelida Status-ka dalabka (Kaliya Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;

  if (!status || !['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
    res.status(400);
    throw new Error('Status-ka lama bedeli karo ama ma saxna.');
  }

  const order = await Order.findById(orderId);

  if (order) {
    order.status = status;
    
    // Haddii Status-ku noqdo Delivered, waxaanu u dhigaynaa Order-ka inuu yahay mid la bixiyay (isPaid: true)
    if (status === 'Delivered') {
        order.isPaid = true;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404);
    throw new Error('Order-ka lama helin');
  }
});


module.exports = {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
};
