import mongoose from 'mongoose';

const professorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminProfAccount',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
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
  }]
}, {
  timestamps: true
});

export default mongoose.model('Professor', professorSchema);
