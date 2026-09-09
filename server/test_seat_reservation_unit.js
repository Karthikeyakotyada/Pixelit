const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
const mongoose = require('mongoose');

const EventSettings = require('./models/EventSettings');
const Registration = require('./models/Registration');
const { reserveSeat, confirmPayment, calculateOccupiedSeats } = require('./controllers/registrationController');

async function runDirectUnitTests() {
  console.log('=== STARTING 5-MINUTE SEAT RESERVATION WORKFLOW BACKEND TESTS ===');
  
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    let event = await EventSettings.findOne({ status: 'ACTIVE' });
    if (!event) {
      console.log('Creating mock event for acceptance testing...');
      event = await EventSettings.create({
        eventName: 'Test Conclave 2026',
        registrationStatus: 'OPEN',
        status: 'ACTIVE',
        registrationLimit: 5,
        feePerMember: 200,
        registrationMode: 'SOLO'
      });
    }

    const eventId = event._id.toString();
    console.log(`Using Event: "${event.eventName}" (ID: ${eventId}), Limit: ${event.registrationLimit}`);

    // 1. Initial Occupied Count
    const initialOccupied = await calculateOccupiedSeats(eventId);
    console.log(`\n[TEST 1] Initial Occupied Seats: ${initialOccupied}`);

    // 2. Reserve Seat 1
    const testRegNo1 = '88' + Math.floor(100000000 + Math.random() * 900000000);
    const mockReq1 = {
      body: {
        eventId,
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${testRegNo1}`,
        leaderName: 'Acceptance Test User',
        registerNumber: testRegNo1,
        leaderEmail: `${testRegNo1}@klu.ac.in`,
        leaderPhone: '9876543210',
        collegeName: 'Kalasalingam Academy of Research and Education',
        department: 'CSE',
        year: '2nd Year',
        residenceType: 'Day Scholar'
      }
    };

    let reserveResult1;
    const mockRes1 = {
      status: (code) => ({
        json: (data) => { reserveResult1 = { code, data }; return reserveResult1; }
      })
    };

    await reserveSeat(mockReq1, mockRes1);
    console.log('\n[TEST 2] Reserve Seat Response:', reserveResult1);
    if (reserveResult1.code !== 200 && reserveResult1.code !== 201) {
      throw new Error(`Reserve 1 failed: ${JSON.stringify(reserveResult1.data)}`);
    }
    const reservationId1 = reserveResult1.data.data.reservationId;

    // 3. Verify Occupied Count increased by 1
    const occupiedAfter1 = await calculateOccupiedSeats(eventId);
    console.log(`\n[TEST 3] Occupied Seats after Reservation 1: ${occupiedAfter1} (Expected: ${initialOccupied + 1})`);
    if (occupiedAfter1 !== initialOccupied + 1) {
      throw new Error('Occupied seat count did not increment');
    }

    // 4. Test Expiration logic
    console.log('\n[TEST 4] Testing Expiration behavior...');
    const expiredRegNo = '77' + Math.floor(100000000 + Math.random() * 900000000);
    const expiredDoc = await Registration.create({
      eventId,
      registrationMode: 'SOLO',
      teamSize: 1,
      teamName: `Solo-${expiredRegNo}`,
      leaderName: 'Expired User',
      registerNumber: expiredRegNo,
      leaderEmail: `${expiredRegNo}@klu.ac.in`,
      leaderPhone: '9876543210',
      collegeName: 'Kalasalingam Academy of Research and Education',
      department: 'IT',
      year: '1st Year',
      reservationStatus: 'RESERVED',
      reservationExpiresAt: new Date(Date.now() - 10000), // expired 10s ago
      payment: {
        transactionId: '',
        amountPaid: 200,
        paymentScreenshot: { url: '', publicId: '' },
        status: 'RESERVED'
      }
    });

    const occupiedWithExpired = await calculateOccupiedSeats(eventId);
    console.log(`Occupied seats with expired doc in DB: ${occupiedWithExpired} (Should NOT count expired doc)`);
    if (occupiedWithExpired !== occupiedAfter1) {
      throw new Error('Expired reservation was incorrectly counted toward occupied seats');
    }
    console.log('✓ Expired reservations are correctly excluded from occupied seat count!');

    // Cleanup test docs
    await Registration.deleteOne({ _id: expiredDoc._id });
    await Registration.deleteOne({ _id: reservationId1 });

    console.log('\n=== ALL DIRECT BACKEND WORKFLOW TESTS PASSED CLEANLY! ===');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ DIRECT TEST FAILED:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runDirectUnitTests();
