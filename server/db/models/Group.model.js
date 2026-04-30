import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema({
  groupName: {
    type: String,
    required: [true, 'Group name is required'],
    trim: true
  },
  courseCode: {
    type: String,
    required: [true, 'Course code is required'],
    trim: true,
    uppercase: true
  },
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true
  }
}, {
  timestamps: true
});

// Compound index to ensure unique group names per course
groupSchema.index({ groupName: 1, courseCode: 1 }, { unique: true });

export default mongoose.model('Group', groupSchema);
