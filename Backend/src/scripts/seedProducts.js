const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const connectDB = require('../config/database');

// Load environment variables
dotenv.config();

// Dummy products data
const dummyProducts = [
  {
    Product_name: 'Maillot de Football Adidas',
    Product_desctiption: 'Maillot de football officiel Adidas, qualité premium, disponible en plusieurs tailles et couleurs.',
    Product_price: 4500,
    Product_img: [
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500',
      'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500',
    ],
    Product_category: 'Football > Maillots',
    Product_sizes: ['S', 'M', 'L', 'XL'],
    Product_color: ['Red', 'Blue', 'White', 'rgba(0, 0, 0, 1)'],
    delivery_type: 'standard',
    delivery_price: 500,
    bulk_prices: {
      qty_2: 8500,
      qty_3: 12000,
      qty_4: 16000,
      qty_5: 20000,
    },
    stock: 50,
  },
  {
    Product_name: 'Gants de Boxe Professionnels',
    Product_desctiption: 'Gants de boxe professionnels en cuir véritable, rembourrage dense pour une protection optimale.',
    Product_price: 8000,
    Product_img: [
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500',
    ],
    Product_category: 'Sport de Combat > Équipements',
    Product_sizes: ['10oz', '12oz', '14oz', '16oz'],
    Product_color: ['Black', 'Red', 'rgba(255, 215, 0, 1)'],
    delivery_type: 'gratuite',
    delivery_price: 0,
    bulk_prices: {
      qty_2: 15000,
      qty_3: 22000,
      qty_4: null,
      qty_5: null,
    },
    stock: 30,
  },
  {
    Product_name: 'Haltères Ajustables 20kg',
    Product_desctiption: 'Haltères ajustables en fonte, barres chromées, idéales pour la musculation à domicile.',
    Product_price: 12000,
    Product_img: [
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500',
      'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=500',
    ],
    Product_category: 'Gym > Poids et Haltères',
    Product_sizes: ['10kg', '15kg', '20kg', '25kg'],
    Product_color: ['Black', 'Gray', 'rgba(192, 192, 192, 1)'],
    delivery_type: 'personnalisé',
    delivery_price: null,
    bulk_prices: {
      qty_2: 23000,
      qty_3: 34000,
      qty_4: 45000,
      qty_5: 55000,
    },
    stock: 15,
  },
];

const seedProducts = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Clear existing products (optional - comment out if you want to keep existing data)
    // await Product.deleteMany({});
    // console.log('🗑️  Cleared existing products');

    // Insert dummy products
    const products = await Product.insertMany(dummyProducts);
    console.log(`✅ Successfully seeded ${products.length} products:`);
    
    products.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.Product_name} - ${product.Product_category}`);
    });

    console.log('\n✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  }
};

// Run the seed function
seedProducts();

