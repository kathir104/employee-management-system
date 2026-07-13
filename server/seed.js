import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Employee from './models/Employee.js';
import Department from './models/Department.js';

dotenv.config();

// Override DATABASE to development database
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ems';

const departmentsData = [
  { departmentName: 'IT', departmentHead: 'John Doe', description: 'Information Technology and infrastructure support' },
  { departmentName: 'HR', departmentHead: 'Jane Smith', description: 'Human Resource, recruitment and onboarding' },
  { departmentName: 'Finance', departmentHead: 'Bob Johnson', description: 'Accounts, budgets, auditing and finance management' },
  { departmentName: 'Sales', departmentHead: 'Charlie Brown', description: 'Customer relations and sales targets' }
];

async function seedDatabase() {
  try {
    await connectDB();

    console.log('Clearing database collections...');
    await User.deleteMany({});
    await Employee.deleteMany({});
    await Department.deleteMany({});

    console.log('Inserting departments...');
    await Department.insertMany(departmentsData);
    console.log('Departments seeded successfully.');

    // 1. Create Admin User (no employee record needed, admin manages system)
    console.log('Creating Admin Account...');
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@empsphere.com',
      password: 'admin123', // auto hashed on save
      role: 'Admin'
    });
    await adminUser.save();
    console.log('Admin account created successfully.');

    // 2. Create Manager User & Employee profile (Jane Smith)
    console.log('Creating Manager Account & Employee Profile...');
    const managerUser = new User({
      name: 'Jane Smith',
      email: 'manager@empsphere.com',
      password: 'manager123',
      role: 'Manager'
    });
    await managerUser.save();

    const managerEmployee = new Employee({
      fullName: 'Jane Smith',
      email: 'manager@empsphere.com',
      mobile: '+1987654321',
      department: 'HR',
      designation: 'Talent Acquisition Manager',
      joiningDate: new Date('2025-01-15'),
      status: 'Active',
      profileImage: '',
      address: '456 Manager Lane, Suite A',
      emergencyContact: 'Emergency Contact: Mr. Smith (+1555666777)',
      userId: managerUser._id
    });
    await managerEmployee.save();
    console.log('Manager profile created successfully.');

    // 3. Create Employee User & Employee profile (Alice Williams)
    console.log('Creating Employee Account & Employee Profile...');
    const employeeUser = new User({
      name: 'Alice Williams',
      email: 'employee@empsphere.com',
      password: 'employee123',
      role: 'Employee'
    });
    await employeeUser.save();

    const employeeEmployee = new Employee({
      fullName: 'Alice Williams',
      email: 'employee@empsphere.com',
      mobile: '+1122334455',
      department: 'IT',
      designation: 'Software Specialist',
      joiningDate: new Date('2025-05-20'),
      status: 'Active',
      profileImage: '',
      address: '789 Staff Boulevard, Apt 104',
      emergencyContact: 'Emergency Contact: Mrs. Williams (+1444555666)',
      userId: employeeUser._id
    });
    await employeeEmployee.save();
    console.log('Employee profile created successfully.');

    // 4. Seed subordinate Employees
    console.log('Seeding other staff profiles...');
    
    // John Doe (IT)
    const johnUser = new User({
      name: 'John Doe',
      email: 'john.doe@empsphere.com',
      password: 'employee123',
      role: 'Employee'
    });
    await johnUser.save();
    
    const johnEmp = new Employee({
      fullName: 'John Doe',
      email: 'john.doe@empsphere.com',
      mobile: '+1555444333',
      department: 'IT',
      designation: 'Senior Lead Architect',
      joiningDate: new Date('2025-04-10'),
      status: 'Active',
      address: '123 Tech Road, Silicon Valley',
      emergencyContact: 'Mrs. Doe (+1555777888)',
      userId: johnUser._id
    });
    await johnEmp.save();

    // Bob Johnson (Finance)
    const bobUser = new User({
      name: 'Bob Johnson',
      email: 'bob.johnson@empsphere.com',
      password: 'employee123',
      role: 'Employee'
    });
    await bobUser.save();

    const bobEmp = new Employee({
      fullName: 'Bob Johnson',
      email: 'bob.johnson@empsphere.com',
      mobile: '+1666777888',
      department: 'Finance',
      designation: 'Senior Financial Analyst',
      joiningDate: new Date('2025-03-20'),
      status: 'Inactive',
      address: '12 Ledger Lane, Financial District',
      emergencyContact: 'Mr. Johnson Sr. (+1666555444)',
      userId: bobUser._id
    });
    await bobEmp.save();

    console.log('===============================================');
    console.log(' ALL DATA SEEDED SUCCESSFULLY WITH MULTI-ROLES');
    console.log(' Demo Logins:');
    console.log(' 1. Admin: admin@empsphere.com / admin123');
    console.log(' 2. Manager: manager@empsphere.com / manager123');
    console.log(' 3. Employee: employee@empsphere.com / employee123');
    console.log('===============================================');

    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding database failed:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();
