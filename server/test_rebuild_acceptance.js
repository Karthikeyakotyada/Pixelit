const path = require('path');
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const EventSettings = require('./models/EventSettings');
const Registration = require('./models/Registration');

// Import controllers
const adminSettings = require('./controllers/adminSettingsController');
const adminRegistration = require('./controllers/adminRegistrationController');
const publicRegistration = require('./controllers/registrationController');

function createMockReqRes(body = {}, params = {}, query = {}, file = null, user = { username: 'admin' }) {
  const req = { body, params, query, file, user };
  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    },
    get result() {
      return { statusCode, data: responseData };
    }
  };

  return { req, res };
}

async function runAcceptanceTests() {
  console.log('🚀 BEGINNING SYSTEMATIC ACCEPTANCE TEST SUITE...\n');

  const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoURI) {
    console.error('❌ MONGODB_URI not found in environment');
    process.exit(1);
  }

  await mongoose.connect(mongoURI);
  console.log('✅ Connected to MongoDB for verification');
  try {
    await Registration.syncIndexes();
    console.log('✅ Registration indexes synchronized');
  } catch (e) {
    console.log('Index sync info:', e.message);
  }

  let testEventId = null;
  let testDocId1 = null;
  let testDocId2 = null;

  try {
    // ── TEST 1: Create Event (DRAFT state) ──────────────────────────────────
    console.log('\n--- TEST 1: Create Event (DRAFT state) ---');
    const { req: req1, res: res1 } = createMockReqRes({
      eventName: 'Pixelit Rebuild Acceptance Hackathon',
      tagline: 'Multi-event Rebuild Testing',
      registrationMode: 'TEAM',
      registrationLimit: 2, // Low capacity to test atomic closure
      feePerMember: 150,
      minTeamSize: 2,
      maxTeamSize: 2,
      upiId: 'test@upi'
    });

    await adminSettings.createEvent(req1, res1);
    const r1 = res1.result;
    console.log(`Status: ${r1.statusCode}, Success: ${r1.data?.success}`);
    if (r1.statusCode !== 201 || !r1.data?.data?._id) {
      throw new Error(`Failed to create event: ${JSON.stringify(r1.data)}`);
    }

    testEventId = r1.data.data._id.toString();
    console.log(`Created test event ID: ${testEventId}, Status: ${r1.data.data.status}`);
    if (r1.data.data.status !== 'DRAFT') throw new Error('New event should be created in DRAFT status');

    // ── TEST 2: Registration on DRAFT event (Should Fail) ─────────────────────
    console.log('\n--- TEST 2: Registration attempt on DRAFT event (Should Fail) ---');
    const { req: req2, res: res2 } = createMockReqRes({
      eventId: testEventId,
      registrationMode: 'TEAM',
      teamName: 'Team Draft',
      teamSize: 2,
      leaderName: 'Alice Tester',
      registerNumber: 'REG101',
      leaderEmail: 'alice@test.com',
      leaderPhone: '9876543210',
      department: 'CSE',
      year: '3',
      transactionId: 'TXN10001',
      members: JSON.stringify([{ name: 'Member 1', registerNumber: 'REG101_M', department: 'CSE', year: '3' }])
    }, {}, {}, { buffer: Buffer.from('mock_image') });

    await publicRegistration.createRegistration(req2, res2);
    const r2 = res2.result;
    console.log(`Status: ${r2.statusCode}, Error Message: ${r2.data?.message}`);
    if (r2.statusCode !== 400) throw new Error('Registration should be blocked for DRAFT events');

    // ── TEST 3: Activate Event ───────────────────────────────────────────────
    console.log('\n--- TEST 3: Activate Event ---');
    const { req: req3, res: res3 } = createMockReqRes({}, { id: testEventId });
    await adminSettings.activateEvent(req3, res3);
    const r3 = res3.result;
    console.log(`Status: ${r3.statusCode}, Event Status: ${r3.data?.data?.status}, Reg Status: ${r3.data?.data?.registrationStatus}`);
    if (r3.data?.data?.status !== 'ACTIVE' || r3.data?.data?.registrationStatus !== 'OPEN') {
      throw new Error('Event activation failed');
    }

    // ── TEST 4: Successful Registration #1 ──────────────────────────────────
    console.log('\n--- TEST 4: Register Participant #1 ---');
    const mockPngBuffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
    const { req: req5, res: res5 } = createMockReqRes({
      eventId: testEventId,
      registrationMode: 'TEAM',
      teamName: 'Team Alice',
      teamSize: 2,
      leaderName: 'Alice Tester',
      registerNumber: '21B91A0501',
      leaderEmail: 'alice@test.com',
      leaderPhone: '9876543210',
      department: 'CSE',
      year: '3',
      transactionId: 'TXN10001',
      members: JSON.stringify([{ name: 'Alice Member', registerNumber: '21B91A0502', department: 'CSE', year: '3' }])
    }, {}, {}, { buffer: mockPngBuffer });

    await publicRegistration.createRegistration(req5, res5);
    const r5 = res5.result;
    console.log(`Status: ${r5.statusCode}, Reg MongoDB _id: ${r5.data?.data?._id}`);
    if (r5.statusCode !== 201 || !r5.data?.data?._id) throw new Error(`Registration #1 failed: ${JSON.stringify(r5.data)}`);
    testDocId1 = r5.data.data._id.toString();

    // ── TEST 5: Status Lookup by College Register Number ─────────────────────
    console.log('\n--- TEST 5: Status Lookup by College Register Number ---');
    const { req: req6, res: res6 } = createMockReqRes({}, { registerNumber: '21B91A0501' });
    await publicRegistration.getRegistrationStatus(req6, res6);
    const r6 = res6.result;
    console.log(`Status: ${r6.statusCode}, Records Found: ${r6.data?.data?.length}`);
    if (r6.statusCode !== 200 || !Array.isArray(r6.data?.data) || r6.data.data.length === 0) {
      throw new Error('Register number status lookup failed');
    }

    // ── TEST 6: Status Lookup by Team Member Register Number ────────────────
    console.log('\n--- TEST 6: Status Lookup by Team Member Register Number ---');
    const { req: req6m, res: res6m } = createMockReqRes({}, { registerNumber: '21b91a0502' });
    await publicRegistration.getRegistrationStatus(req6m, res6m);
    const r6m = res6m.result;
    console.log(`Status: ${r6m.statusCode}, Records Found: ${r6m.data?.data?.length}`);
    if (r6m.statusCode !== 200 || !Array.isArray(r6m.data?.data) || r6m.data.data.length === 0) {
      throw new Error('Team member register number status lookup failed');
    }

    // ── TEST 7: Register Participant #2 (Reaching Limit = 2) ────────────────
    console.log('\n--- TEST 7: Register Participant #2 (Reaching Limit) ---');
    const { req: req7, res: res7 } = createMockReqRes({
      eventId: testEventId,
      registrationMode: 'TEAM',
      teamName: 'Team Bob',
      teamSize: 2,
      leaderName: 'Bob Builder',
      registerNumber: '21B91A0601',
      leaderEmail: 'bob@test.com',
      leaderPhone: '9876543211',
      department: 'ECE',
      year: '2',
      transactionId: 'TXN10002',
      members: JSON.stringify([{ name: 'Bob Member', registerNumber: '21B91A0602', department: 'ECE', year: '2' }])
    }, {}, {}, { buffer: mockPngBuffer });

    await publicRegistration.createRegistration(req7, res7);
    const r7 = res7.result;
    console.log(`Status: ${r7.statusCode}, Reg MongoDB _id: ${r7.data?.data?._id}`);
    if (r7.statusCode !== 201) throw new Error('Registration #2 failed');
    testDocId2 = r7.data.data._id.toString();

    // Check if event registrationStatus automatically closed
    const updatedEvt = await EventSettings.findById(testEventId);
    console.log(`Event Count: ${updatedEvt.registeredCount}/${updatedEvt.registrationLimit}, Reg Status: ${updatedEvt.registrationStatus}`);
    if (updatedEvt.registrationStatus !== 'CLOSED') {
      throw new Error('Event registrationStatus should automatically set to CLOSED when capacity is reached');
    }

    // ── TEST 8: Admin Approve Payment #1 ────────────────────────────────────
    console.log('\n--- TEST 8: Admin Approve Payment #1 ---');
    const { req: req9, res: res9 } = createMockReqRes({}, { id: testDocId1 }, {}, null, { username: 'admin1' });
    await adminRegistration.verifyRegistration(req9, res9);
    const r9 = res9.result;
    console.log(`Status: ${r9.statusCode}, Payment Status: ${r9.data?.data?.paymentStatus}`);
    if (r9.data?.data?.paymentStatus !== 'VERIFIED') throw new Error('Payment verification failed');

    // ── TEST 9: Admin Reject Payment #2 ─────────────────────────────────────
    console.log('\n--- TEST 9: Admin Reject Payment #2 ---');
    const { req: req10, res: res10 } = createMockReqRes({ reason: 'Blurry transaction screenshot' }, { id: testDocId2 }, {}, null, { username: 'admin1' });
    await adminRegistration.rejectRegistration(req10, res10);
    const r10 = res10.result;
    console.log(`Status: ${r10.statusCode}, Payment Status: ${r10.data?.data?.paymentStatus}, Reason: ${r10.data?.data?.rejectionReason}`);
    if (r10.data?.data?.paymentStatus !== 'REJECTED') throw new Error('Payment rejection failed');

    // ── TEST 10: Resubmit Payment Proof for Participant #2 ──────────────────
    console.log('\n--- TEST 10: Resubmit Payment Proof for Participant #2 ---');
    const { req: req13, res: res13 } = createMockReqRes({ transactionId: 'TXN10002_RESUBMITTED' }, { id: testDocId2 }, {}, { buffer: mockPngBuffer });
    await publicRegistration.resubmitPayment(req13, res13);
    const r13 = res13.result;
    console.log(`Status: ${r13.statusCode}, Payment Status: ${r13.data?.data?.paymentStatus}`);
    if (r13.data?.data?.paymentStatus !== 'PENDING') throw new Error('Resubmitted payment should return status to PENDING');

    // ── TEST A — SOLO ────────────────────────────────────────────────────────
    console.log('\n--- TEST A — SOLO (Create Event A: SOLO, Fee ₹250) ---');
    const { req: reqA_evt, res: resA_evt } = createMockReqRes({
      eventName: 'Test Event A SOLO',
      registrationMode: 'SOLO',
      feePerMember: 250,
      registrationLimit: 10,
      upiId: 'testA@upi'
    });
    await adminSettings.createEvent(reqA_evt, resA_evt);
    const rA_evt = resA_evt.result;
    if (rA_evt.statusCode !== 201) throw new Error(`Create Event A failed: ${JSON.stringify(rA_evt.data)}`);
    const eventAId = rA_evt.data.data._id.toString();

    // Activate Event A
    const { req: reqA_act, res: resA_act } = createMockReqRes({}, { id: eventAId });
    await adminSettings.activateEvent(reqA_act, resA_act);

    // Submit Registration for Event A: teamSize = 1, members.length = 0
    const { req: reqA_reg, res: resA_reg } = createMockReqRes({
      eventId: eventAId,
      registrationMode: 'SOLO',
      teamSize: 1,
      leaderName: 'Solo Leader A',
      registerNumber: '21B91A0701',
      leaderEmail: 'sola@test.com',
      leaderPhone: '9998887771',
      department: 'CSE',
      year: '3',
      transactionId: 'TXNA10001',
      members: JSON.stringify([])
    }, {}, {}, { buffer: mockPngBuffer });
    await publicRegistration.createRegistration(reqA_reg, resA_reg);
    const rA_reg = resA_reg.result;
    console.log(`Event A Reg Status: ${rA_reg.statusCode}, amountPaid: ${rA_reg.data?.data?.amountPaid}`);
    if (rA_reg.statusCode !== 201) throw new Error(`Event A registration failed: ${JSON.stringify(rA_reg.data)}`);
    if (rA_reg.data.data.amountPaid !== 250) throw new Error(`Event A amountPaid expected ₹250, got ₹${rA_reg.data.data.amountPaid}`);
    console.log('✅ TEST A — SOLO PASSED (registration succeeds, amountPaid = ₹250)');
    await EventSettings.findByIdAndDelete(eventAId);
    await Registration.findByIdAndDelete(rA_reg.data.data._id);

    // ── TEST B — TEAM 2–5 ───────────────────────────────────────────────────
    console.log('\n--- TEST B — TEAM 2–5 (Create Event B: TEAM 2-5, Fee ₹350) ---');
    const { req: reqB_evt, res: resB_evt } = createMockReqRes({
      eventName: 'Test Event B TEAM 2-5',
      registrationMode: 'TEAM',
      minTeamSize: 2,
      maxTeamSize: 5,
      feePerMember: 350,
      registrationLimit: 10,
      upiId: 'testB@upi'
    });
    await adminSettings.createEvent(reqB_evt, resB_evt);
    const rB_evt = resB_evt.result;
    if (rB_evt.statusCode !== 201) throw new Error(`Create Event B failed: ${JSON.stringify(rB_evt.data)}`);
    const eventBId = rB_evt.data.data._id.toString();

    // Activate Event B
    const { req: reqB_act, res: resB_act } = createMockReqRes({}, { id: eventBId });
    await adminSettings.activateEvent(reqB_act, resB_act);

    // Test invalid teamSize = 1 → HTTP 400
    const { req: reqB_inv1, res: resB_inv1 } = createMockReqRes({
      eventId: eventBId,
      registrationMode: 'TEAM',
      teamName: 'Team Invalid 1',
      teamSize: 1,
      leaderName: 'Leader B',
      registerNumber: '21B91A0801',
      leaderEmail: 'leaderb1@test.com',
      leaderPhone: '9998887772',
      department: 'CSE',
      year: '2',
      transactionId: 'TXNB_INV1',
      members: JSON.stringify([])
    }, {}, {}, { buffer: mockPngBuffer });
    await publicRegistration.createRegistration(reqB_inv1, resB_inv1);
    console.log(`Event B teamSize=1 check: Status ${resB_inv1.result.statusCode}`);
    if (resB_inv1.result.statusCode !== 400) throw new Error('Event B teamSize=1 should return HTTP 400');

    // Submit valid 4-person team: teamSize = 4, members.length = 3
    const { req: reqB_reg, res: resB_reg } = createMockReqRes({
      eventId: eventBId,
      registrationMode: 'TEAM',
      teamName: 'CyberKnights 4',
      teamSize: 4,
      leaderName: 'Leader B',
      registerNumber: '21B91A0801',
      leaderEmail: 'leaderb@test.com',
      leaderPhone: '9998887775',
      department: 'CSE',
      year: '2',
      transactionId: 'TXNB10001',
      members: JSON.stringify([
        { name: 'Member 1', registerNumber: '21B91A0802', department: 'CSE', year: '2' },
        { name: 'Member 2', registerNumber: '21B91A0803', department: 'ECE', year: '2' },
        { name: 'Member 3', registerNumber: '21B91A0804', department: 'EEE', year: '2' }
      ])
    }, {}, {}, { buffer: mockPngBuffer });
    await publicRegistration.createRegistration(reqB_reg, resB_reg);
    const rB_reg = resB_reg.result;
    console.log(`Event B Reg Status: ${rB_reg.statusCode}, amountPaid: ${rB_reg.data?.data?.amountPaid}`);
    if (rB_reg.statusCode !== 201) throw new Error(`Event B registration failed: ${JSON.stringify(rB_reg.data)}`);
    if (rB_reg.data.data.amountPaid !== 1400) throw new Error(`Event B amountPaid expected ₹1,400 (350 * 4), got ₹${rB_reg.data.data.amountPaid}`);
    console.log('✅ TEST B — TEAM 2–5 PASSED (registration succeeds, amountPaid = ₹1,400)');
    await EventSettings.findByIdAndDelete(eventBId);
    await Registration.findByIdAndDelete(rB_reg.data.data._id);

    // ── TEST C — FIXED TEAM 5–5 ───────────────────────────────────────────────
    console.log('\n--- TEST C — FIXED TEAM 5–5 (Create Event C: TEAM 5-5, Fee ₹400) ---');
    const { req: reqC_evt, res: resC_evt } = createMockReqRes({
      eventName: 'Test Event C FIXED TEAM 5-5',
      registrationMode: 'TEAM',
      minTeamSize: 5,
      maxTeamSize: 5,
      feePerMember: 400,
      registrationLimit: 10,
      upiId: 'testC@upi'
    });
    await adminSettings.createEvent(reqC_evt, resC_evt);
    const rC_evt = resC_evt.result;
    if (rC_evt.statusCode !== 201) throw new Error(`Create Event C failed: ${JSON.stringify(rC_evt.data)}`);
    const eventCId = rC_evt.data.data._id.toString();

    // Activate Event C
    const { req: reqC_act, res: resC_act } = createMockReqRes({}, { id: eventCId });
    await adminSettings.activateEvent(reqC_act, resC_act);

    // Submit: teamSize = 5, members.length = 4
    const { req: reqC_reg, res: resC_reg } = createMockReqRes({
      eventId: eventCId,
      registrationMode: 'TEAM',
      teamName: 'Fixed Five Team',
      teamSize: 5,
      leaderName: 'Leader C',
      registerNumber: '21B91A0901',
      leaderEmail: 'leaderc@test.com',
      leaderPhone: '9998887776',
      department: 'CSE',
      year: '3',
      transactionId: 'TXNC10001',
      members: JSON.stringify([
        { name: 'Member C1', registerNumber: '21B91A0902', department: 'CSE', year: '3' },
        { name: 'Member C2', registerNumber: '21B91A0903', department: 'CSE', year: '3' },
        { name: 'Member C3', registerNumber: '21B91A0904', department: 'CSE', year: '3' },
        { name: 'Member C4', registerNumber: '21B91A0905', department: 'CSE', year: '3' }
      ])
    }, {}, {}, { buffer: mockPngBuffer });
    await publicRegistration.createRegistration(reqC_reg, resC_reg);
    const rC_reg = resC_reg.result;
    console.log(`Event C Reg Status: ${rC_reg.statusCode}, amountPaid: ${rC_reg.data?.data?.amountPaid}`);
    if (rC_reg.statusCode !== 201) throw new Error(`Event C registration failed: ${JSON.stringify(rC_reg.data)}`);
    if (rC_reg.data.data.amountPaid !== 2000) throw new Error(`Event C amountPaid expected ₹2,000 (400 * 5), got ₹${rC_reg.data.data.amountPaid}`);
    console.log('✅ TEST C — FIXED TEAM 5–5 PASSED (registration succeeds, amountPaid = ₹2,000)');
    await EventSettings.findByIdAndDelete(eventCId);
    await Registration.findByIdAndDelete(rC_reg.data.data._id);

    console.log('\n============================================================');
    console.log('🎉 ALL ACCEPTANCE TESTS PASSED SUCCESSFULLY WITH ZERO ERRORS!');
    console.log('============================================================\n');

  } catch (err) {
    console.error('\n❌ ACCEPTANCE TEST FAILED:', err.message);
    process.exitCode = 1;
  } finally {
    // Clean up test documents
    console.log('🧹 Cleaning up test artifacts from database...');
    if (testEventId) await EventSettings.findByIdAndDelete(testEventId);
    if (testDocId1) await Registration.findByIdAndDelete(testDocId1);
    if (testDocId2) await Registration.findByIdAndDelete(testDocId2);
    await mongoose.disconnect();
    console.log('Done.');
  }
}

runAcceptanceTests();
