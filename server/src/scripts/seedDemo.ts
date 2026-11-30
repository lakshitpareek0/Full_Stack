import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { User } from '../modules/users/user.model.js';
import { Category } from '../modules/categories/category.model.js';
import { Listing } from '../modules/listings/listing.model.js';
import { Claim } from '../modules/claims/claim.model.js';
import { Conversation } from '../modules/chat/conversation.model.js';
import { Message } from '../modules/chat/message.model.js';
import { Report } from '../modules/reports/report.model.js';

const seedCompleteDemoData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected.');

    // 1. Seed Users
    const hashedPassword = await bcrypt.hash('CampusLoop2026!', 10);
    const adminPassword = await bcrypt.hash('AdminPass123!', 10);

    const admin = await User.findOneAndUpdate(
      { email: 'admin@campusloop.edu' },
      {
        name: 'Campus Administrator',
        email: 'admin@campusloop.edu',
        passwordHash: adminPassword,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
      { upsert: true, new: true },
    );

    const alice = await User.findOneAndUpdate(
      { email: 'alice@campus.edu' },
      {
        name: 'Alice Johnson',
        email: 'alice@campus.edu',
        passwordHash: hashedPassword,
        role: 'STUDENT',
        status: 'ACTIVE',
      },
      { upsert: true, new: true },
    );

    const bob = await User.findOneAndUpdate(
      { email: 'bob@campus.edu' },
      {
        name: 'Bob Smith',
        email: 'bob@campus.edu',
        passwordHash: hashedPassword,
        role: 'STUDENT',
        status: 'ACTIVE',
      },
      { upsert: true, new: true },
    );

    const carol = await User.findOneAndUpdate(
      { email: 'carol@campus.edu' },
      {
        name: 'Carol Davis',
        email: 'carol@campus.edu',
        passwordHash: hashedPassword,
        role: 'STUDENT',
        status: 'ACTIVE',
      },
      { upsert: true, new: true },
    );

    console.log('✅ Demo accounts seeded (Admin + 3 Students)');

    // 2. Seed Categories
    const categoriesData = [
      { name: 'Textbooks & Academics', slug: 'textbooks-academics' },
      { name: 'Electronics & Gadgets', slug: 'electronics-gadgets' },
      { name: 'Dorm & Living', slug: 'dorm-living' },
      { name: 'School Supplies', slug: 'school-supplies' },
    ];

    const categories = [];
    for (const c of categoriesData) {
      const cat = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
      categories.push(cat);
    }

    console.log('✅ Categories seeded');

    // 3. Seed Marketplace Listings
    const listingsData = [
      {
        title: 'Calculus: Early Transcendentals (8th Ed)',
        description: 'Hardcover textbook used for MATH 101/102. Minimal highlighting, all pages intact.',
        price: 45,
        type: 'SELL',
        condition: 'LIKE_NEW',
        status: 'ACTIVE',
        categoryId: categories[0]._id,
        ownerId: alice._id,
        location: 'Science Library',
        images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
      },
      {
        title: 'TI-84 Plus CE Graphing Calculator',
        description: 'Rose gold edition graphing calculator with USB charging cable and slide case.',
        price: 65,
        type: 'SELL',
        condition: 'EXCELLENT',
        status: 'ACTIVE',
        categoryId: categories[1]._id,
        ownerId: bob._id,
        location: 'Engineering Hall',
        images: ['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80'],
      },
      {
        title: 'Desk Lamp with Wireless Phone Charging Base',
        description: 'Moving out of dorm at end of term, giving away functional LED desk lamp.',
        price: 0,
        type: 'FREE',
        condition: 'GOOD',
        status: 'ACTIVE',
        categoryId: categories[2]._id,
        ownerId: carol._id,
        location: 'North Quad Dorms',
        images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'],
      },
      // Lost & Found Items
      {
        title: 'Found: Hydro Flask Water Bottle (Cobalt Blue)',
        description: 'Found left behind in Lecture Hall 101 after CS 201 on Wednesday afternoon. Has unique stickers.',
        price: 0,
        type: 'FOUND',
        condition: 'GOOD',
        status: 'ACTIVE',
        categoryId: categories[2]._id,
        ownerId: alice._id,
        location: 'Lecture Hall 101',
        images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'],
      },
      {
        title: 'Lost: Black Leather Student ID & Card Wallet',
        description: 'Lost between Campus Center and West Dining Hall on Friday evening. Contains student ID card.',
        price: 0,
        type: 'LOST',
        condition: 'GOOD',
        status: 'ACTIVE',
        categoryId: categories[3]._id,
        ownerId: bob._id,
        location: 'Campus Center walkway',
        images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80'],
      },
    ];

    const listings = [];
    for (const item of listingsData) {
      const listing = await Listing.findOneAndUpdate(
        { title: item.title },
        item,
        { upsert: true, new: true },
      );
      listings.push(listing);
    }
    console.log('✅ Marketplace and Lost & Found listings seeded');

    // 4. Seed an Ownership Claim on the Found Hydro Flask
    const foundBottle = listings[3];
    const claim = await Claim.findOneAndUpdate(
      { listingId: foundBottle._id, claimantId: bob._id },
      {
        listingId: foundBottle._id,
        claimantId: bob._id,
        description: 'My name is on the bottom sticker (Bob S.) and it has a slight dent on the rim from dropping it near the gym.',
        status: 'PENDING',
      },
      { upsert: true, new: true },
    );
    console.log('✅ Ownership claim seeded');

    // 5. Seed a Demo Conversation with Messages
    const calcListing = listings[0];
    let conversation = await Conversation.findOne({
      participants: { $all: [bob._id, alice._id] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [bob._id, alice._id],
        listingId: calcListing._id,
        lastMessageAt: new Date(),
      });

      const m1 = await Message.create({
        conversationId: conversation._id,
        senderId: bob._id,
        content: 'Hi Alice! Would you take $40 for the Calculus textbook?',
        readBy: [bob._id, alice._id],
      });

      const m2 = await Message.create({
        conversationId: conversation._id,
        senderId: alice._id,
        content: 'Hey Bob, yes $40 works! Can we meet at the Science Library tomorrow at 2pm?',
        readBy: [alice._id],
      });

      conversation.lastMessage = m2._id as any;
      await conversation.save();
    }
    console.log('✅ Real-time messaging conversation seeded');

    // 6. Seed a Moderation Report
    await Report.findOneAndUpdate(
      { reason: 'Suspicious duplicate item description' },
      {
        reporterId: carol._id,
        targetType: 'LISTING',
        targetId: listings[1]._id,
        reason: 'Suspicious duplicate item description',
        details: 'Review suggested to ensure item matches campus guidelines.',
        status: 'PENDING',
      },
      { upsert: true, new: true },
    );
    console.log('✅ Moderation report seeded');

    console.log('\n======================================================');
    console.log('🎉 CampusLoop Full Platform Demo Seed Complete!');
    console.log('======================================================');
    console.log('Admin Account: admin@campusloop.edu  /  AdminPass123!');
    console.log('Student 1:     alice@campus.edu      /  CampusLoop2026!');
    console.log('Student 2:     bob@campus.edu        /  CampusLoop2026!');
    console.log('Student 3:     carol@campus.edu      /  CampusLoop2026!');
    console.log('======================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed demo failed:', error);
    process.exit(1);
  }
};

seedCompleteDemoData();
