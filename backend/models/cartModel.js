const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product', // Ku xidhan Product Model
    required: true
  },
  name: { type: String, required: true },
  imageUrl: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Tiradu waa inaanay ka yarayn 1'],
    default: 1
  }
}, { _id: false }); // Ma u baahnin ID u gaar ah cart item kasta

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Ku xidhan User Model
      required: true,
      unique: true // User kasta wuxuu yeelan karaa hal Cart oo kaliya
    },
    items: [cartItemSchema], // Liiska badeecadaha ku jira Cart-ka
    totalPrice: {
      type: Number,
      required: true,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook si loo xisaabiyoTotalPrice inta aan la keydin
cartSchema.pre('save', function (next) {
  this.totalPrice = this.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  next();
});


const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;