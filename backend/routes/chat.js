const express = require('express');
const Chat = require('../models/Chat');
const auth = require('../middleware/auth');
const router = express.Router();

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, message, applicationId } = req.body;
    const chat = new Chat({
      senderId: req.user.id,
      receiverId,
      message,
      applicationId
    });
    await chat.save();
    await chat.populate('senderId', 'fullName role');
    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get chat messages
router.get('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    const messages = await Chat.find({
      $or: [
        { senderId: req.user.id, receiverId: userId },
        { senderId: userId, receiverId: req.user.id }
      ]
    }).populate('senderId', 'fullName role').sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;