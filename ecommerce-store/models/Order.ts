import mongoose, { Schema, Model } from 'mongoose';
import { Order } from '@/types';

const OrderSchema = new Schema<Order>({
  userId: { type: String, required: true },
  items: [{
    product: { type: Schema.Types.Mixed, required: true },
    quantity: { type: Number, required: true },
    selectedSize: { type: String },
    selectedColor: { type: String },
  }],
  totalAmount: { type: Number, required: true },
  shippingAddress: {
    fullName: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
  },
  paymentMethod: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now },
});

const OrderModel: Model<Order> = mongoose.models.Order || mongoose.model<Order>('Order', OrderSchema);

export default OrderModel;
