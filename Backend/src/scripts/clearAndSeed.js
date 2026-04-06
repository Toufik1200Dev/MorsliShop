const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const Order = require('../models/Order');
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
  {
    Product_name: 'Chaussures de Football Nike',
    Product_desctiption: 'Chaussures de football professionnelles Nike, semelle en crampons pour une meilleure adhérence.',
    Product_price: 15000,
    Product_img: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    ],
    Product_category: 'Football > Chaussures',
    Product_sizes: ['40', '41', '42', '43', '44', '45'],
    Product_color: ['Black', 'White', 'rgba(255, 0, 0, 1)'],
    delivery_type: 'standard',
    delivery_price: 800,
    bulk_prices: {
      qty_2: 28000,
      qty_3: 40000,
      qty_4: 52000,
      qty_5: 65000,
    },
    stock: 25,
  },
  {
    Product_name: 'Protège-dents de Boxe',
    Product_desctiption: 'Protège-dents professionnel pour boxe et sports de combat, protection dentaire optimale.',
    Product_price: 2000,
    Product_img: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500',
    ],
    Product_category: 'Sport de Combat > Accessoires',
    Product_sizes: ['Taille Unique'],
    Product_color: ['Clear', 'rgba(255, 255, 255, 0.9)'],
    delivery_type: 'gratuite',
    delivery_price: 0,
    bulk_prices: {
      qty_2: 3800,
      qty_3: 5500,
      qty_4: 7200,
      qty_5: 9000,
    },
    stock: 100,
  },
];

// Test orders data
const testOrders = [
  {
    clientName: 'Ahmed Benali',
    email: 'ahmed.benali@example.com',
    phone: '0555123456',
    address: '123 Rue de la République',
    city: 'Alger Centre',
    wilaya: 'Alger',
    items: [
      {
        productId: null, // Will be set after products are created
        productName: 'Maillot de Football Adidas',
        quantity: 1,
        price: 4500,
        size: 'M',
        color: 'Blue',
      },
      {
        productId: null,
        productName: 'Maillot de Football Adidas',
        quantity: 1,
        price: 4500,
        size: 'L',
        color: 'Red',
      },
    ],
    subtotal: 9000,
    deliveryPrice: 500,
    total: 9500,
    deliveryType: 'bureau',
    status: 'pending',
  },
  {
    clientName: 'Fatima Zohra',
    email: 'fatima.zohra@example.com',
    phone: '0555987654',
    address: '456 Avenue des Martyrs',
    city: 'Oran',
    wilaya: 'Oran',
    items: [
      {
        productId: null,
        productName: 'Gants de Boxe Professionnels',
        quantity: 1,
        price: 8000,
        size: '12oz',
        color: 'Black',
      },
      {
        productId: null,
        productName: 'Protège-dents de Boxe',
        quantity: 2,
        price: 2000,
        size: 'Taille Unique',
        color: 'Clear',
      },
    ],
    subtotal: 12000,
    deliveryPrice: 0,
    total: 12000,
    deliveryType: 'domicile',
    status: 'confirmed',
  },
  {
    clientName: 'Mohamed Amine',
    email: 'mohamed.amine@example.com',
    phone: '0555112233',
    address: '789 Boulevard de la Victoire',
    city: 'Constantine',
    wilaya: 'Constantine',
    items: [
      {
        productId: null,
        productName: 'Haltères Ajustables 20kg',
        quantity: 1,
        price: 12000,
        size: '20kg',
        color: 'Black',
      },
    ],
    subtotal: 12000,
    deliveryPrice: 1000,
    total: 13000,
    deliveryType: 'domicile',
    status: 'pending',
  },
];

const clearAndSeed = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Clear all existing data
    console.log('🗑️  Clearing existing products...');
    const deletedProducts = await Product.deleteMany({});
    console.log(`   Deleted ${deletedProducts.deletedCount} products`);

    console.log('🗑️  Clearing existing orders...');
    const deletedOrders = await Order.deleteMany({});
    console.log(`   Deleted ${deletedOrders.deletedCount} orders`);

    // Insert dummy products
    console.log('📦 Inserting new products...');
    const products = await Product.insertMany(dummyProducts);
    console.log(`✅ Successfully seeded ${products.length} products:`);
    
    products.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.Product_name} - ${product.Product_category}`);
    });

    // Create test orders with product IDs
    console.log('\n📋 Creating test orders...');
    const ordersWithIds = testOrders.map(order => ({
      ...order,
      items: order.items.map(item => {
        // Find the product by name
        const product = products.find(p => p.Product_name === item.productName);
        return {
          ...item,
          productId: product ? product._id : null,
        };
      }),
    }));

    const orders = await Order.insertMany(ordersWithIds);
    console.log(`✅ Successfully created ${orders.length} test orders:`);
    
    orders.forEach((order, index) => {
      console.log(`   ${index + 1}. ${order.clientName} - ${order.items.length} item(s) - ${order.status}`);
    });

    console.log('\n✅ Database cleared and seeded successfully!');
    console.log(`   Products: ${products.length}`);
    console.log(`   Orders: ${orders.length}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing and seeding database:', error);
    process.exit(1);
  }
};

// Run the function
clearAndSeed();

