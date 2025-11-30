const express = require('express');
const Interview = require('../models/Interview');
const auth = require('../middleware/auth');
const router = express.Router();

// Schedule interview
router.post('/', auth, async (req, res) => {
  try {
    const { studentId, jobId, date, time, notes } = req.body;
    const interview = new Interview({
      studentId,
      jobId,
      employerId: req.user.id,
      date,
      time,
      notes
    });
    await interview.save();
    await interview.populate(['studentId', 'jobId']);
    res.json(interview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user interviews
router.get('/my', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query.studentId = req.user.id;
    } else if (req.user.role === 'employer') {
      query.employerId = req.user.id;
    }
    
    const interviews = await Interview.find(query)
      .populate('studentId', 'fullName email')
      .populate('jobId', 'title company')
      .populate('employerId', 'fullName profile.companyName');
    res.json(interviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;