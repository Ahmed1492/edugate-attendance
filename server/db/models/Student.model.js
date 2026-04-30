import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  studentname: {
    type: String,
    required: [true, 'Student name is required'],
    trim: true
  },
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentAccount',
    required: true
  },
  courses: [{
    coursename: {
      type: String,
      required: true
    },
    code: {
      type: String,
      required: true
    },
    group: {
      type: String,
      required: true
    }
  }],
  studentAttend: {
    type: [[Boolean]],
    default: []
  }
}, {
  timestamps: true
});

export default mongoose.model('Student', studentSchema);
