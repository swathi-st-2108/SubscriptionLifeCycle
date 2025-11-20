const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleGuard = require('../middleware/roleGuard');
const subscriptionController = require('../controllers/subscriptionController');
const { USER_ROLES } = require('../utils/constants');

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * POST /api/subscriptions
 * Create a new subscription (User & Admin only)
 */
router.post(
  '/',
  roleGuard(USER_ROLES.USER, USER_ROLES.ADMIN),
  subscriptionController.createSubscription
);

/**
 * GET /api/subscriptions
 * Get all subscriptions with filtering (Admin only)
 */
router.get(
  '/',
  roleGuard(USER_ROLES.ADMIN),
  subscriptionController.getAllSubscriptions
);

/**
 * GET /api/subscriptions/my
 * Get user's own subscriptions
 */
router.get(
  '/my',
  roleGuard(USER_ROLES.USER, USER_ROLES.ADMIN),
  subscriptionController.getMySubscriptions
);

/**
 * GET /api/subscriptions/:id
 * Get subscription by ID (Admin or owner)
 */
router.get(
  '/:id',
  roleGuard(USER_ROLES.USER, USER_ROLES.ADMIN),
  subscriptionController.getSubscriptionById
);

/**
 * PUT /api/subscriptions/:id
 * Update subscription status (pause/resume/cancel/renew)
 * Owner or Admin
 */
router.put(
  '/:id',
  roleGuard(USER_ROLES.USER, USER_ROLES.ADMIN),
  subscriptionController.updateSubscription
);

/**
 * PATCH /api/subscriptions/:id
 * Update subscription details (Admin only)
 */
router.patch(
  '/:id',
  roleGuard(USER_ROLES.ADMIN),
  subscriptionController.updateSubscriptionDetails
);

/**
 * DELETE /api/subscriptions/:id
 * Delete subscription (Admin only)
 */
router.delete(
  '/:id',
  roleGuard(USER_ROLES.ADMIN),
  subscriptionController.deleteSubscription
);

module.exports = router;