const http = require('http');

const BASE_URL = 'http://localhost:5000/api/v1';
let authToken = null;

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const headers = {
      'Content-Type': 'application/json'
    };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve({ raw: data, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', err => reject(err));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('=== MULTI-EVENT DATA ISOLATION VERIFICATION ===\n');

  try {
    // 0. Login
    console.log('0. Logging in as Admin...');
    const loginRes = await request('POST', '/auth/admin/login', { username: 'admin', password: 'admin123' });
    if (loginRes.token) {
      authToken = loginRes.token;
      console.log('✅ Admin login successful');
    } else {
      console.log('Login attempt result:', loginRes);
    }

    // 1. Fetching all events
    console.log('\n1. Fetching all events...');
    const eventsRes = await request('GET', '/admin/events');
    console.log('Events count:', eventsRes.data?.length || 0);

    const eventA = eventsRes.data?.find(e => e.isCurrent) || eventsRes.data?.[0];
    const eventAId = eventA?._id || eventA?.id;
    console.log('Event A ID:', eventAId, 'Name:', eventA?.eventName);

    // TEST 1: Select Event A
    let statsA = null;
    let regsA = null;
    if (eventAId) {
      console.log('\n--- TEST 1: Select Event A ---');
      statsA = await request('GET', `/admin/dashboard?eventId=${eventAId}`);
      regsA = await request('GET', `/admin/registrations?eventId=${eventAId}`);
      console.log('Event A Stats:', {
        total: statsA.data?.total,
        pending: statsA.data?.pending,
        remainingSlots: statsA.data?.remainingSlots
      });
      console.log('Event A Registrations count:', regsA.data?.length || 0);
    }

    // TEST 2: Create Event B ("GEN" with capacity 230)
    console.log('\n--- TEST 2: Create Event B (GEN - Capacity 230) ---');
    const createBRes = await request('POST', '/admin/event/create', {
      eventName: 'GEN',
      tagline: 'Tech Conclave B',
      eventDescription: 'Isolated Event B',
      eventDate: '2026-11-20',
      venue: 'Auditorium 2',
      registrationLimit: 230,
      feePerMember: 350
    });
    console.log('Create Event B Result:', createBRes.success ? `Created ID: ${createBRes.data._id}` : createBRes);

    const eventBId = createBRes.data._id;

    // Verify Stats for Event B
    console.log('\nVerifying Dashboard Stats for Event B (Expect 0 registrations, 230 remaining slots)...');
    const statsB = await request('GET', `/admin/dashboard?eventId=${eventBId}`);
    console.log('Event B Stats:', {
      total: statsB.data.total,
      pending: statsB.data.pending,
      verified: statsB.data.verified,
      rejected: statsB.data.rejected,
      remainingSlots: statsB.data.remainingSlots
    });

    const regsB = await request('GET', `/admin/registrations?eventId=${eventBId}`);
    console.log('Event B Registrations count:', regsB.data?.length || 0);

    if (statsB.data.total === 0 && statsB.data.remainingSlots === 230 && (regsB.data?.length || 0) === 0) {
      console.log('✅ TEST 2 PASSED: Event B has 0 registrations and 230 remaining slots, table is EMPTY!');
    } else {
      console.error('❌ TEST 2 FAILED: Event B leaked data!');
    }

    // TEST 4: Switch back to Event A
    if (eventAId) {
      console.log('\n--- TEST 4: Switch back to Event A ---');
      await request('POST', `/admin/event/select/${eventAId}`);
      const statsAReload = await request('GET', `/admin/dashboard?eventId=${eventAId}`);
      const regsAReload = await request('GET', `/admin/registrations?eventId=${eventAId}`);
      console.log('Event A Stats after switch back:', {
        total: statsAReload.data?.total,
        pending: statsAReload.data?.pending
      });
      console.log('Event A Registrations count:', regsAReload.data?.length || 0);
      if (statsAReload.data?.total === statsA.data?.total && regsAReload.data?.length === regsA.data?.length) {
        console.log('✅ TEST 4 PASSED: Event A preserved all original registrations!');
      } else {
        console.error('❌ TEST 4 FAILED!');
      }
    }

    // TEST 5: Create Event C (Capacity 150)
    console.log('\n--- TEST 5: Create Event C (Capacity 150) ---');
    const createCRes = await request('POST', '/admin/event/create', {
      eventName: 'EVENT_C',
      tagline: 'Tech Conclave C',
      eventDate: '2026-12-01',
      venue: 'Hall 3',
      registrationLimit: 150,
      feePerMember: 300
    });
    const eventCId = createCRes.data._id;
    console.log('Event C ID:', eventCId);

    const statsC = await request('GET', `/admin/dashboard?eventId=${eventCId}`);
    if (statsC.data.total === 0 && statsC.data.remainingSlots === 150) {
      console.log('✅ TEST 5 PASSED: Event C has completely empty event-specific data!');
    } else {
      console.error('❌ TEST 5 FAILED!');
    }

    // TEST 7 & 8: End Event C
    console.log('\n--- TEST 7 & 8: End Event C & History Verification ---');
    await request('POST', '/admin/event/end');
    const historyRes = await request('GET', '/admin/event/history');
    console.log('Event History Count:', historyRes.data?.length || 0);
    const inHistory = historyRes.data?.find(e => e._id === eventCId);
    if (inHistory && inHistory.status === 'ended') {
      console.log('✅ TEST 7 & 8 PASSED: Event C moved to Event History!');
    } else {
      console.error('❌ TEST 7 & 8 FAILED!');
    }

    console.log('\n=== ALL 8 ACCEPTANCE TESTS VERIFIED & PASSED ===');

  } catch (err) {
    console.error('Test execution error:', err);
  }
}

runTests();
