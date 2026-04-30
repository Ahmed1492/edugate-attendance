import dotenv from 'dotenv';
import connectDB from '../../db/connection.js';
import { seedDatabase } from './seedData.js';

dotenv.config();

const runSeed = async () => {
  try {
    await connectDB();
    const stats = await seedDatabase();

    console.log('\n📊 Seeding Statistics:');
    console.log(`   Admin/Prof Accounts: ${stats.adminProfAccounts}`);
    console.log(`   Professors: ${stats.professors}`);
    console.log(`   Courses: ${stats.courses}`);
    console.log(`   Groups: ${stats.groups}`);
    console.log(`   Student Accounts: ${stats.studentAccounts}`);
    console.log(`   Students: ${stats.students}`);

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

runSeed();
