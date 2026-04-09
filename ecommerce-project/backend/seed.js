const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium wireless headphones with immersive sound and 20 hours of battery life.',
    price: 2999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    stock: 50,
    rating: 4.5,
    reviewCount: 128,
    discount: 20
  },
  {
    name: 'Smart Watch Pro',
    description: 'Fitness tracking, heart-rate monitoring, and a waterproof design for all-day wear.',
    price: 4999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    stock: 30,
    rating: 4.3,
    reviewCount: 89,
    discount: 15
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes built for workouts and daily movement.',
    price: 3499,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    stock: 100,
    rating: 4.6,
    reviewCount: 256,
    discount: 25
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Soft 100% cotton T-shirt that pairs easily with everyday outfits.',
    price: 599,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
    stock: 200,
    rating: 4.2,
    reviewCount: 412,
    discount: 10
  },
  {
    name: 'Coffee Maker',
    description: 'Automatic espresso and cappuccino machine for smooth, cafe-style coffee at home.',
    price: 8999,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500',
    stock: 25,
    rating: 4.7,
    reviewCount: 67,
    discount: 30
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip yoga mat with soft support and a carry strap for easy transport.',
    price: 1299,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500',
    stock: 80,
    rating: 4.4,
    reviewCount: 178,
    discount: 0
  },
  {
    name: 'Minimal Desk Lamp',
    description: 'Warm ambient desk lamp with an adjustable head and matte finish.',
    price: 2199,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500',
    stock: 42,
    rating: 4.5,
    reviewCount: 93,
    discount: 12
  },
  {
    name: 'Travel Backpack',
    description: 'Water-resistant backpack with laptop sleeve, hidden pockets, and smart storage.',
    price: 2799,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=500',
    stock: 60,
    rating: 4.6,
    reviewCount: 201,
    discount: 18
  }
];

mongoose.connect(
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/ecommerce'
)
  .then(async () => {
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log('Sample products added');
    process.exit();
  })
  .catch((error) => {
    console.log('Error:', error);
    process.exit(1);
  });
