const { ERROR_MESSAGES } = require('../utils/constants');

const roleGuard = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error(ERROR_MESSAGES.UNAUTHORIZED);
      error.status = 401;
      return next(error);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const error = new Error(ERROR_MESSAGES.FORBIDDEN);
      error.status = 403;
      return next(error);
    }

    next();
  };
};

module.exports = roleGuard;