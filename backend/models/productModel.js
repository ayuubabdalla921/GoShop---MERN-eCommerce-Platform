const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
      unique: true
    },
    description: {
      type: String,
      required: [true, 'Please provide product description'],
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      default: 0
    },
    category: {
      type: String,
      required: [true, 'Please provide product category (e.g., Laptops, Phones)'],
    },
    stock: {
      type: Number,
      required: [true, 'Please provide product stock quantity'],
      default: 0,
      min: [0, 'Stock cannot be negative']
    },
    imageUrl: {
      type: String,
      // Tani waa link-ga sawirka, oo ka imaanaya Multer (tusaale: "uploads/1234567-image.jpg")
      required: [true, 'Please provide product image URL']
    },
  },
  {
    timestamps: true
  }
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;