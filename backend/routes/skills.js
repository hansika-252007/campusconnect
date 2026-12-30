const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Skill = require('../models/Skill');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET all skills
router.get('/', async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user._id }).sort({ category: 1, name: 1 });
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST create skill
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Skill name is required'),
    body('proficiency').isInt({ min: 0, max: 100 }).withMessage('Proficiency must be between 0 and 100')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
      const skill = await Skill.create({ user: req.user._id, ...req.body });
      res.status(201).json(skill);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// PUT update skill
router.put(
  '/:id',
  [
    body('name').trim().notEmpty().withMessage('Skill name is required'),
    body('proficiency').isInt({ min: 0, max: 100 }).withMessage('Proficiency must be between 0 and 100')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
      const skill = await Skill.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        req.body,
        { new: true, runValidators: true }
      );
      if (!skill) return res.status(404).json({ message: 'Skill not found' });
      res.json(skill);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// DELETE skill
router.delete('/:id', async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!skill) return res.status(404).json({ message: 'Skill not found' });
    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
