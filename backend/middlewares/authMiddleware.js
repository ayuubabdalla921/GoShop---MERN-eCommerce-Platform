const jwt = require('jsonwebtoken');
const User = require('../models/userModel'); // Soo deji User Model-ka

// Middleware-ka hubinaya in user-ku logged in yahay
const protect = async (req, res, next) => {
  let token;

  // 1. Hubi haddii Token-ku ku jiro Header-ka (tusaale: 'Bearer eyJhbGciOi...')
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Token-ka ka saar 'Bearer '
      token = req.headers.authorization.split(' ')[1];

      // Xaqiiji Token-ka adigoo isticmaalaya JWT SECRET
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // User-ka ka hel Database-ka adigoon password-kiisa soo celinin
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ message: 'User-kaan lama helin' });
      }

      next(); // U gudub Controller-ka xiga

    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Token-ka lama xaqiijin' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Lama oggola, Token lama helin' });
  }
};

module.exports = protect;