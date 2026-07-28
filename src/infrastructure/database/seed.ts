import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { CategoryModel } from './schemas/CategorySchema.js';

dotenv.config();

const initialCategories = [
  { name: 'Marriage Venue', slug: 'marriage-venue', description: 'Banquet halls and wedding lawns' },
  { name: 'Hotel', slug: 'hotel', description: 'Hotels and stay accommodations' },
  { name: 'Caterer', slug: 'caterer', description: 'Food and catering services' },
  { name: 'Cameraman', slug: 'cameraman', description: 'Photography and videography' },
  { name: 'DJ & Sound', slug: 'dj-sound', description: 'Music, DJ, and lighting services' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/event-booking');
    console.log('Connected to DB for seeding...');

    for (const cat of initialCategories) {
      await CategoryModel.updateOne({ slug: cat.slug }, cat, { upsert: true });
    }

    console.log('Categories seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();