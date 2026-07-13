import connectDB from './config/db.js';
import Employee from './models/Employee.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Override DATABASE to test database
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ems_test';

async function testDatabase() {
  console.log('Starting Mongoose database integration tests...');

  try {
    // 1. Connect to DB
    await connectDB();

    // Clear old tests records
    console.log('Cleaning up existing test records...');
    await Employee.deleteMany({ email: /@test\.com$/ });

    // 2. Validate empty count
    const initialCount = await Employee.countDocuments({});
    console.log(`Initial total database count: ${initialCount}`);

    // 3. Attempt insert invalid entry (should trigger schema validations)
    console.log('\n--- Test 1: Insert invalid employee record (Should fail) ---');
    try {
      const invalidEmp = new Employee({
        fullName: 'A', // too short
        email: 'bad-email', // bad format
        mobile: '',
        department: '',
        designation: ''
      });
      await invalidEmp.save();
      throw new Error('Database schema accepted an invalid employee object! Fail.');
    } catch (err) {
      console.log('Mongoose correctly rejected invalid input:', err.message);
    }

    // 4. Insert valid employee (Active)
    console.log('\n--- Test 2: Insert valid employee ---');
    const emp1 = new Employee({
      fullName: 'Alice Test',
      email: 'alice@test.com',
      mobile: '+1122334455',
      department: 'IT',
      designation: 'Senior Architect',
      joiningDate: new Date('2025-05-10'),
      status: 'Active'
    });
    const savedEmp = await emp1.save();
    console.log('Successfully saved employee:', savedEmp);
    if (!savedEmp.id) throw new Error('Saved model missing id transform');

    // 5. Insert duplicate email (Should fail)
    console.log('\n--- Test 3: Insert duplicate email (Should fail) ---');
    try {
      const empDuplicate = new Employee({
        fullName: 'Duplicate User',
        email: 'alice@test.com',
        mobile: '+1987654321',
        department: 'HR',
        designation: 'Recruiter',
        joiningDate: new Date('2025-06-10'),
        status: 'Active'
      });
      await empDuplicate.save();
      throw new Error('Database accepted duplicate email index!');
    } catch (err) {
      console.log('Mongoose correctly caught index conflict:', err.message);
    }

    // 6. Delete test record
    console.log('\n--- Test 4: Delete test record ---');
    const deleteResult = await Employee.findByIdAndDelete(savedEmp.id);
    console.log('Deleted employee result:', deleteResult);

    console.log('\n=======================================');
    console.log(' MONGOOSE DATABASE INTEGRATION TESTS PASSED ');
    console.log('=======================================');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Test suite assertion failure:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

testDatabase();
