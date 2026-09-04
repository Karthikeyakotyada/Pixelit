require('dotenv').config();
const mongoose = require('mongoose');
const dns = require('dns');
const EventSettings = require('./models/EventSettings');

dns.setServers(['8.8.8.8', '8.8.4.4']);

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');

    // Empty filter {} means "match any existing settings document" —
    // since there's only ever ONE settings document for the whole event,
    // this creates it the first time and safely updates it every time
    // after that (running this script twice never creates a duplicate).
    const settings = await EventSettings.findOneAndUpdate(
      {},
      {
        eventName: 'Your Event Name',
        eventDescription: 'A short description of the event',
        registrationOpen: true,
        registrationLimit: 400,
        registeredCount: 0,
        feePerMember: 350,
        minTeamSize: 1,
        maxTeamSize: 5,
        upiId: 'yourupi@bank'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log('EventSettings saved:');
    console.log(settings);
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected');
  }
}

seed();