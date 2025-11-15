const asyncHandler = require('express-async-handler');
const path = require('path');
const fs = require('fs');
const Product = require('../models/productModel');

const removeImageIfExists = async (relativePath) => {
  if (!relativePath) return;

  try {
    const fullPath = path.join(__dirname, '..', relativePath);
    await fs.promises.unlink(fullPath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Failed to delete image:', error);
    }
  }
};

const buildImagePath = (filename) =>
  path.posix.join('uploads', filename);

const normalizeImagePath = (value) => {
  if (!value) return value;
  const cleaned = value.replace(/\\/g, '/');
  const uploadsIndex = cleaned.toLowerCase().indexOf('uploads/');
  if (uploadsIndex !== -1) {
    return cleaned.slice(uploadsIndex);
  }
  return cleaned.startsWith('/') ? cleaned.slice(1) : cleaned;
};

const buildPublicImageUrl = (req, value) => {
  const relativePath = normalizeImagePath(value);
  if (!relativePath) {
    return { relative: null, absolute: null };
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return {
    relative: relativePath,
    absolute: `${baseUrl}/${relativePath}`,
  };
};

const formatProductResponse = (product, req) => {
  const item = product.toObject ? product.toObject() : { ...product };
  const { relative, absolute } = buildPublicImageUrl(req, item.imageUrl);
  item.imagePath = relative;
  item.imageUrl = absolute || relative;
  return item;
};

// @desc    Helista dhammaan badeecadaha
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({});
  const formatted = products.map((product) => formatProductResponse(product, req));
  res.json(formatted);
});

// @desc    Helista badeecad gaar ah
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    res.json(formatProductResponse(product, req));
  } else {
    res.status(404);
    throw new Error('Badeecada lama helin');
  }
});

// --- HAWLAHA ADMIN-KA KALIYA ---

// @desc    Abuurista badeecad cusub
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, stock } = req.body;

  if (!name || !description || !category || price === undefined || price === '' || stock === undefined || stock === '') {
    return res.status(400).json({
      message: 'Fadlan dhammaan meelaha buuxi (name, description, price, category, stock)'
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: 'Fadlan sawirka badeecada soo gali'
    });
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    return res.status(400).json({ message: 'Qiimaha badeecada waa inuu noqdaa tiro sax ah' });
  }

  const numericStock = Number(stock);
  if (!Number.isInteger(numericStock) || numericStock < 0) {
    return res.status(400).json({ message: 'Stock-ga waa inuu noqdaa tiro integer ah oo aan ka yarayn eber' });
  }

  const imageUrl = buildImagePath(req.file.filename);

  const product = await Product.create({
    name: name.trim(),
    description: description.trim(),
    price: numericPrice,
    category: category.trim(),
    stock: numericStock,
    imageUrl,
  });

  res.status(201).json(formatProductResponse(product, req));
});

// @desc    Bedelidda xogta badeecad jirta
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { name, description, price, category, stock } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Badeecada lama helin' });
  }

  if (req.file) {
    await removeImageIfExists(product.imageUrl);
    product.imageUrl = buildImagePath(req.file.filename);
  }

  if (name !== undefined) product.name = name.trim();
  if (description !== undefined) product.description = description.trim();
  if (category !== undefined) product.category = category.trim();

  if (price !== undefined && price !== '') {
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Qiimaha badeecada waa inuu noqdaa tiro sax ah' });
    }
    product.price = numericPrice;
  }

  if (stock !== undefined && stock !== '') {
    const numericStock = Number(stock);
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      return res.status(400).json({ message: 'Stock-ga waa inuu noqdaa tiro integer ah oo aan ka yarayn eber' });
    }
    product.stock = numericStock;
  }

  const updatedProduct = await product.save();
  res.json(formatProductResponse(updatedProduct, req));
});

// @desc    Tirtirista badeecad
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await removeImageIfExists(product.imageUrl);
    await Product.deleteOne({ _id: product._id });
    res.json({ message: 'Badeecada si guul ah ayaa loo tirtiray' });
  } else {
    res.status(404);
    throw new Error('Badeecada lama helin');
  }
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
