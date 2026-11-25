import mongoose from 'mongoose';
import { Category } from '../modules/categories/category.model.js';
import { Listing } from '../modules/listings/listing.model.js';
import { User } from '../modules/users/user.model.js';
import { env } from '../config/env.js';

export const seedMarketplace = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(env.MONGODB_URI);
      console.log('[Seed Marketplace] Connected to MongoDB');
    }

    // 1. Seed Categories
    const categoriesToSeed = [
      { name: 'Textbooks & Academics', slug: 'textbooks-academics', description: 'Course books, study notes, guides, and lab coats' },
      { name: 'Electronics & Gadgets', slug: 'electronics-gadgets', description: 'Laptops, calculators, chargers, monitors, and headphones' },
      { name: 'Dorm & Living', slug: 'dorm-living', description: 'Desk lamps, fans, mini-fridges, chairs, and organizers' },
      { name: 'Bikes & Mobility', slug: 'bikes-mobility', description: 'Bicycles, skateboards, helmets, and locks' },
      { name: 'Fashion & Apparel', slug: 'fashion-apparel', description: 'Jackets, university hoodies, sports gear, and backpacks' },
      { name: 'Free & Miscellaneous', slug: 'free-miscellaneous', description: 'Free giveaways, stationery, art supplies, and hobby items' },
    ];

    for (const cat of categoriesToSeed) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    }
    console.log(`[Seed Marketplace] Seeded ${categoriesToSeed.length} standard categories.`);

    // 2. Ensure a student user exists to own sample listings
    let demoOwner = await User.findOne({ role: 'STUDENT' });
    if (!demoOwner) {
      demoOwner = await User.create({
        name: 'Demo Student',
        email: 'demostudent@campus.edu',
        passwordHash: '$2b$10$demoHashPlaceHolderOnlyForSeedTesting123456789',
        role: 'STUDENT',
        status: 'ACTIVE',
      });
    }

    // 3. Seed Sample Listings
    const textbookCat = await Category.findOne({ slug: 'textbooks-academics' });
    const electronicsCat = await Category.findOne({ slug: 'electronics-gadgets' });
    const dormCat = await Category.findOne({ slug: 'dorm-living' });

    const sampleListings = [
      {
        title: 'Introduction to Algorithms (CLRS) 4th Edition',
        description: 'Hardcover textbook in near-mint condition with no highlights or missing pages. Perfect for CS2040.',
        price: 45,
        type: 'SELL',
        categoryId: textbookCat?._id,
        ownerId: demoOwner._id,
        condition: 'LIKE_NEW',
        status: 'ACTIVE',
        location: 'Engineering Hall / Science Library',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'],
      },
      {
        title: 'TI-84 Plus CE Graphing Calculator',
        description: 'Color screen graphing calculator in excellent working order with charging cable included.',
        price: 60,
        type: 'SELL',
        categoryId: electronicsCat?._id,
        ownerId: demoOwner._id,
        condition: 'GOOD',
        status: 'ACTIVE',
        location: 'Student Union Hub',
        images: ['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=600&q=80'],
      },
      {
        title: 'Adjustable LED Study Desk Lamp',
        description: 'Multi-temperature desk lamp with wireless charging pad on the base. Moving out sale!',
        price: 15,
        type: 'SELL',
        categoryId: dormCat?._id,
        ownerId: demoOwner._id,
        condition: 'GOOD',
        status: 'ACTIVE',
        location: 'North Campus Dorms Block B',
        images: ['https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80'],
      },
      {
        title: 'Course Chemistry Molecular Model Kit',
        description: 'Complete 240 piece organic chemistry set for Chem 101. Free for any freshman in need!',
        price: 0,
        type: 'FREE',
        categoryId: textbookCat?._id,
        ownerId: demoOwner._id,
        condition: 'GOOD',
        status: 'ACTIVE',
        location: 'Science Center 3rd Floor',
        images: ['https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80'],
      },
    ];

    for (const listing of sampleListings) {
      if (listing.categoryId) {
        await Listing.findOneAndUpdate(
          { title: listing.title },
          listing,
          { upsert: true, new: true },
        );
      }
    }

    console.log(`[Seed Marketplace] Seeded sample marketplace listings.`);
  } catch (error) {
    console.error('[Seed Error]:', error);
    throw error;
  }
};

if (process.argv[1]?.includes('seedMarketplace')) {
  seedMarketplace()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async () => {
      await mongoose.disconnect();
      process.exit(1);
    });
}
