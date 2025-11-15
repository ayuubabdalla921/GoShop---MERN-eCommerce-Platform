const admin = (req, res, next) => {
  // Waxaanu isticmaalaynaa req.user oo laga helay authMiddleware-ka (protect)
  if (req.user && req.user.role === 'admin') {
    next(); // Waa admin, u gudub Controller-ka
  } else {
    // Ma jiro user ama role-kiisu ma ahan admin
    return res.status(403).json({ message: 'Lama oggola, kaliya Admin ayaa sameyn kara' });
  }
};

module.exports = admin;