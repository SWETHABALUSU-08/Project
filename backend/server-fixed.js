const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Storage
let users = [];
let jobs = [
  { _id: '1', title: 'Software Engineer', company: 'TechCorp', salary: '₹12 LPA', skills: 'React, Node.js' },
  { _id: '2', title: 'Data Analyst', company: 'DataCorp', salary: '₹8 LPA', skills: 'Python, SQL' }
];
let applications = [];

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  
  try {
    req.user = jwt.verify(token, 'secret');
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Routes
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend working!', timestamp: new Date() });
});

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User exists' });
    }

    const user = {
      _id: String(users.length + 1),
      fullName, email, role,
      password: await bcrypt.hash(password, 10),
      profile: {}
    };
    users.push(user);
    
    const token = jwt.sign({ id: user._id, role }, 'secret');
    res.json({ token, user: { _id: user._id, id: user._id, fullName, email, role, profile: {} } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, 'secret');
    res.json({ token, user: { _id: user._id, id: user._id, fullName: user.fullName, email, role: user.role, profile: user.profile } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/profile', auth, (req, res) => {
  const user = users.find(u => u._id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

app.put('/api/users/profile', auth, (req, res) => {
  const userIndex = users.findIndex(u => u._id === req.user.id);
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
  
  users[userIndex].profile = { ...users[userIndex].profile, ...req.body };
  const { password, ...userWithoutPassword } = users[userIndex];
  res.json(userWithoutPassword);
});

app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

app.post('/api/applications', auth, (req, res) => {
  const { jobId } = req.body;
  
  if (applications.find(app => app.studentId === req.user.id && app.jobId === jobId)) {
    return res.status(400).json({ error: 'Already applied' });
  }

  const application = {
    _id: String(applications.length + 1),
    studentId: req.user.id,
    jobId,
    status: 'Pending',
    appliedDate: new Date()
  };
  applications.push(application);
  res.json(application);
});

app.get('/api/applications/my-applications', auth, (req, res) => {
  const userApps = applications
    .filter(app => app.studentId === req.user.id)
    .map(app => ({ ...app, jobId: jobs.find(job => job._id === app.jobId) }));
  res.json(userApps);
});

app.get('/api/interviews/my', auth, (req, res) => {
  res.json([]);
});

app.post('/api/chat', auth, (req, res) => {
  res.json({ _id: '1', senderId: { _id: req.user.id }, message: req.body.message, timestamp: new Date() });
});

app.get('/api/chat/:userId', auth, (req, res) => {
  res.json([]);
});

app.listen(3001, () => {
  console.log('🚀 Server running on http://localhost:3001');
});