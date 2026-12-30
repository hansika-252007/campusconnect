const mongoose = require('mongoose');

const SkillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Technical', 'Soft Skills', 'Language', 'Tool', 'Other'],
      default: 'Technical'
    },
    proficiency: {
      type: Number,
      min: [0, 'Proficiency must be between 0 and 100'],
      max: [100, 'Proficiency must be between 0 and 100'],
      default: 0
    },
    targetProficiency: {
      type: Number,
      min: [0, 'Target proficiency must be between 0 and 100'],
      max: [100, 'Target proficiency must be between 0 and 100'],
      default: 100
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Skill', SkillSchema);
