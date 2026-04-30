import dotenv from 'dotenv';
import connectDB from './db/connection.js';
import AdminProfAccount from './db/models/AdminProfAccount.model.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await AdminProfAccount.findOne({
      email: 'admin@edugate.com'
    });

    if (existingAdmin) {
      console.log('❌ Admin already exists!');
      console.log('Email: admin@edugate.com');
      process.exit(0);
    }

    // Create new admin
    const admin = new AdminProfAccount({
      name: 'Admin User',
      username: 'admin',
      email: 'admin@edugate.com',
      phoneNumber: '0000000000',
      password: 'admin123',
      role: 'Admin'
    });

    await admin.save();

    console.log('✅ Admin account created successfully!');
    console.log('');
    console.log('Login Credentials:');
    console.log('Email: admin@edugate.com');
    console.log('Password: admin123');
    console.log('');
    console.log('You can now login at http://localhost:3000/login');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();
