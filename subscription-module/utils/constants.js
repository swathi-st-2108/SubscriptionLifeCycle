const SUBSCRIPTION_STATUS = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  CANCELLED: 'Cancelled'
};

const BILLING_CYCLES = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly'
};

const USER_ROLES = {
  ADMIN: 'Admin',
  USER: 'User',
  VENDOR: 'Vendor'
};

const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'You do not have permission to perform this action',
  NOT_FOUND: 'Subscription not found',
  INVALID_TOKEN: 'Invalid or expired token',
  MISSING_TOKEN: 'Token is missing',
  INVALID_ROLE: 'Invalid user role',
  DUPLICATE_SUBSCRIPTION: 'User already has an active subscription'
};

module.exports = {
  SUBSCRIPTION_STATUS,
  BILLING_CYCLES,
  USER_ROLES,
  ERROR_MESSAGES
};