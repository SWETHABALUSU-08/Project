const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');
require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Job.deleteMany({});

    // Create sample users
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const users = await User.insertMany([
      {
        fullName: 'Admin User',
        email: 'admin@placement.com',
        password: hashedPassword,
        role: 'admin'
      },
      {
        fullName: 'John Student',
        email: 'student@placement.com',
        password: hashedPassword,
        role: 'student'
      },
      {
        fullName: 'TechCorp HR',
        email: 'employer@placement.com',
        password: hashedPassword,
        role: 'employer'
      },
      {
        fullName: 'Placement Officer',
        email: 'officer@placement.com',
        password: hashedPassword,
        role: 'officer'
      }
    ]);

    // Create sample jobs
    const employer = users.find(u => u.role === 'employer');
    
    await Job.insertMany([
      {
        title: 'Frontend Developer',
        company: 'TechCorp',
        salary: '₹12 LPA',
        skills: 'React, JavaScript, CSS',
        lastDate: new Date('2025-12-31'),
        employerId: employer._id
      },
      {
        title: 'Backend Engineer',
        company: 'DataSoft',
        salary: '₹14 LPA',
        skills: 'Node.js, MongoDB, Express',
        lastDate: new Date('2025-12-31'),
        employerId: employer._id
      },
      {
        title: 'Data Analyst',
        company: 'Analytics Pro',
        salary: '₹8 LPA',
        skills: 'Python, SQL, Tableau',
        lastDate: new Date('2025-12-31'),
        employerId: employer._id
      }
    ]);

    console.log('✅ Sample data inserted successfully!');
    console.log('Login credentials:');
    console.log('Admin: admin@placement.com / password123');
    console.log('Student: student@placement.com / password123');
    console.log('Employer: employer@placement.com / password123');
    console.log('Officer: officer@placement.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();