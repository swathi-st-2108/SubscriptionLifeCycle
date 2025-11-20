const jwt = require('jsonwebtoken');
const { ERROR_MESSAGES } = require('../utils/constants');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      const error = new Error(ERROR_MESSAGES.MISSING_TOKEN);
      error.status = 401;
      throw error;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    error.status = error.status || 401;
    error.message = error.message || ERROR_MESSAGES.INVALID_TOKEN;
    next(error);
  }
};

module.exports = authMiddleware;