// Using native global fetch in Node.js v22

const PORT = process.env.PORT || 5001;
const BASE_URL = `http://localhost:${PORT}/api/employees`;
const HEALTH_URL = `http://localhost:${PORT}/health`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitAndTest() {
  console.log('Starting API integration tests...');
  
  // 1. Wait for server to become healthy
  let attempts = 5;
  let healthy = false;
  while (attempts > 0) {
    try {
      const response = await fetch(HEALTH_URL);
      if (response.ok) {
        healthy = true;
        console.log('Backend server is healthy and ready.');
        break;
      }
    } catch (e) {
      console.log(`Server not ready yet, retrying... (${attempts} attempts left)`);
    }
    attempts--;
    await sleep(1500);
  }

  if (!healthy) {
    console.error('Server failed to start in time.');
    process.exit(1);
  }

  try {
    // 2. Fetch initial stats
    console.log('\n--- Test 1: Fetch initial statistics ---');
    const statsRes1 = await fetch(`${BASE_URL}/stats`);
    const statsData1 = await statsRes1.json();
    console.log('Initial stats response:', statsData1);
    if (statsData1.data.total !== 0) throw new Error('Initial total employees should be 0');

    // 3. Post invalid employee
    console.log('\n--- Test 2: Create employee with invalid data (should fail) ---');
    const invalidEmp = { fullName: '', email: 'invalid-email', mobile: '123', department: 'IT', designation: 'Developer', joiningDate: 'invalid-date' };
    const createRes1 = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidEmp)
    });
    console.log('Invalid create response status:', createRes1.status);
    const createData1 = await createRes1.json();
    console.log('Invalid create messages:', createData1.errors);
    if (createRes1.status !== 400) throw new Error('Should reject invalid employee input with 400 Bad Request');

    // 4. Post valid employee (Active)
    console.log('\n--- Test 3: Create employee 1 (John Doe - Active) ---');
    const emp1 = { fullName: 'John Doe', email: 'john.doe@example.com', mobile: '+1234567890', department: 'Engineering', designation: 'Software Engineer', joiningDate: '2025-01-15', status: 'Active' };
    const createRes2 = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emp1)
    });
    console.log('Create Emp 1 status:', createRes2.status);
    const createData2 = await createRes2.json();
    console.log('Create Emp 1 response:', createData2);
    if (createRes2.status !== 201) throw new Error('Should create employee with 201 Created');
    const johnId = createData2.data.id;

    // 5. Post duplicate email
    console.log('\n--- Test 4: Create employee with duplicate email (should fail) ---');
    const empDuplicate = { fullName: 'John Dupe', email: 'john.doe@example.com', mobile: '+1234567899', department: 'Engineering', designation: 'QA Engineer', joiningDate: '2025-02-15', status: 'Active' };
    const createRes3 = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(empDuplicate)
    });
    console.log('Duplicate create status:', createRes3.status);
    if (createRes3.status !== 409) throw new Error('Should reject duplicate email with 409 Conflict');

    // 6. Post employee 2 (Jane Smith - Inactive)
    console.log('\n--- Test 5: Create employee 2 (Jane Smith - Inactive) ---');
    const emp2 = { fullName: 'Jane Smith', email: 'jane.smith@example.com', mobile: '+1987654321', department: 'Product', designation: 'Product Manager', joiningDate: '2025-03-01', status: 'Inactive' };
    const createRes4 = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emp2)
    });
    console.log('Create Emp 2 status:', createRes4.status);
    const createData4 = await createRes4.json();
    if (createRes4.status !== 201) throw new Error('Should create employee 2 with 201 Created');
    const janeId = createData4.data.id;

    // 7. Verify stats again
    console.log('\n--- Test 6: Verify updated statistics ---');
    const statsRes2 = await fetch(`${BASE_URL}/stats`);
    const statsData2 = await statsRes2.json();
    console.log('Updated stats response:', statsData2);
    if (statsData2.data.total !== 2 || statsData2.data.active !== 1 || statsData2.data.inactive !== 1) {
      throw new Error('Statistics do not match expected totals (Total: 2, Active: 1, Inactive: 1)');
    }

    // 8. Fetch and search employees list
    console.log('\n--- Test 7: Fetch and search listing ---');
    const listRes = await fetch(`${BASE_URL}?search=Jane`);
    const listData = await listRes.json();
    console.log('Search "Jane" response count:', listData.count);
    console.log('Search "Jane" items:', listData.data);
    if (listData.count !== 1 || listData.data[0].fullName !== 'Jane Smith') {
      throw new Error('Search criteria failed to filter correctly.');
    }

    // 9. Update employee (Update Jane to active)
    console.log('\n--- Test 8: Update employee 2 status to Active ---');
    const updatedJane = { ...emp2, status: 'Active' };
    const updateRes = await fetch(`${BASE_URL}/${janeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedJane)
    });
    console.log('Update status code:', updateRes.status);
    const updateData = await updateRes.json();
    console.log('Update response:', updateData);
    if (updateRes.status !== 200 || updateData.data.status !== 'Active') {
      throw new Error('Update failed');
    }

    // 10. Delete employee
    console.log('\n--- Test 9: Delete employee 1 (John Doe) ---');
    const deleteRes = await fetch(`${BASE_URL}/${johnId}`, { method: 'DELETE' });
    console.log('Delete status code:', deleteRes.status);
    if (deleteRes.status !== 200) throw new Error('Delete failed');

    // 11. Final Stats Check
    console.log('\n--- Test 10: Verify final stats after delete and status update ---');
    const statsRes3 = await fetch(`${BASE_URL}/stats`);
    const statsData3 = await statsRes3.json();
    console.log('Final stats response:', statsData3);
    if (statsData3.data.total !== 1 || statsData3.data.active !== 1 || statsData3.data.inactive !== 0) {
      throw new Error('Final statistics are incorrect');
    }

    console.log('\n=======================================');
    console.log(' ALL BACKEND API INTEGRATION TESTS PASSED ');
    console.log('=======================================');
    process.exit(0);
  } catch (error) {
    console.error('Test suite encountered an assertion failure:', error.message);
    process.exit(1);
  }
}

waitAndTest();
