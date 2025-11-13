const express = require('express');
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const csvWriter = require('csv-writer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

// @route   GET /api/admin/analytics
// @desc    Get feedback analytics
// @access  Private/Admin
router.get('/analytics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date filter
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Total feedback count
    const totalFeedback = await Feedback.countDocuments(dateFilter);

    // Feedback by status
    const byStatus = await Feedback.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Average rating
    const avgRating = await Feedback.aggregate([
      { $match: { ...dateFilter, rating: { $exists: true } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);

    // Feedback by date (for trends)
    const byDate = await Feedback.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Rating distribution
    const ratingDistribution = await Feedback.aggregate([
      { $match: { ...dateFilter, rating: { $exists: true } } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Feedback by form version
    const byVersion = await Feedback.aggregate([
      { $match: dateFilter },
      { $group: { _id: '$formVersion', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        totalFeedback,
        byStatus: byStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        averageRating: avgRating[0]?.avgRating || 0,
        byDate,
        ratingDistribution: ratingDistribution.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        byVersion: byVersion.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/feedback
// @desc    Get all feedback with filters
// @access  Private/Admin
router.get('/feedback', async (req, res) => {
  try {
    const { status, rating, userId, startDate, endDate, formVersion, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (rating) filter.rating = parseInt(rating);
    if (userId) filter.userId = userId;
    if (formVersion) filter.formVersion = parseInt(formVersion);
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const feedbacks = await Feedback.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(filter);

    const decryptedFeedbacks = Feedback.decryptFeedbacks(feedbacks);

    res.json({
      success: true,
      count: decryptedFeedbacks.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      feedbacks: decryptedFeedbacks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/feedback/:id
// @desc    Update feedback
// @access  Private/Admin
router.put('/feedback/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    const oldData = {
      status: feedback.status,
      comment: feedback.comment
    };

    // Update fields
    if (req.body.status) feedback.status = req.body.status;
    if (req.body.comment !== undefined) feedback.comment = req.body.comment;

    // Add history entry
    feedback.history.push({
      action: 'updated',
      changedBy: req.user._id,
      changes: {
        old: oldData,
        new: {
          status: feedback.status,
          comment: feedback.comment
        }
      }
    });

    await feedback.save();
    const decryptedFeedback = feedback.decryptData();

    res.json({
      success: true,
      message: 'Feedback updated successfully',
      feedback: decryptedFeedback
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/admin/feedback/:id
// @desc    Delete feedback
// @access  Private/Admin
router.delete('/feedback/:id', async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    await Feedback.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/export/csv
// @desc    Export feedback as CSV
// @access  Private/Admin
router.get('/export/csv', async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    const decryptedFeedbacks = Feedback.decryptFeedbacks(feedbacks);

    const csvPath = path.join(__dirname, '../temp/feedback-export.csv');
    const dir = path.dirname(csvPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const writer = csvWriter.createObjectCsvWriter({
      path: csvPath,
      header: [
        { id: 'id', title: 'ID' },
        { id: 'user', title: 'User' },
        { id: 'email', title: 'Email' },
        { id: 'rating', title: 'Rating' },
        { id: 'comment', title: 'Comment' },
        { id: 'status', title: 'Status' },
        { id: 'formVersion', title: 'Form Version' },
        { id: 'createdAt', title: 'Created At' }
      ]
    });

    const records = decryptedFeedbacks.map(fb => ({
      id: fb._id,
      user: fb.userId?.name || 'N/A',
      email: fb.userId?.email || 'N/A',
      rating: fb.rating || 'N/A',
      comment: fb.comment || 'N/A',
      status: fb.status,
      formVersion: fb.formVersion,
      createdAt: new Date(fb.createdAt).toISOString()
    }));

    await writer.writeRecords(records);

    res.download(csvPath, 'feedback-export.csv', (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up
      setTimeout(() => {
        if (fs.existsSync(csvPath)) {
          fs.unlinkSync(csvPath);
        }
      }, 1000);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/export/pdf
// @desc    Export feedback as PDF
// @access  Private/Admin
router.get('/export/pdf', async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100); // Limit for PDF

    const decryptedFeedbacks = Feedback.decryptFeedbacks(feedbacks);

    const pdfPath = path.join(__dirname, '../temp/feedback-export.pdf');
    const dir = path.dirname(pdfPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const doc = new PDFDocument();
    doc.pipe(fs.createWriteStream(pdfPath));

    doc.fontSize(20).text('Feedback Export', { align: 'center' });
    doc.moveDown();

    decryptedFeedbacks.forEach((fb, index) => {
      doc.fontSize(14).text(`Feedback #${index + 1}`, { underline: true });
      doc.fontSize(10);
      doc.text(`User: ${fb.userId?.name || 'N/A'} (${fb.userId?.email || 'N/A'})`);
      doc.text(`Rating: ${fb.rating || 'N/A'}`);
      doc.text(`Status: ${fb.status}`);
      doc.text(`Date: ${new Date(fb.createdAt).toLocaleString()}`);
      if (fb.comment) {
        doc.text(`Comment: ${fb.comment}`);
      }
      doc.moveDown();
    });

    doc.end();

    // Wait for PDF to be written
    await new Promise((resolve) => {
      doc.on('end', resolve);
    });

    res.download(pdfPath, 'feedback-export.pdf', (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up
      setTimeout(() => {
        if (fs.existsSync(pdfPath)) {
          fs.unlinkSync(pdfPath);
        }
      }, 1000);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

