import mongoose, { Schema, Model } from 'mongoose';
import { Product } from '@/types';

const ProductSchema = new Schema<Product>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, required: true },
  images: [{ type: String }],
  inStock: { type: Boolean, default: true },
  stockQuantity: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  variants: {
    sizes: [{ type: String }],
    colors: [{ type: String }],
  },
  tags: [{ type: String }],
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const ProductModel: Model<Product> = mongoose.models.Product || mongoose.model<Product>('Product', ProductSchema);

export default ProductModel;
