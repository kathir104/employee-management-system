import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Employee from './models/Employee.js';
import connectDB from './config/db.js';

dotenv.config();

const employeesData = [
  {
    fullName: 'John Doe',
    email: 'john.doe@empsphere.com',
    mobile: '+1122334455',
    department: 'IT',
    designation: 'Lead Architect',
    joiningDate: new Date('2025-04-10'),
    status: 'Active',
    avatar: ''
  },
  {
    fullName: 'Jane Smith',
    email: 'jane.smith@empsphere.com',
    mobile: '+1987654321',
    department: 'HR',
    designation: 'Talent Acquisition Manager',
    joiningDate: new Date('2025-05-15'),
    status: 'Active',
    avatar: ''
  },
  {
    fullName: 'Bob Johnson',
    email: 'bob.johnson@empsphere.com',
    mobile: '+1555666777',
    department: 'Finance',
    designation: 'Senior Analyst',
    joiningDate: new Date('2025-03-20'),
    status: 'Inactive',
    avatar: ''
  },
  {
    fullName: 'Alice Williams',
    email: 'alice.williams@empsphere.com',
    mobile: '+1222333444',
    department: 'Marketing',
    designation: 'Social Media Specialist',
    joiningDate: new Date('2025-06-01'),
    status: 'Active',
    avatar: ''
  },
  {
    fullName: 'Charlie Brown',
    email: 'charlie.brown@empsphere.com',
    mobile: '+1444555666',
    department: 'Sales',
    designation: 'Account Director',
    joiningDate: new Date('2025-06-12'),
    status: 'Active',
    avatar: ''
  }
];

async function seedDatabase() {
  try {
    await connectDB();
    
    console.log('Clearing existing employee records...');
    await Employee.deleteMany({});
    
    console.log('Inserting seed records...');
    const result = await Employee.insertMany(employeesData);
    console.log(`Seeded ${result.length} employee records successfully.`);

    mongoose.connection.close();
    console.log('Database seeding process complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
