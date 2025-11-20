const mongoose = require('mongoose');
const { SUBSCRIPTION_STATUS, BILLING_CYCLES } = require('../utils/constants');

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'userId is required'],
      index: true
    },
    itemIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        required: true
      }
    ],
    status: {
      type: String,
      enum: Object.values(SUBSCRIPTION_STATUS),
      default: SUBSCRIPTION_STATUS.ACTIVE,
      required: true
    },
    billingCycle: {
      type: String,
      enum: Object.values(BILLING_CYCLES),
      required: [true, 'billingCycle is required']
    },
    rewardPoints: {
      type: Number,
      default: 0,
      min: 0
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    nextBillingDate: {
      type: Date,
      required: true
    },
    cancelledDate: Date,
    pausedDate: Date
  },
  {
    timestamps: true,
    collection: 'subscriptions'
  }
);

// Index for efficient queries
subscriptionSchema.index({ userId: 1, status: 1 });

// Instance method to pause subscription
subscriptionSchema.methods.pause = function () {
  if (this.status !== SUBSCRIPTION_STATUS.ACTIVE) {
    throw new Error('Only active subscriptions can be paused');
  }
  this.status = SUBSCRIPTION_STATUS.PAUSED;
  this.pausedDate = new Date();
};

// Instance method to resume subscription
subscriptionSchema.methods.resume = function () {
  if (this.status !== SUBSCRIPTION_STATUS.PAUSED) {
    throw new Error('Only paused subscriptions can be resumed');
  }
  this.status = SUBSCRIPTION_STATUS.ACTIVE;
  this.pausedDate = null;
};

// Instance method to cancel subscription
subscriptionSchema.methods.cancel = function () {
  if (this.status === SUBSCRIPTION_STATUS.CANCELLED) {
    throw new Error('Subscription is already cancelled');
  }
  this.status = SUBSCRIPTION_STATUS.CANCELLED;
  this.cancelledDate = new Date();
};

const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = Subscription;