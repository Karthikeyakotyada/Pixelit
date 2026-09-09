const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

const EventSettings = require('./models/EventSettings');
const Registration = require('./models/Registration');
const { reserveSeat, calculateOccupiedSeats } = require('./controllers/registrationController');

async function testConcurrency() {
  console.log('===========================================================');
  console.log('🔥 STARTING PRODUCTION CONCURRENCY AUDIT & SUITE 🔥');
  console.log('===========================================================');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clean up previous test events
    await EventSettings.deleteMany({ eventName: /^RaceConditionTest/ });

    // ─────────────────────────────────────────────────────────
    // SCENARIO 1: Capacity = 10, Currently Occupied = 8 (2 seats available).
    // 5 concurrent requests hit reserveSeat with teamSize = 2.
    // EXPECTED: EXACTLY 1 succeeds, 4 fail. Final occupied = 10. NO OVERBOOKING.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST SCENARIO 1: 2 seats available, 5 simultaneous teamSize=2 requests');
    console.log('-----------------------------------------------------------');

    const event1 = await EventSettings.create({
      eventName: 'RaceConditionTest-Scenario1',
      registrationStatus: 'OPEN',
      status: 'ACTIVE',
      registrationLimit: 10,
      registeredCount: 8,
      feePerMember: 200,
      registrationMode: 'TEAM',
      minTeamSize: 2,
      maxTeamSize: 5
    });

    const dummyRegs1 = [];
    for (let i = 0; i < 4; i++) {
      const regNo = '11' + Math.floor(100000000 + Math.random() * 900000000);
      dummyRegs1.push({
        eventId: event1._id,
        registrationMode: 'TEAM',
        teamSize: 2,
        teamName: `TeamDummy1_${i}_${Date.now()}_${Math.random()}`,
        leaderName: `Dummy Leader ${i}`,
        registerNumber: regNo,
        leaderEmail: `${regNo}@klu.ac.in`,
        leaderPhone: '9876543210',
        department: 'CSE',
        year: '3rd Year',
        reservationStatus: 'PENDING',
        payment: { status: 'PENDING', amountPaid: 400, transactionId: `TXN1_${i}_${Math.random()}`, paymentScreenshot: { url: 'http://example.com', publicId: 'pid' } }
      });
    }
    await Registration.insertMany(dummyRegs1);

    const occBefore1 = await calculateOccupiedSeats(event1._id);
    console.log(`Initial Occupied Seats: ${occBefore1} / Capacity: ${event1.registrationLimit}`);

    const reqs1 = Array.from({ length: 5 }, (_, idx) => {
      const regNo = '91' + Math.floor(100000000 + Math.random() * 900000000);
      const req = {
        body: {
          eventId: event1._id.toString(),
          registrationMode: 'TEAM',
          teamSize: 2,
          teamName: `RaceTeam1_${idx}_${Date.now()}_${Math.random()}`,
          leaderName: `Race Leader 1-${idx}`,
          registerNumber: regNo,
          leaderEmail: `${regNo}@klu.ac.in`,
          leaderPhone: '9876543210',
          collegeName: 'Kalasalingam Academy of Research and Education',
          department: 'CSE',
          year: '3rd Year',
          residenceType: 'Day Scholar',
          members: [{ name: `Member ${idx}`, registerNumber: '81' + Math.floor(100000000 + Math.random() * 900000000), department: 'CSE', year: '3rd Year' }]
        }
      };

      return new Promise((resolve) => {
        let code, data;
        const res = {
          status: (c) => ({
            json: (d) => { code = c; data = d; resolve({ idx, code, data }); }
          })
        };
        reserveSeat(req, res);
      });
    });

    const res1 = await Promise.all(reqs1);
    const succ1 = res1.filter(r => r.code === 200 || r.code === 201);
    const fail1 = res1.filter(r => r.code !== 200 && r.code !== 201);
    const occAfter1 = await calculateOccupiedSeats(event1._id);

    console.log(`Results Scenario 1:`);
    console.log(`  - Successful Reservations: ${succ1.length}`);
    console.log(`  - Rejected Reservations:   ${fail1.length}`);
    console.log(`  - Final Occupied Seats:    ${occAfter1} / ${event1.registrationLimit}`);

    if (succ1.length !== 1 || occAfter1 !== 10) {
      throw new Error(`Scenario 1 Failed! Expected 1 success & 10 occupied. Got ${succ1.length} success & ${occAfter1} occupied.`);
    }
    console.log(`✅ SCENARIO 1 PASSED: Exactly 1 reservation succeeded, Occupied = 10, NO OVERBOOKING.`);

    // ─────────────────────────────────────────────────────────
    // SCENARIO 2: 10 seats available, 5 simultaneous teamSize=2 requests
    // EXPECTED: EXACTLY 5 succeed, 0 fail. Final occupied = 10. NO OVERBOOKING.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST SCENARIO 2: 10 seats available, 5 simultaneous teamSize=2 requests');
    console.log('-----------------------------------------------------------');

    const event2 = await EventSettings.create({
      eventName: 'RaceConditionTest-Scenario2',
      registrationStatus: 'OPEN',
      status: 'ACTIVE',
      registrationLimit: 10,
      registeredCount: 0,
      feePerMember: 200,
      registrationMode: 'TEAM',
      minTeamSize: 2,
      maxTeamSize: 5
    });

    const reqs2 = Array.from({ length: 5 }, (_, idx) => {
      const regNo = '92' + Math.floor(100000000 + Math.random() * 900000000);
      const req = {
        body: {
          eventId: event2._id.toString(),
          registrationMode: 'TEAM',
          teamSize: 2,
          teamName: `RaceTeam2_${idx}_${Date.now()}_${Math.random()}`,
          leaderName: `Race Leader 2-${idx}`,
          registerNumber: regNo,
          leaderEmail: `${regNo}@klu.ac.in`,
          leaderPhone: '9876543210',
          collegeName: 'Kalasalingam Academy of Research and Education',
          department: 'CSE',
          year: '3rd Year',
          residenceType: 'Day Scholar',
          members: [{ name: `Member ${idx}`, registerNumber: '82' + Math.floor(100000000 + Math.random() * 900000000), department: 'CSE', year: '3rd Year' }]
        }
      };

      return new Promise((resolve) => {
        let code, data;
        const res = {
          status: (c) => ({
            json: (d) => { code = c; data = d; resolve({ idx, code, data }); }
          })
        };
        reserveSeat(req, res);
      });
    });

    const res2 = await Promise.all(reqs2);
    const succ2 = res2.filter(r => r.code === 200 || r.code === 201);
    const fail2 = res2.filter(r => r.code !== 200 && r.code !== 201);
    const occAfter2 = await calculateOccupiedSeats(event2._id);

    console.log(`Results Scenario 2:`);
    console.log(`  - Successful Reservations: ${succ2.length}`);
    console.log(`  - Rejected Reservations:   ${fail2.length}`);
    console.log(`  - Final Occupied Seats:    ${occAfter2} / ${event2.registrationLimit}`);

    if (succ2.length !== 5 || occAfter2 !== 10) {
      throw new Error(`Scenario 2 Failed! Expected 5 successes & 10 occupied. Got ${succ2.length} success & ${occAfter2} occupied.`);
    }
    console.log(`✅ SCENARIO 2 PASSED: Exactly 5 reservations succeeded, Occupied = 10, NO OVERBOOKING.`);

    // ─────────────────────────────────────────────────────────
    // SCENARIO 3: 3 seats available, 2 simultaneous teamSize=2 requests
    // EXPECTED: EXACTLY 1 succeeds, 1 fails. Final occupied = 2. NO OVERBOOKING.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST SCENARIO 3: 3 seats available, 2 simultaneous teamSize=2 requests');
    console.log('-----------------------------------------------------------');

    const event3 = await EventSettings.create({
      eventName: 'RaceConditionTest-Scenario3',
      registrationStatus: 'OPEN',
      status: 'ACTIVE',
      registrationLimit: 3,
      registeredCount: 0,
      feePerMember: 200,
      registrationMode: 'TEAM',
      minTeamSize: 2,
      maxTeamSize: 5
    });

    const reqs3 = Array.from({ length: 2 }, (_, idx) => {
      const regNo = '93' + Math.floor(100000000 + Math.random() * 900000000);
      const req = {
        body: {
          eventId: event3._id.toString(),
          registrationMode: 'TEAM',
          teamSize: 2,
          teamName: `RaceTeam3_${idx}_${Date.now()}_${Math.random()}`,
          leaderName: `Race Leader 3-${idx}`,
          registerNumber: regNo,
          leaderEmail: `${regNo}@klu.ac.in`,
          leaderPhone: '9876543210',
          collegeName: 'Kalasalingam Academy of Research and Education',
          department: 'CSE',
          year: '3rd Year',
          residenceType: 'Day Scholar',
          members: [{ name: `Member ${idx}`, registerNumber: '83' + Math.floor(100000000 + Math.random() * 900000000), department: 'CSE', year: '3rd Year' }]
        }
      };

      return new Promise((resolve) => {
        let code, data;
        const res = {
          status: (c) => ({
            json: (d) => { code = c; data = d; resolve({ idx, code, data }); }
          })
        };
        reserveSeat(req, res);
      });
    });

    const res3 = await Promise.all(reqs3);
    const succ3 = res3.filter(r => r.code === 200 || r.code === 201);
    const fail3 = res3.filter(r => r.code !== 200 && r.code !== 201);
    const occAfter3 = await calculateOccupiedSeats(event3._id);

    console.log(`Results Scenario 3:`);
    console.log(`  - Successful Reservations: ${succ3.length}`);
    console.log(`  - Rejected Reservations:   ${fail3.length}`);
    console.log(`  - Final Occupied Seats:    ${occAfter3} / ${event3.registrationLimit}`);

    if (succ3.length !== 1 || occAfter3 !== 2) {
      throw new Error(`Scenario 3 Failed! Expected 1 success & 2 occupied. Got ${succ3.length} success & ${occAfter3} occupied.`);
    }
    console.log(`✅ SCENARIO 3 PASSED: Exactly 1 reservation succeeded, Occupied = 2, NO OVERBOOKING.`);

    // Clean up test events
    await EventSettings.deleteMany({ eventName: /^RaceConditionTest/ });
    await Registration.deleteMany({ eventId: { $in: [event1._id, event2._id, event3._id] } });

    console.log('\n===========================================================');
    console.log('🎉 ALL CONCURRENCY & RACE-CONDITION AUDIT TESTS PASSED! 🎉');
    console.log('===========================================================');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ CONCURRENCY TEST FAILED:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

testConcurrency();
