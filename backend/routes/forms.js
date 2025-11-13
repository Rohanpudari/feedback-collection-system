const express = require('express');
const FormVersion = require('../models/FormVersion');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/forms/active
// @desc    Get active form version
// @access  Public (for feedback submission)
router.get('/active', async (req, res) => {
  try {
    const activeForm = await FormVersion.findOne({ isActive: true });
    if (!activeForm) {
      return res.status(404).json({ message: 'No active form found' });
    }
    res.json({
      success: true,
      form: activeForm
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// All other routes require admin
router.use(protect);
router.use(adminOnly);

// @route   GET /api/forms
// @desc    Get all form versions
// @access  Private/Admin
router.get('/', async (req, res) => {
  try {
    const forms = await FormVersion.find()
      .populate('createdBy', 'name email')
      .sort({ version: -1 });
    res.json({
      success: true,
      count: forms.length,
      forms
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/forms
// @desc    Create new form version
// @access  Private/Admin
router.post('/', async (req, res) => {
  try {
    const { questions } = req.body;

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'Please provide questions array' });
    }

    // Get latest version number
    const latestForm = await FormVersion.findOne().sort({ version: -1 });
    const newVersion = latestForm ? latestForm.version + 1 : 1;

    const formVersion = await FormVersion.create({
      version: newVersion,
      questions,
      isActive: true, // New version becomes active
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Form version created successfully',
      form: formVersion
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/forms/:id
// @desc    Update form version
// @access  Private/Admin
router.put('/:id', async (req, res) => {
  try {
    const { questions, isActive } = req.body;

    const formVersion = await FormVersion.findById(req.params.id);
    if (!formVersion) {
      return res.status(404).json({ message: 'Form version not found' });
    }

    if (questions) formVersion.questions = questions;
    if (isActive !== undefined) formVersion.isActive = isActive;

    await formVersion.save();

    res.json({
      success: true,
      message: 'Form version updated successfully',
      form: formVersion
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/forms/:id
// @desc    Delete form version
// @access  Private/Admin
router.delete('/:id', async (req, res) => {
  try {
    const formVersion = await FormVersion.findById(req.params.id);
    if (!formVersion) {
      return res.status(404).json({ message: 'Form version not found' });
    }

    if (formVersion.isActive) {
      return res.status(400).json({ message: 'Cannot delete active form version' });
    }

    await FormVersion.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Form version deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

