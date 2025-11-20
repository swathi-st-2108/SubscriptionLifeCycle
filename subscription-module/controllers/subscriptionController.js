const Subscription = require('../models/Subscription');
const { ERROR_MESSAGES, BILLING_CYCLES } = require('../utils/constants');
const mongoose = require('mongoose');

// Helper function to calculate next billing date
const calculateNextBillingDate = (billingCycle) => {
  const today = new Date();
  const cycles = {
    Weekly: 7,
    Monthly: 30,
    Quarterly: 90,
    Yearly: 365
  };
  const days = cycles[billingCycle] || 30;
  return new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
};

// Create subscription (User & Admin only)
exports.createSubscription = async (req, res, next) => {
  try {
    const { itemIds, billingCycle } = req.body;

    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      const error = new Error('itemIds must be a non-empty array');
      error.status = 400;
      throw error;
    }

    if (!Object.values(BILLING_CYCLES).includes(billingCycle)) {
      const error = new Error(`billingCycle must be one of: ${Object.values(BILLING_CYCLES).join(', ')}`);
      error.status = 400;
      throw error;
    }

    // Validate ObjectIds
    const validItemIds = itemIds.every(id => mongoose.Types.ObjectId.isValid(id));
    if (!validItemIds) {
      const error = new Error('All itemIds must be valid MongoDB ObjectIds');
      error.status = 400;
      throw error;
    }

    const userId = req.user.id;

    // Check if user already has an active subscription
    const existingSubscription = await Subscription.findOne({
      userId,
      status: 'Active'
    });

    if (existingSubscription) {
      const error = new Error(ERROR_MESSAGES.DUPLICATE_SUBSCRIPTION);
      error.status = 400;
      throw error;
    }

    const subscription = new Subscription({
      userId,
      itemIds,
      billingCycle,
      nextBillingDate: calculateNextBillingDate(billingCycle),
      rewardPoints: 0
    });

    await subscription.save();

    res.status(201).json({
      success: true,
      message: 'Subscription created successfully',
      data: subscription
    });
  } catch (error) {
    next(error);
  }
};

// Get all subscriptions (Admin only)
exports.getAllSubscriptions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;

    const subscriptions = await Subscription.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Subscription.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: subscriptions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get user's own subscriptions
exports.getMySubscriptions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const filter = { userId };
    if (status) filter.status = status;

    const subscriptions = await Subscription.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: subscriptions
    });
  } catch (error) {
    next(error);
  }
};

// Get subscription by ID (Admin or owner)
exports.getSubscriptionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid subscription ID');
      error.status = 400;
      throw error;
    }

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.status = 404;
      throw error;
    }

    // Check ownership
    if (req.user.role !== 'Admin' && subscription.userId.toString() !== req.user.id) {
      const error = new Error(ERROR_MESSAGES.FORBIDDEN);
      error.status = 403;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: subscription
    });
  } catch (error) {
    next(error);
  }
};

// Update subscription (Pause/Resume/Cancel)
exports.updateSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid subscription ID');
      error.status = 400;
      throw error;
    }

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.status = 404;
      throw error;
    }

    // Check ownership
    if (req.user.role !== 'Admin' && subscription.userId.toString() !== req.user.id) {
      const error = new Error(ERROR_MESSAGES.FORBIDDEN);
      error.status = 403;
      throw error;
    }

    if (!action || !['pause', 'resume', 'cancel', 'renew'].includes(action)) {
      const error = new Error('action must be one of: pause, resume, cancel, renew');
      error.status = 400;
      throw error;
    }

    switch (action) {
      case 'pause':
        subscription.pause();
        break;
      case 'resume':
        subscription.resume();
        break;
      case 'cancel':
        subscription.cancel();
        break;
      case 'renew':
        subscription.status = 'Active';
        subscription.nextBillingDate = calculateNextBillingDate(subscription.billingCycle);
        subscription.cancelledDate = null;
        subscription.pausedDate = null;
        break;
    }

    await subscription.save();

    res.status(200).json({
      success: true,
      message: `Subscription ${action}ed successfully`,
      data: subscription
    });
  } catch (error) {
    next(error);
  }
};

// Update subscription details (Admin only)
exports.updateSubscriptionDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { itemIds, billingCycle, rewardPoints } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid subscription ID');
      error.status = 400;
      throw error;
    }

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.status = 404;
      throw error;
    }

    if (itemIds) {
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        const error = new Error('itemIds must be a non-empty array');
        error.status = 400;
        throw error;
      }
      const validItemIds = itemIds.every(id => mongoose.Types.ObjectId.isValid(id));
      if (!validItemIds) {
        const error = new Error('All itemIds must be valid MongoDB ObjectIds');
        error.status = 400;
        throw error;
      }
      subscription.itemIds = itemIds;
    }

    if (billingCycle) {
      if (!Object.values(BILLING_CYCLES).includes(billingCycle)) {
        const error = new Error(`billingCycle must be one of: ${Object.values(BILLING_CYCLES).join(', ')}`);
        error.status = 400;
        throw error;
      }
      subscription.billingCycle = billingCycle;
      subscription.nextBillingDate = calculateNextBillingDate(billingCycle);
    }

    if (rewardPoints !== undefined) {
      if (rewardPoints < 0) {
        const error = new Error('rewardPoints cannot be negative');
        error.status = 400;
        throw error;
      }
      subscription.rewardPoints = rewardPoints;
    }

    await subscription.save();

    res.status(200).json({
      success: true,
      message: 'Subscription updated successfully',
      data: subscription
    });
  } catch (error) {
    next(error);
  }
};

// Delete subscription (Admin only)
exports.deleteSubscription = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid subscription ID');
      error.status = 400;
      throw error;
    }

    const subscription = await Subscription.findByIdAndDelete(id);

    if (!subscription) {
      const error = new Error(ERROR_MESSAGES.NOT_FOUND);
      error.status = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: 'Subscription deleted successfully',
      data: subscription
    });
  } catch (error) {
    next(error);
  }
};