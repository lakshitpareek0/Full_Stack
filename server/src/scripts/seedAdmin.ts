import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from '../modules/users/user.model.js';
import { env } from '../config/env.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@campusloop.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'CampusAdmin@2026';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Platform Administrator';

export const seedAdmin = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(env.MONGODB_URI);
      console.log('[Seed] Connected to MongoDB for seeding');
    }

    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (existingAdmin) {
      console.log(`[Seed] Administrator account (${ADMIN_EMAIL}) already exists.`);
      return;
    }

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    });

    console.log('====================================================');
    console.log('✅ Admin account seeded successfully:');
    console.log(`   Email:    ${admin.email}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Role:     ${admin.role}`);
    console.log('====================================================');
  } catch (error) {
    console.error('[Seed Error] Failed to seed admin account:', error);
    throw error;
  }
};

// Allow standalone execution
if (process.argv[1]?.includes('seedAdmin')) {
  seedAdmin()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async () => {
      await mongoose.disconnect();
      process.exit(1);
    });
}
