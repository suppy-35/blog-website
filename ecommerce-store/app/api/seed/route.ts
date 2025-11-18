import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import ProductModel from '@/models/Product';

const sampleProducts = [
  {
    name: 'Premium Wireless Headphones',
    description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.',
    price: 199.99,
    originalPrice: 299.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 50,
    rating: 4.5,
    reviewCount: 128,
    variants: {
      colors: ['Black', 'Silver', 'Blue'],
    },
    tags: ['wireless', 'audio', 'premium'],
    featured: true,
  },
  {
    name: 'Smart Watch Pro',
    description: 'Advanced smartwatch with fitness tracking, heart rate monitor, and GPS. Stay connected and healthy.',
    price: 349.99,
    originalPrice: 449.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 35,
    rating: 4.7,
    reviewCount: 256,
    variants: {
      colors: ['Black', 'Rose Gold', 'Silver'],
      sizes: ['40mm', '44mm'],
    },
    tags: ['smartwatch', 'fitness', 'tech'],
    featured: true,
  },
  {
    name: 'Designer Leather Backpack',
    description: 'Stylish and durable leather backpack with laptop compartment. Perfect for work and travel.',
    price: 129.99,
    originalPrice: 179.99,
    category: 'Fashion',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 45,
    rating: 4.3,
    reviewCount: 89,
    variants: {
      colors: ['Brown', 'Black', 'Tan'],
    },
    tags: ['backpack', 'leather', 'fashion'],
    featured: false,
  },
  {
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable and eco-friendly organic cotton t-shirt. Available in multiple colors and sizes.',
    price: 29.99,
    category: 'Fashion',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 120,
    rating: 4.6,
    reviewCount: 342,
    variants: {
      colors: ['White', 'Black', 'Navy', 'Gray'],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    },
    tags: ['organic', 'cotton', 'casual'],
    featured: false,
  },
  {
    name: 'Professional Camera Kit',
    description: 'Complete camera kit with lens, tripod, and accessories. Perfect for photography enthusiasts.',
    price: 899.99,
    originalPrice: 1199.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 15,
    rating: 4.8,
    reviewCount: 167,
    tags: ['camera', 'photography', 'professional'],
    featured: true,
  },
  {
    name: 'Yoga Mat Premium',
    description: 'Extra thick yoga mat with carrying strap. Non-slip surface for all types of yoga and exercises.',
    price: 49.99,
    originalPrice: 69.99,
    category: 'Sports',
    images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 80,
    rating: 4.4,
    reviewCount: 203,
    variants: {
      colors: ['Purple', 'Blue', 'Pink', 'Black'],
    },
    tags: ['yoga', 'fitness', 'exercise'],
    featured: false,
  },
  {
    name: 'Stainless Steel Water Bottle',
    description: 'Insulated water bottle keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and eco-friendly.',
    price: 34.99,
    category: 'Sports',
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 150,
    rating: 4.7,
    reviewCount: 421,
    variants: {
      colors: ['Silver', 'Black', 'Blue', 'Pink'],
      sizes: ['500ml', '750ml', '1L'],
    },
    tags: ['water bottle', 'insulated', 'eco-friendly'],
    featured: false,
  },
  {
    name: 'Wireless Gaming Mouse',
    description: 'High-precision wireless gaming mouse with RGB lighting and programmable buttons.',
    price: 79.99,
    originalPrice: 99.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 60,
    rating: 4.6,
    reviewCount: 189,
    variants: {
      colors: ['Black', 'White'],
    },
    tags: ['gaming', 'mouse', 'wireless'],
    featured: false,
  },
  {
    name: 'Minimalist Desk Lamp',
    description: 'Modern LED desk lamp with adjustable brightness and color temperature. USB charging port included.',
    price: 59.99,
    category: 'Home',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 70,
    rating: 4.5,
    reviewCount: 156,
    variants: {
      colors: ['White', 'Black', 'Silver'],
    },
    tags: ['lamp', 'desk', 'LED'],
    featured: false,
  },
  {
    name: 'Ceramic Coffee Mug Set',
    description: 'Set of 4 handcrafted ceramic coffee mugs. Microwave and dishwasher safe.',
    price: 39.99,
    category: 'Home',
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 90,
    rating: 4.3,
    reviewCount: 234,
    variants: {
      colors: ['White', 'Blue', 'Gray', 'Mixed'],
    },
    tags: ['mug', 'ceramic', 'coffee'],
    featured: false,
  },
  {
    name: 'Running Shoes Pro',
    description: 'Lightweight running shoes with advanced cushioning and breathable mesh upper.',
    price: 119.99,
    originalPrice: 159.99,
    category: 'Sports',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 55,
    rating: 4.7,
    reviewCount: 312,
    variants: {
      colors: ['Black', 'White', 'Blue', 'Red'],
      sizes: ['7', '8', '9', '10', '11', '12'],
    },
    tags: ['running', 'shoes', 'sports'],
    featured: true,
  },
  {
    name: 'Portable Bluetooth Speaker',
    description: 'Waterproof portable speaker with 360-degree sound and 20-hour battery life.',
    price: 89.99,
    originalPrice: 129.99,
    category: 'Electronics',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop'],
    inStock: true,
    stockQuantity: 75,
    rating: 4.6,
    reviewCount: 278,
    variants: {
      colors: ['Black', 'Blue', 'Red', 'Green'],
    },
    tags: ['speaker', 'bluetooth', 'portable'],
    featured: false,
  },
];

export async function POST() {
  try {
    await connectDB();

    await ProductModel.deleteMany({});

    const products = await ProductModel.insertMany(sampleProducts);

    return NextResponse.json({
      message: 'Database seeded successfully',
      count: products.length,
      products,
    });
  } catch (error) {
    console.error('Error seeding database:', error);
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 });
  }
}
