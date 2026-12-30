const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/auth');

// All routes protected
router.use(protect);

// GET all attendance records for user
router.get('/', async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST create attendance record
router.post(
  '/',
  [
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('totalClasses').isInt({ min: 0 }).withMessage('Total classes must be a non-negative integer'),
    body('attendedClasses').isInt({ min: 0 }).withMessage('Attended classes must be a non-negative integer')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { subject, totalClasses, attendedClasses } = req.body;

    if (attendedClasses > totalClasses) {
      return res.status(400).json({ message: 'Attended classes cannot exceed total classes' });
    }

    try {
      const record = await Attendance.create({
        user: req.user._id,
        subject,
        totalClasses,
        attendedClasses
      });
      res.status(201).json(record);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// PUT update attendance record
router.put(
  '/:id',
  [
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('totalClasses').isInt({ min: 0 }).withMessage('Total classes must be a non-negative integer'),
    body('attendedClasses').isInt({ min: 0 }).withMessage('Attended classes must be a non-negative integer')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { subject, totalClasses, attendedClasses } = req.body;

    if (attendedClasses > totalClasses) {
      return res.status(400).json({ message: 'Attended classes cannot exceed total classes' });
    }

    try {
      const record = await Attendance.findOne({ _id: req.params.id, user: req.user._id });
      if (!record) return res.status(404).json({ message: 'Record not found' });

      record.subject = subject;
      record.totalClasses = totalClasses;
      record.attendedClasses = attendedClasses;
      await record.save();
      res.json(record);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// DELETE attendance record
router.delete('/:id', async (req, res) => {
  try {
    const record = await Attendance.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
