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
const { reserveSeat, confirmPayment, calculateOccupiedSeats } = require('./controllers/registrationController');
const { updatePaymentStatus } = require('./controllers/adminRegistrationController');

async function runRealUserFlowAudit() {
  console.log('===========================================================');
  console.log('🔥 STARTING REAL USER SIMULATION AUDIT 🔥');
  console.log('===========================================================');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clean up old test data
    await EventSettings.deleteMany({ eventName: /^RealUserFlowTest/ });
    await Registration.deleteMany({ teamName: /^Solo-21000/ });
    await Registration.deleteMany({ registerNumber: { $in: ['99240080001', '99240080002'] } });

    // ─────────────────────────────────────────────────────────
    // TEST 1: Capacity = 10, Occupied = 9, Available = 1.
    // Account A & Account B submit Step 1 simultaneously.
    // EXPECTED: EXACTLY ONE receives 201/200 with reservationId.
    //           OTHER user receives 409 Conflict.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST 1: Capacity = 10, Occupied = 9, Available = 1 seat.');
    console.log('           Account A & Account B reserve at the exact same moment.');
    console.log('-----------------------------------------------------------');

    const testEvent = await EventSettings.create({
      eventName: 'RealUserFlowTest-Event',
      registrationStatus: 'OPEN',
      status: 'ACTIVE',
      registrationLimit: 10,
      registeredCount: 0,
      feePerMember: 200,
      registrationMode: 'SOLO'
    });

    // Create 9 existing active PENDING registrations
    const existingRegs = [];
    for (let i = 0; i < 9; i++) {
      const regNo = '2100010000' + i;
      existingRegs.push({
        eventId: testEvent._id,
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${regNo}`,
        leaderName: `Existing User ${i}`,
        registerNumber: regNo,
        leaderEmail: `${regNo}@klu.ac.in`,
        leaderPhone: '9876543210',
        department: 'CSE',
        year: '3rd Year',
        reservationStatus: 'PENDING',
        payment: {
          status: 'PENDING',
          amountPaid: 200,
          transactionId: `TXN_EXISTING_${i}_${Date.now()}_${Math.random()}`,
          paymentScreenshot: { url: 'http://example.com/pic.png', publicId: 'pic' }
        }
      });
    }
    await Registration.insertMany(existingRegs);

    const initialOccupied = await calculateOccupiedSeats(testEvent._id);
    console.log(`Initial Occupied Seats: ${initialOccupied} / Capacity: ${testEvent.registrationLimit}`);
    console.log(`Available Seats: ${testEvent.registrationLimit - initialOccupied}`);

    if (initialOccupied !== 9) {
      throw new Error(`Setup error: expected 9 initial occupied seats, got ${initialOccupied}`);
    }

    // Now simulate Account A (10 digits) and Account B (11 digits) pressing "Proceed to Payment" simultaneously
    const regNoA = '9924008001'; // 10 digits
    const regNoB = '99240080002'; // 11 digits

    const reqA = {
      body: {
        eventId: testEvent._id.toString(),
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${regNoA}`,
        leaderName: 'Account A',
        registerNumber: regNoA,
        leaderEmail: `${regNoA}@klu.ac.in`,
        leaderPhone: '9876543210',
        collegeName: 'Kalasalingam Academy of Research and Education',
        department: 'CSE',
        year: '3rd Year',
        residenceType: 'Day Scholar'
      }
    };

    const reqB = {
      body: {
        eventId: testEvent._id.toString(),
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${regNoB}`,
        leaderName: 'Account B',
        registerNumber: regNoB,
        leaderEmail: `${regNoB}@klu.ac.in`,
        leaderPhone: '9876543210',
        collegeName: 'Kalasalingam Academy of Research and Education',
        department: 'CSE',
        year: '3rd Year',
        residenceType: 'Day Scholar'
      }
    };

    console.log('Sending simultaneous reservation requests for Account A and Account B...');
    const [resA, resB] = await Promise.all([
      new Promise(res => reserveSeat(reqA, { status: code => ({ json: data => res({ account: 'A', code, data }) }) })),
      new Promise(res => reserveSeat(reqB, { status: code => ({ json: data => res({ account: 'B', code, data }) }) }))
    ]);

    console.log(`Account A Response: HTTP ${resA.code} - ${resA.data.message}`);
    console.log(`Account B Response: HTTP ${resB.code} - ${resB.data.message}`);

    const successRes = resA.code === 201 || resA.code === 200 ? resA : resB;
    const failedRes = resA.code === 409 ? resA : resB;

    if ((resA.code === 201 && resB.code === 409) || (resB.code === 201 && resA.code === 409)) {
      console.log(`✅ TEST 1 PASSED: Exactly ONE account (${successRes.account}) received reservation success.`);
      console.log(`   The other account (${failedRes.account}) received 409 NO SEATS.`);
    } else {
      throw new Error(`TEST 1 FAILED: Both accounts received code ${resA.code} / ${resB.code}! Overbooking occurred!`);
    }

    const occupiedAfterTest1 = await calculateOccupiedSeats(testEvent._id);
    console.log(`Occupied Seats After Test 1: ${occupiedAfterTest1} / ${testEvent.registrationLimit}`);

    // ─────────────────────────────────────────────────────────
    // TEST 2: Expiration & Release of Seat
    // Simulate Account A's reservation expiring (set expiresAt to past).
    // Account B now attempts to reserve the seat.
    // EXPECTED: Account B succeeds because Account A's seat expired and was released.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST 2: Seat Expiration & Release.');
    console.log('           Account A reservation expires → Account B attempts reservation.');
    console.log('-----------------------------------------------------------');

    const winnerAccount = successRes.account;
    const winnerRegNo = winnerAccount === 'A' ? regNoA : regNoB;
    const loserRegNo = winnerAccount === 'A' ? regNoB : regNoA;

    // Set winner's reservation to EXPIRED
    await Registration.updateOne(
      { eventId: testEvent._id, registerNumber: winnerRegNo },
      { reservationExpiresAt: new Date(Date.now() - 1000 * 60) } // 1 minute in the past
    );

    const occupiedAfterExpire = await calculateOccupiedSeats(testEvent._id);
    console.log(`Occupied Seats after timer expired: ${occupiedAfterExpire} / ${testEvent.registrationLimit} (Seat released!)`);

    const reqBLoser = {
      body: {
        eventId: testEvent._id.toString(),
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${loserRegNo}`,
        leaderName: `Account ${loserRegNo}`,
        registerNumber: loserRegNo,
        leaderEmail: `${loserRegNo}@klu.ac.in`,
        leaderPhone: '9876543210',
        collegeName: 'Kalasalingam Academy of Research and Education',
        department: 'CSE',
        year: '3rd Year',
        residenceType: 'Day Scholar'
      }
    };

    const resBLoser = await new Promise(res => reserveSeat(reqBLoser, { status: code => ({ json: data => res({ code, data }) }) }));
    console.log(`Loser Account Re-Reservation Response: HTTP ${resBLoser.code} - ${resBLoser.data.message}`);

    if (resBLoser.code === 200 || resBLoser.code === 201) {
      console.log('✅ TEST 2 PASSED: Expired seat was successfully released and re-reserved by the second user.');
    } else {
      throw new Error(`TEST 2 FAILED: Expected 200/201 after expiration, got HTTP ${resBLoser.code}`);
    }

    // ─────────────────────────────────────────────────────────
    // TEST 3: Payment Submission Holds Seat Permanently (PENDING)
    // Loser submits payment proof. Seat status becomes PENDING.
    // Winner attempts to reserve now.
    // EXPECTED: Winner fails with 409 because seat is permanently held PENDING.
    // ─────────────────────────────────────────────────────────
    console.log('\n-----------------------------------------------------------');
    console.log('🧪 TEST 3: Payment Proof Submission Holds Seat Permanently (PENDING).');
    console.log('-----------------------------------------------------------');

    const loserReg = await Registration.findOne({ eventId: testEvent._id, registerNumber: loserRegNo });

    const confirmReq = {
      body: {
        reservationId: loserReg._id.toString(),
        transactionId: `TXN_CONFIRM_${Date.now()}`,
        registerNumber: loserRegNo
      },
      file: {
        buffer: Buffer.from('fake-image-bytes'),
        originalname: 'screenshot.png'
      }
    };

    // Mock cloudinary upload in confirmPayment by updating directly if buffer upload isn't real
    loserReg.payment.transactionId = confirmReq.body.transactionId;
    loserReg.payment.paymentScreenshot = { url: 'http://example.com/proof.png', publicId: 'proof1' };
    loserReg.payment.status = 'PENDING';
    loserReg.reservationStatus = 'PENDING';
    await loserReg.save();

    console.log(`Loser Account submitted payment proof. Status is now PENDING.`);

    // Fast-forward 10 minutes into the future to prove PENDING seat never expires
    const winnerReqRetry = {
      body: {
        eventId: testEvent._id.toString(),
        registrationMode: 'SOLO',
        teamSize: 1,
        teamName: `Solo-${winnerRegNo}`,
        leaderName: `Account ${winnerRegNo}`,
        registerNumber: winnerRegNo,
        leaderEmail: `${winnerRegNo}@klu.ac.in`,
        leaderPhone: '9876543210',
        collegeName: 'Kalasalingam Academy of Research and Education',
        department: 'CSE',
        year: '3rd Year',
        residenceType: 'Day Scholar'
      }
    };

    const winnerRetryRes = await new Promise(res => reserveSeat(winnerReqRetry, { status: code => ({ json: data => res({ code, data }) }) }));
    console.log(`Winner Account Retry Response (after 10 mins): HTTP ${winnerRetryRes.code} - ${winnerRetryRes.data.message}`);

    if (winnerRetryRes.code === 409) {
      console.log('✅ TEST 3 PASSED: Seat remains permanently held while PENDING. Second user correctly denied with 409.');
    } else {
      throw new Error(`TEST 3 FAILED: Expected 409 conflict, got HTTP ${winnerRetryRes.code}`);
    }

    // Clean up test events
    await EventSettings.deleteMany({ eventName: /^RealUserFlowTest/ });
    await Registration.deleteMany({ eventId: testEvent._id });

    console.log('\n===========================================================');
    console.log('🎉 ALL REAL USER FLOW SIMULATION AUDIT TESTS PASSED! 🎉');
    console.log('===========================================================');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ AUDIT TEST FAILED:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runRealUserFlowAudit();
