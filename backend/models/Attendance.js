const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    subject: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true
    },
    totalClasses: {
      type: Number,
      required: [true, 'Total classes is required'],
      min: [0, 'Total classes cannot be negative']
    },
    attendedClasses: {
      type: Number,
      required: [true, 'Attended classes is required'],
      min: [0, 'Attended classes cannot be negative']
    }
  },
  { timestamps: true }
);

// Virtual for attendance percentage
AttendanceSchema.virtual('percentage').get(function () {
  if (this.totalClasses === 0) return 0;
  return Math.round((this.attendedClasses / this.totalClasses) * 100);
});

AttendanceSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
