const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// In-memory storage (for testing without MongoDB)
let users = [];
let jobs = [
  {
    _id: '1',
    title: 'Software Engineer',
    company: 'TechCorp',
    salary: '₹12 LPA',
    skills: 'React, Node.js, AWS',
    status: 'Open'
  },
  {
    _id: '2',
    title: 'Data Analyst',
    company: 'DataCorp',
    salary: '₹8 LPA',
    skills: 'Python, SQL, PowerBI',
    status: 'Open'
  }
];
let applications = [];

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  try {
    const decoded = jwt.verify(token, 'placement_portal_secret_key_2025');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!', timestamp: new Date(), mode: 'local' });
});

// Signup
app.post('/api/auth/signup', async (req, res) => {
  try {
    console.log('Signup request:', req.body);
    const { fullName, email, password, role } = req.body;
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: Date.now().toString(),
      fullName,
      email,
      password: hashedPassword,
      role,
      profile: {}
    };

    users.push(user);
    
    const token = jwt.sign({ id: user._id, role: user.role }, 'placement_portal_secret_key_2025');
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        fullName: user.fullName, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    console.log('Login request:', req.body);
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, 'placement_portal_secret_key_2025');
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        fullName: user.fullName, 
        email: user.email, 
        role: user.role,
        profile: user.profile
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user profile
app.get('/api/users/profile', auth, (req, res) => {
  try {
    const user = users.find(u => u._id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
app.put('/api/users/profile', auth, (req, res) => {
  try {
    const userIndex = users.findIndex(u => u._id === req.user.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    users[userIndex].profile = { ...users[userIndex].profile, ...req.body };
    const { password, ...userWithoutPassword } = users[userIndex];
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all jobs
app.get('/api/jobs', (req, res) => {
  try {
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply for job
app.post('/api/applications', auth, (req, res) => {
  try {
    const { jobId } = req.body;
    
    const existingApp = applications.find(app => 
      app.studentId === req.user.id && app.jobId === jobId
    );

    if (existingApp) {
      return res.status(400).json({ error: 'Already applied' });
    }

    const application = {
      _id: Date.now().toString(),
      studentId: req.user.id,
      jobId,
      status: 'Pending',
      appliedDate: new Date()
    };

    applications.push(application);
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student's applications
app.get('/api/applications/my-applications', auth, (req, res) => {
  try {
    const userApplications = applications
      .filter(app => app.studentId === req.user.id)
      .map(app => ({
        ...app,
        jobId: jobs.find(job => job._id === app.jobId)
      }));
    res.json(userApplications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Local server running on http://localhost:${PORT}`);
  console.log(`📍 Test endpoint: http://localhost:${PORT}/api/test`);
  console.log(`💾 Using in-memory storage (no database required)`);
});