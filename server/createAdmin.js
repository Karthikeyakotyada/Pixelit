require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

dns.setServers(['8.8.8.8', '8.8.4.4']);

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected successfully');

        const username = 'admin';        // change this if you like
        const plainPassword = 'ChangeThisPassword123'; // change this before running!

        const passwordHash = await bcrypt.hash('pixelitkluweb', 10);

        const admin = await Admin.findOneAndUpdate(
            { username },
            { username, passwordHash },
            { upsert: true, new: true }
        );

        console.log('Admin account ready:', admin.username);
    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();