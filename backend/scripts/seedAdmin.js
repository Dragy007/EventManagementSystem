const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config(); // Load environment variables

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Define our initial admin credentials
    const adminEmail = 'admin@eventmanager.com';
    const adminPassword = 'adminpassword123';

    // Check if the admin already exists
    const adminExists = await User.findOne({ email: adminEmail });

    if (adminExists) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    // Create the admin user
    const adminUser = new User({
      name: 'System Admin',
      email: adminEmail,
      password: adminPassword, // This will be automatically hashed by the pre-save hook in User model
      role: 'ADMIN',
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
