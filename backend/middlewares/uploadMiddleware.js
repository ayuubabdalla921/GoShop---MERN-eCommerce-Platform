const multer = require('multer');
const path = require('path');

const limits = { fileSize: 3 * 1024 * 1024 }; // 3MB per file

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) cb(null, true);
  else cb(new Error('Only image files (jpg, jpeg, png, webp) are allowed'));
};

const storage = multer.diskStorage({
  // path.join(__dirname, '..', 'uploads') waa sax si loo helo xididka /uploads folder
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')), 
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

// Kani waa kaliya module.exports ee loo baahan yahay
module.exports = multer({ storage, fileFilter, limits });