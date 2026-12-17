// Run with: npm run seed
// Loads the products from DummyJSON and creates the admin user.
import 'dotenv/config';
import mongoose from 'mongoose';
import { syncProducts } from './seedProducts.js';
import { seedAdmin } from './seedAdmin.js';

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set in server/.env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`);

  const products = await syncProducts();
  console.log(
    `Products: ${products.created} created, ${products.updated} updated (${products.total} from DummyJSON)`
  );

  const admin = await seedAdmin();
  console.log(`Admin user: ${admin.status}`);
};

run()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
