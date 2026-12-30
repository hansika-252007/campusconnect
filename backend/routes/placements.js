const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Placement = require('../models/Placement');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET all placements
router.get('/', async (req, res) => {
  try {
    const placements = await Placement.find({ user: req.user._id }).sort({ appliedDate: -1 });
    res.json(placements);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST create placement
router.post(
  '/',
  [
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('role').trim().notEmpty().withMessage('Job role is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
      const placement = await Placement.create({
        user: req.user._id,
        ...req.body
      });
      res.status(201).json(placement);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// PUT update placement
router.put(
  '/:id',
  [
    body('company').trim().notEmpty().withMessage('Company name is required'),
    body('role').trim().notEmpty().withMessage('Job role is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
      const placement = await Placement.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        req.body,
        { new: true, runValidators: true }
      );
      if (!placement) return res.status(404).json({ message: 'Placement record not found' });
      res.json(placement);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// DELETE placement
router.delete('/:id', async (req, res) => {
  try {
    const placement = await Placement.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!placement) return res.status(404).json({ message: 'Placement record not found' });
    res.json({ message: 'Placement record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
