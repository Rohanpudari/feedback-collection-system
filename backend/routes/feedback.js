const express = require('express');
const Feedback = require('../models/Feedback');
const FormVersion = require('../models/FormVersion');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/feedback
// @desc    Submit feedback
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { responses, rating, comment } = req.body;

    // Get active form version
    const activeForm = await FormVersion.findOne({ isActive: true });
    if (!activeForm) {
      return res.status(400).json({ message: 'No active form version found' });
    }

    const feedback = await Feedback.create({
      userId: req.user._id,
      formVersion: activeForm.version,
      responses: responses || [],
      rating,
      comment
    });

    // Add history entry
    feedback.history.push({
      action: 'created',
      changedBy: req.user._id,
      changes: { status: 'pending' }
    });
    await feedback.save();

    // Decrypt for response
    const decryptedFeedback = feedback.decryptData();

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback: decryptedFeedback
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/feedback
// @desc    Get user's feedback
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('userId', 'name email');

    const decryptedFeedbacks = Feedback.decryptFeedbacks(feedbacks);

    res.json({
      success: true,
      count: decryptedFeedbacks.length,
      feedbacks: decryptedFeedbacks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/feedback/:id
// @desc    Get single feedback
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id)
      .populate('userId', 'name email');

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    // Check if user owns the feedback or is admin
    if (feedback.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const decryptedFeedback = feedback.decryptData();

    res.json({
      success: true,
      feedback: decryptedFeedback
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

