import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  user: mongoose.Types.ObjectId;
  userName: string;
  product: mongoose.Types.ObjectId;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  isVerified: boolean; // Whether the user actually purchased the product
  helpful: number; // Number of users who found this review helpful
  reported: boolean; // Whether this review has been reported
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema: Schema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Review must belong to a user']
  },
  userName: {
    type: String,
    required: [true, 'User name is required for review'],
    trim: true,
    maxlength: [50, 'User name cannot be more than 50 characters']
  },
  product: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Review must belong to a product']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Review title cannot be more than 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    maxlength: [1000, 'Review comment cannot be more than 1000 characters']
  },
  images: [{
    type: String,
    validate: {
      validator: function(v: string[]) {
        return v.length <= 5; // Maximum 5 images per review
      },
      message: 'A review can have at most 5 images'
    }
  }],
  isVerified: {
    type: Boolean,
    default: false
  },
  helpful: {
    type: Number,
    default: 0,
    min: [0, 'Helpful count cannot be negative']
  },
  reported: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
ReviewSchema.index({ product: 1, createdAt: -1 });
ReviewSchema.index({ user: 1, product: 1 }, { unique: true }); // One review per user per product
ReviewSchema.index({ rating: -1 });
ReviewSchema.index({ isActive: 1 });
ReviewSchema.index({ isVerified: 1 });
ReviewSchema.index({ reported: 1 });

// Compound index for filtering active reviews by product
ReviewSchema.index({ product: 1, isActive: 1, createdAt: -1 });

// Pre-save middleware to validate user hasn't already reviewed this product
ReviewSchema.pre('save', async function(next) {
  if (this.isNew) {
    const existingReview = await mongoose.model('Review').findOne({
      user: this.user,
      product: this.product,
      isActive: true
    });

    if (existingReview) {
      const error = new Error('User has already reviewed this product');
      return next(error);
    }
  }
  next();
});

// Static method to get average rating for a product
ReviewSchema.statics.getAverageRating = async function(productId: string) {
  const result = await this.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        isActive: true
      }
    },
    {
      $group: {
        _id: '$product',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    }
  ]);

  if (result.length === 0) {
    return { averageRating: 0, totalReviews: 0, ratingDistribution: {} };
  }

  const stats = result[0];
  const distribution = [1, 2, 3, 4, 5].reduce((acc, rating) => {
    acc[rating] = stats.ratingDistribution.filter((r: number) => r === rating).length;
    return acc;
  }, {} as Record<number, number>);

  return {
    averageRating: Math.round(stats.averageRating * 10) / 10,
    totalReviews: stats.totalReviews,
    ratingDistribution: distribution
  };
};

// Static method to get reviews for a product with pagination
ReviewSchema.statics.getProductReviews = function(productId: string, page = 1, limit = 10) {
  return this.find({
    product: productId,
    isActive: true
  })
  .populate('user', 'name avatar')
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit);
};

// Method to mark review as helpful
ReviewSchema.methods.markHelpful = function() {
  this.helpful += 1;
  return this.save();
};

// Method to report review
ReviewSchema.methods.report = function() {
  this.reported = true;
  return this.save();
};

// Virtual for formatted date
ReviewSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for rating stars
ReviewSchema.virtual('ratingStars').get(function() {
  return '★'.repeat(this.rating) + '☆'.repeat(5 - this.rating);
});

export default mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);