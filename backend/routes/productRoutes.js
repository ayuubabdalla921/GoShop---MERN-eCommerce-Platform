const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const protect = require('../middlewares/authMiddleware');
const admin = require('../middlewares/adminMiddleware');
const upload = require('../middlewares/uploadMiddleware'); // Multer

// ----------------------------------------------------
// ROUTES-ka CLIENT-ga (Qof kastaa wuu arki karaa)
// ----------------------------------------------------

// Helista dhammaan badeecadaha
// GET /api/products
router.get('/', getProducts);

// Helista badeecad gaar ah
// GET /api/products/:id
router.get('/:id', getProductById);


// ----------------------------------------------------
// ROUTES-ka ADMIN-ka (Kaliyah Admin ayaa sameyn kara)
// ----------------------------------------------------

// Abuurista badeecad cusub
// POST /api/products
// Waxaanu isticmaalaynaa protect & admin, ka dibna Multer si loo keydiyo sawirka
// upload.single('image') - 'image' waa magaca field-ka sawirka ee foomka frontend-ka
router.post(
  '/', 
  protect, 
  admin, 
  upload.single('image'), 
  createProduct
);

// Update-gareynta badeecad jirta
// PUT /api/products/:id
router.put('/:id', protect, admin, upload.single('image'), updateProduct);

// Tirtirista badeecad
// DELETE /api/products/:id
router.delete('/:id', protect, admin, deleteProduct);


module.exports = router;