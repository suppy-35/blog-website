import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId;
  items: {
    product: mongoose.Types.ObjectId;
    productName: string;
    productImage: string;
    quantity: number;
    price: number;
    variant?: {
      name: string;
      value: string;
      price?: number;
      sku?: string;
    };
  }[];
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  billingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  trackingNumber?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Order must belong to a user']
  },
  items: [{
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    productImage: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    variant: {
      name: String,
      value: String,
      price: Number,
      sku: String
    }
  }],
  shippingAddress: {
    street: {
      type: String,
      required: [true, 'Shipping street address is required']
    },
    city: {
      type: String,
      required: [true, 'Shipping city is required']
    },
    state: {
      type: String,
      required: [true, 'Shipping state is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Shipping zip code is required']
    },
    country: {
      type: String,
      required: [true, 'Shipping country is required'],
      default: 'US'
    }
  },
  billingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: {
      type: String,
      default: 'US'
    }
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['credit_card', 'debit_card', 'paypal', 'stripe', 'bank_transfer', 'cash_on_delivery']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  orderStatus: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal cannot be negative']
  },
  tax: {
    type: Number,
    required: true,
    min: [0, 'Tax cannot be negative'],
    default: 0
  },
  shipping: {
    type: Number,
    required: true,
    min: [0, 'Shipping cost cannot be negative'],
    default: 0
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'Total cannot be negative']
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  }
}, {
  timestamps: true
});

// Indexes for better query performance
OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ orderStatus: 1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ 'items.product': 1 });

// Pre-save middleware to calculate totals
OrderSchema.pre('save', function(next) {
  if (this.isModified('items') || this.isModified('tax') || this.isModified('shipping')) {
    this.subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.total = this.subtotal + this.tax + this.shipping;
  }
  next();
});

// Virtual for order number (formatted ID)
OrderSchema.virtual('orderNumber').get(function() {
  return `ORD-${this._id.toString().slice(-8).toUpperCase()}`;
});

// Virtual for formatted total
OrderSchema.virtual('formattedTotal').get(function() {
  return `$${this.total.toFixed(2)}`;
});

// Method to check if order can be cancelled
OrderSchema.methods.canCancel = function(): boolean {
  return ['pending', 'processing'].includes(this.orderStatus);
};

// Method to check if order can be shipped
OrderSchema.methods.canShip = function(): boolean {
  return this.orderStatus === 'processing' && this.paymentStatus === 'paid';
};

// Method to check if order can be delivered
OrderSchema.methods.canDeliver = function(): boolean {
  return this.orderStatus === 'shipped';
};

// Static method to get orders by status
OrderSchema.statics.getByStatus = function(status: string) {
  return this.find({ orderStatus: status }).populate('user', 'name email').sort({ createdAt: -1 });
};

// Static method to get revenue statistics
OrderSchema.statics.getRevenueStats = async function(startDate?: Date, endDate?: Date) {
  const matchStage = { paymentStatus: 'paid' };
  if (startDate || endDate) {
    matchStage['createdAt'] = {};
    if (startDate) matchStage['createdAt']['$gte'] = startDate;
    if (endDate) matchStage['createdAt']['$lte'] = endDate;
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$total' },
        totalOrders: { $sum: 1 },
        averageOrderValue: { $avg: '$total' }
      }
    }
  ]);
};

export default mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);