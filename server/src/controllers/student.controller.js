import Student from '../../db/models/Student.model.js';

export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().populate('accountId', 'name email phoneNumber');
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('accountId', 'name email phoneNumber username');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addCourseToStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const course = req.body;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Check if course already exists
    const exists = student.courses.some(c => c.code === course.code);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Student already enrolled in this course' });
    }

    student.courses.push(course);
    // Initialize attendance array with 14 false values
    student.studentAttend.push(new Array(14).fill(false));
    await student.save();

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const removeCourseFromStudent = async (req, res) => {
  try {
    const { id, courseCode } = req.params;

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const courseIndex = student.courses.findIndex(c => c.code === courseCode);
    if (courseIndex === -1) {
      return res.status(404).json({ success: false, message: 'Course not found for this student' });
    }

    student.courses.splice(courseIndex, 1);
    student.studentAttend.splice(courseIndex, 1);
    await student.save();

    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentCourses = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student.courses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentsByCourse = async (req, res) => {
  try {
    const { courseCode } = req.params;
    const students = await Student.find({
      'courses.code': courseCode
    }).populate('accountId', 'name email');

    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentsByCourseAndGroup = async (req, res) => {
  try {
    const { courseCode, group } = req.params;
    // Both conditions must hold for the SAME course entry. Matching them
    // separately also returned students who take this course in another group
    // and some other course in this group.
    const students = await Student.find({
      courses: { $elemMatch: { code: courseCode, group } }
    }).populate('accountId', 'name email phoneNumber');

    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStudentByAccountId = async (req, res) => {
  try {
    const { accountId } = req.params;
    const student = await Student.findOne({ accountId }).populate('accountId', 'name email phoneNumber');
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStudent = async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    const populatedStudent = await Student.findById(student._id).populate('accountId', 'name email phoneNumber');
    res.status(201).json({ success: true, data: populatedStudent });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
