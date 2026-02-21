import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required']
  },
  credits: {
    type: Number,
    default: 0 // Number of credits involved in transaction
  },
  type: {
    type: String,
    enum: {
      values: ['CreditPurchase', 'LessonDeduction', 'CoachPayout', 'Refund', 'Bonus', 'CoachDeposit'],
      message: '{VALUE} is not a valid transaction type'
    },
    required: [true, 'Transaction type is required']
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  // Reference to related lesson (for LessonDeduction or CoachPayout)
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  // Payment provider details
  paymentDetails: {
    provider: {
      type: String,
      enum: ['Stripe', 'PayPal', 'Manual', 'System']
    },
    transactionId: String,
    paymentMethod: String, // 'card', 'bank_transfer', etc.
    last4: String // Last 4 digits of card if applicable
  },
  // For coach payouts
  payoutDetails: {
    bankAccount: String,
    payoutMethod: String,
    processedAt: Date
  },
  // Balance snapshot at time of transaction
  balanceBefore: {
    type: Number,
    default: 0
  },
  balanceAfter: {
    type: Number,
    default: 0
  },
  // Metadata for additional info
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ lessonId: 1 });

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  const sign = ['CreditPurchase', 'Bonus', 'Refund', 'CoachPayout'].includes(this.type) ? '+' : '-';
  return `${sign}$${Math.abs(this.amount).toFixed(2)}`;
});

// Static method to get user transaction history
transactionSchema.statics.getUserHistory = function(userId, options = {}) {
  const { limit = 20, skip = 0, type } = options;
  
  const query = { userId };
  if (type) query.type = type;
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('lessonId', 'startTime language');
};

// Static method to calculate total earnings for a coach
transactionSchema.statics.getCoachEarnings = async function(coachId, startDate, endDate) {
  const match = {
    userId: new mongoose.Types.ObjectId(coachId),
    type: 'CoachPayout',
    status: 'Completed'
  };
  
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }
  
  const result = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: '$amount' },
        totalTransactions: { $sum: 1 }
      }
    }
  ]);
  
  return result[0] || { totalEarnings: 0, totalTransactions: 0 };
};

// Static method to get monthly summary
transactionSchema.statics.getMonthlySummary = async function(userId, year, month) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);
  
  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'Completed'
      }
    },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);
};

// Instance method to mark as completed
transactionSchema.methods.complete = async function() {
  this.status = 'Completed';
  return this.save();
};

// Instance method to refund
transactionSchema.methods.refund = async function(reason) {
  this.status = 'Refunded';
  this.metadata = {
    ...this.metadata,
    refundReason: reason,
    refundedAt: new Date()
  };
  return this.save();
};

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
