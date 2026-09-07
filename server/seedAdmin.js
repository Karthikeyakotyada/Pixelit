require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const dns = require('dns');
try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch(e) {}
if (dns.setDefaultResultOrder) dns.setDefaultResultOrder('ipv4first');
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

    // Target admin credentials
    const targetUsername = 'Pixelit';
    const targetPassword = 'Pix90';

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(targetPassword, salt);

    // Upsert the admin user
    const admin = await Admin.findOneAndUpdate(
      { $or: [{ username: 'Pixelit' }, { username: 'admin' }] },
      { username: targetUsername, passwordHash: passwordHash, role: 'admin' },
      { upsert: true, new: true }
    );

    console.log('Successfully configured admin user:');
    console.log('Username: Pixelit');
    console.log('Password: Pix90');
  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    mongoose.connection.close();
    process.exit(0);
  }
};

seedAdmin();
