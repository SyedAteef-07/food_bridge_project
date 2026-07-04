const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const token = req.header('Authorization')?.split(' ')[1]; // Extract token from header
  if (!token) return res.status(401).json({ msg: 'Access Denied: Missing Security Token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user; // Save user data to the request object
    next(); // Move to the next function
  } catch (err) {
    res.status(401).json({ msg: 'Token is invalid or expired.' });
  }
};