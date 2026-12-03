const { verifyToken } = require('../services/authService');

const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const user = token && (await verifyToken(token));
  if (!user) {
    return res.status(401).json({ success: false, message: 'Please sign in to continue.' });
  }
  req.user = user;
  return next();
};

module.exports = { requireAuth };
