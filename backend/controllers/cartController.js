const asyncHandler = require('express-async-handler');
const Cart = require('../models/cartModel');
const Product = require('../models/productModel');

// @desc    Helista Cart-ka user-ka logged in-ka ah
// @route   GET /api/cart
// @access  Private (Wuxuu u baahan yahay Token)
const getUserCart = asyncHandler(async (req, res) => {
  // Waxaanu helaynaa Cart-ka user-ka hadda logged in-ka ah (req.user._id)
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name price imageUrl');

  if (cart) {
    res.json(cart);
  } else {
    // Haddii user-ka uusan lahayn Cart, u abuur Cart cusub
    const newCart = await Cart.create({ user: req.user._id, items: [], totalPrice: 0 });
    res.json(newCart);
  }
});

// ------------------------------------------------------------------

// @desc    Ku darista badeecad Cart-ka ama bedelidda tiradeeda
// @route   POST /api/cart
// @access  Private
const addItemToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  
  if (!productId || !quantity || quantity <= 0) {
    res.status(400);
    throw new Error('Fadlan qor Product ID iyo tirada (quantity) saxda ah.');
  }

  const product = await Product.findById(productId);

  if (!product) {
    res.status(404);
    throw new Error('Badeecada Cart-ka lagu darayo lama helin.');
  }

  // Hel Cart-ka user-ka ama abuur haddii uusan jirin
  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex > -1) {
    // Badeecadu horey ayay ugu jirtay Cart-ka: Tirada bedel
    const currentItem = cart.items[itemIndex];
    currentItem.quantity = quantity; // Waxaanu si toos ah u isticmaalnay tirada cusub

    // Hubi stock-ga: (Tani waa hubin aasaasi ah, waana muhiim)
    if (currentItem.quantity > product.stock) {
        res.status(400);
        throw new Error(`Tirada aad rabto waxay ka badan tahay stock-ga (Waxa jira ${product.stock} kaliya).`);
    }

  } else {
    // Badeecad cusub: Ku dar Cart-ka
    const newItem = {
      product: productId,
      name: product.name,
      imageUrl: product.imageUrl,
      price: product.price,
      quantity: quantity,
    };
    
    // Hubi stock-ga:
    if (newItem.quantity > product.stock) {
        res.status(400);
        throw new Error(`Tirada aad rabto waxay ka badan tahay stock-ga (Waxa jira ${product.stock} kaliya).`);
    }

    cart.items.push(newItem);
  }
  
  // Save Cart-ka (Wuxuu si toos ah u xisaabinayaa totalPrice sababtoo ah pre-save hook)
  await cart.save();
  res.status(200).json(cart);
});

// ------------------------------------------------------------------

// @desc    Ka saarista badeecad Cart-ka
// @route   DELETE /api/cart/:id (id waa Product ID)
// @access  Private
const removeItemFromCart = asyncHandler(async (req, res) => {
  const productIdToRemove = req.params.id;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart-ka user-ka lama helin');
  }

  // Ka shaandhee (filter) item-ka la rabo in laga saaro
  const initialLength = cart.items.length;
  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productIdToRemove
  );
  
  if (cart.items.length === initialLength) {
    res.status(404);
    throw new Error('Badeecadaa lama helin Cart-ka.');
  }

  await cart.save();
  res.json({ message: 'Badeecada si guul ah ayaa looga saaray Cart-ka', cart });
});


// ------------------------------------------------------------------

// @desc    Nadiifinta Cart-ka oo dhan
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (cart) {
    cart.items = [];
    await cart.save();
    res.json({ message: 'Cart-ka si guul ah ayaa loo nadiifiyay', cart });
  } else {
    res.status(404);
    throw new Error('Cart-ka user-ka lama helin');
  }
});
const updateCartItem = asyncHandler(async (req, res) => {
  const productId = req.params.id;
  const { quantity } = req.body;

  if (!quantity || quantity <= 0) {
    res.status(400);
    throw new Error('Fadlan qor tirada (quantity) saxda ah.');
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart-ka user-ka lama helin');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (itemIndex > -1) {
    const currentItem = cart.items[itemIndex];
    currentItem.quantity = quantity;

    // Hubi stock-ga:
    const product = await Product.findById(productId);
    if (!product || currentItem.quantity > product.stock) {
      res.status(400);
      throw new Error(`Tirada aad rabto waxay ka badan tahay stock-ga (Waxa jira ${product ? product.stock : 0} kaliya).`);
    }

    await cart.save();
    res.status(200).json(cart);
  } else {
    res.status(404);
    throw new Error('Badeecadaa lama helin Cart-ka.');
  }
});

module.exports = {
  getUserCart,
  addItemToCart,
  removeItemFromCart,
  clearCart,
  updateCartItem
};