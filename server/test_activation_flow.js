const path = require('path');
const dns = require('dns');
try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch(e) {}
if (dns.setDefaultResultOrder) dns.setDefaultResultOrder('ipv4first');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

const adminSettings = require('./controllers/adminSettingsController');
const publicEvents = require('./controllers/eventController');

function createMockReqRes(body = {}, params = {}, query = {}) {
  const req = { body, params, query };
  let statusCode = 200;
  let responseData = null;

  const res = {
    set() { return this; },
    status(code) { statusCode = code; return this; },
    json(data) { responseData = data; return this; },
    get result() { return { statusCode, data: responseData }; }
  };

  return { req, res };
}

async function verifyActivationFlow() {
  console.log('🚀 TESTING EXACT DRAFT -> ACTIVE EVENT LIFECYCLE & PUBLIC API VISIBILITY...\n');

  await mongoose.connect(process.env.MONGODB_URI);
  let testEventId = null;

  try {
    // Step 1: Create Event (DRAFT)
    console.log('Step 1: Creating event in DRAFT state...');
    const { req: req1, res: res1 } = createMockReqRes({
      eventName: 'HCKNG 2026',
      tagline: 'The Ultimate Hackathon',
      registrationLimit: 100,
      feePerMember: 300
    });
    await adminSettings.createEvent(req1, res1);
    const r1 = res1.result;
    testEventId = r1.data?.data?._id?.toString();
    console.log(`-> Event Created. ID: ${testEventId}, Status: ${r1.data?.data?.status}`);
    if (r1.data?.data?.status !== 'DRAFT') throw new Error('Event must be in DRAFT state initially');

    // Step 2: Confirm it does NOT appear on public API
    console.log('\nStep 2: Querying public active events endpoint...');
    const { req: req2, res: res2 } = createMockReqRes();
    await publicEvents.getPublicEvents(req2, res2);
    const r2 = res2.result;
    const publicEventsList = r2.data?.data || [];
    const isVisibleBefore = publicEventsList.some(e => String(e._id) === String(testEventId));
    console.log(`-> Public Events count: ${publicEventsList.length}, Draft Visible: ${isVisibleBefore}`);
    if (isVisibleBefore) throw new Error('DRAFT event must NOT appear in public active events response!');

    // Step 3: Activate Event via Admin Endpoint
    console.log('\nStep 3: Activating event via POST /admin/event/:id/activate...');
    const { req: req3, res: res3 } = createMockReqRes({}, { id: testEventId });
    await adminSettings.activateEvent(req3, res3);
    const r3 = res3.result;
    console.log(`-> Status: ${r3.statusCode}, Event Status: ${r3.data?.data?.status}, Reg Status: ${r3.data?.data?.registrationStatus}`);
    if (r3.data?.data?.status !== 'ACTIVE' || r3.data?.data?.registrationStatus !== 'OPEN') {
      throw new Error('Event activation failed to transition status to ACTIVE & registrationStatus to OPEN');
    }

    // Step 4: Confirm it NOW appears on public API
    console.log('\nStep 4: Re-querying public active events endpoint after activation...');
    const { req: req4, res: res4 } = createMockReqRes();
    await publicEvents.getPublicEvents(req4, res4);
    const r4 = res4.result;
    const publicEventsListAfter = r4.data?.data || [];
    const activatedEvent = publicEventsListAfter.find(e => String(e._id) === String(testEventId));
    console.log(`-> Public Events count: ${publicEventsListAfter.length}, Activated Visible: ${!!activatedEvent}`);
    if (!activatedEvent) throw new Error('Activated event MUST appear in public active events response!');

    console.log(`\n✅ EVENT DETAILS RETURNED PUBLICLY:`);
    console.log(`   Name: ${activatedEvent.eventName}`);
    console.log(`   Tagline: ${activatedEvent.tagline}`);
    console.log(`   Fee: ₹${activatedEvent.feePerMember}`);
    console.log(`   Capacity: ${activatedEvent.registeredCount}/${activatedEvent.registrationLimit}`);

    console.log('\n============================================================');
    console.log('🎉 LIFECYCLE ACTIVATION FLOW VERIFIED PERFECTLY WITH ZERO ERRORS!');
    console.log('============================================================\n');

  } catch (err) {
    console.error('❌ Verification failed:', err.message);
    process.exitCode = 1;
  } finally {
    if (testEventId) {
      const EventSettings = require('./models/EventSettings');
      await EventSettings.findByIdAndDelete(testEventId);
    }
    await mongoose.disconnect();
  }
}

verifyActivationFlow();
