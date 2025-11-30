const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// In-memory storage
let users = [
  {
    _id: '1',
    fullName: 'Admin User',
    email: 'admin@test.com',
    password: '$2a$10$example', // password: admin123
    role: 'admin',
    profile: {}
  }
];

let jobs = [
  {
    _id: '1',
    title: 'Software Engineer',
    company: 'TechCorp',
    salary: '₹12 LPA',
    skills: 'React, Node.js, AWS',
    status: 'Open',
    employerId: '1'
  },
  {
    _id: '2',
    title: 'Data Analyst',
    company: 'DataCorp',
    salary: '₹8 LPA',
    skills: 'Python, SQL, PowerBI',
    status: 'Open',
    employerId: '1'
  }
];

let applications = [];
let interviews = [];
let chatMessages = [];

// Middleware
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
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

// Routes
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!', 
    timestamp: new Date(),
    status: 'success'
  });
});

// Auth routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: (users.length + 1).toString(),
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
        _id: user._id,
        id: user._id, 
        fullName: user.fullName, 
        email: user.email, 
        role: user.role,
        profile: user.profile
      } 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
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
        _id: user._id,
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

// User routes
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

// Job routes
app.get('/api/jobs', (req, res) => {
  try {
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Application routes
app.post('/api/applications', auth, (req, res) => {
  try {
    const { jobId } = req.body;
    
    const existingApp = applications.find(app => 
      app.studentId === req.user.id && app.jobId === jobId
    );

    if (existingApp) {
      return res.status(400).json({ error: 'Already applied for this job' });
    }

    const application = {
      _id: (applications.length + 1).toString(),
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

// Chat routes
app.post('/api/chat', auth, (req, res) => {
  try {
    const { receiverId, message, applicationId } = req.body;
    const chat = {
      _id: (chatMessages.length + 1).toString(),
      senderId: { _id: req.user.id, fullName: users.find(u => u._id === req.user.id)?.fullName },
      receiverId,
      message,
      applicationId,
      timestamp: new Date()
    };
    chatMessages.push(chat);
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/chat/:userId', auth, (req, res) => {
  try {
    const { userId } = req.params;
    const messages = chatMessages.filter(msg => 
      (msg.senderId._id === req.user.id && msg.receiverId === userId) ||
      (msg.senderId._id === userId && msg.receiverId === req.user.id)
    );
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Interview routes
app.get('/api/interviews/my', auth, (req, res) => {
  try {
    let userInterviews = [];
    if (req.user.role === 'student') {
      userInterviews = interviews.filter(i => i.studentId === req.user.id);
    } else if (req.user.role === 'employer') {
      userInterviews = interviews.filter(i => i.employerId === req.user.id);
    }
    res.json(userInterviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📍 Test: http://localhost:${PORT}/api/test`);
  console.log(`✅ Ready for frontend connections`);
});