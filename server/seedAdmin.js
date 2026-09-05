require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const seedAdmin = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI || process.env.DATABASE_URL;
    
    if (!mongoURI) {
      console.error('No MongoDB URI found in environment variables.');
      process.exit(1);
    }

    await mongoose.connect(mongoURI);
    console.log(`Connected to MongoDB at: ${mongoose.connection.name}`);

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (existingAdmin) {
      console.log('Admin user already exists. You can log in with username "admin".');
      process.exit(0);
    }

    // Hash a default password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    // Create the admin user
    const admin = new Admin({
      username: 'admin',
      passwordHash: passwordHash,
      role: 'admin'
    });

    await admin.save();
    console.log('Successfully created default admin user:');
    console.log('Username: admin');
    console.log('Password: admin123');
    
  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
};

seedAdmin();
