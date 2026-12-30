import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import dns from 'dns';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import User from './models/User.js';
import { sampleProducts, sampleUsers } from './utils/seedData.js';

// Configure public DNS to resolve MongoDB Atlas SRV records reliably
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  /* ignore */
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

/**
 * Seed database with initial products and users
 */
export const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fruico_db';

  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
      console.log(`[Seed] Connected to MongoDB: ${uri}`);
    }

    // 1. Clear existing products and users
    console.log('[Seed] Clearing existing collections...');
    await Product.deleteMany({});
    await User.deleteMany({});

    // 2. Hash user passwords and insert users
    console.log('[Seed] Inserting users...');
    const hashedUsers = await Promise.all(
      sampleUsers.map(async (u) => {
        const passwordHash = await User.hashPassword(u.password);
        return {
          name: u.name,
          email: u.email.toLowerCase().trim(),
          passwordHash,
          role: u.role
        };
      })
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`[Seed] Created ${createdUsers.length} users successfully.`);

    // 3. Insert products
    console.log('[Seed] Inserting products...');
    const createdProducts = await Product.insertMany(sampleProducts);
    console.log(`[Seed] Created ${createdProducts.length} Fruico products successfully.`);

    console.log('\n=========================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY');
    console.log('=========================================');
    console.log('Default Admin Account:');
    console.log('  Email: ranyme.kellakh@ensta.dz');
    console.log('  Password: Password123!');
    console.log('Default Customer Account:');
    console.log('  Email: client@fruico.dz');
    console.log('  Password: Password123!');
    console.log(`Total Products: ${createdProducts.length}`);
    console.log('=========================================\n');

    return { users: createdUsers, products: createdProducts };
  } catch (error) {
    console.error(`[Seed] Error seeding database: ${error.message}`);
    throw error;
  }
};

// If run directly from terminal: `node src/seed.js`
if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async () => {
      await mongoose.disconnect();
      process.exit(1);
    });
}
