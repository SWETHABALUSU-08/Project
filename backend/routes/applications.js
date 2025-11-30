const express = require('express');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const router = express.Router();

// Apply for job
router.post('/', auth, async (req, res) => {
  try {
    const { jobId } = req.body;
    
    const existingApp = await Application.findOne({
      studentId: req.user.id,
      jobId
    });

    if (existingApp) {
      return res.status(400).json({ error: 'Already applied' });
    }

    const application = new Application({
      studentId: req.user.id,
      jobId
    });

    await application.save();
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get student's applications
router.get('/my-applications', auth, async (req, res) => {
  try {
    const applications = await Application.find({ studentId: req.user.id })
      .populate('jobId', 'title company salary skills');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all applications (admin/officer only)
router.get('/', auth, async (req, res) => {
  try {
    if (!['admin', 'officer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const applications = await Application.find()
      .populate('studentId', 'fullName email')
      .populate('jobId', 'title company');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update application status
router.put('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'officer', 'employer'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;