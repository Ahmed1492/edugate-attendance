import Professor from '../../db/models/Professor.model.js';
import Course from '../../db/models/Course.model.js';

export const getAllProfessors = async (req, res) => {
  try {
    const professors = await Professor.find().populate('accountId', 'name email phoneNumber');
    res.json({ success: true, data: professors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfessorById = async (req, res) => {
  try {
    const professor = await Professor.findById(req.params.id).populate('accountId', 'name email phoneNumber username');
    if (!professor) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }
    res.json({ success: true, data: professor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfessorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const professor = await Professor.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!professor) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }

    res.json({ success: true, data: professor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addCourseToProfessor = async (req, res) => {
  try {
    const { id } = req.params;
    const course = req.body;

    const professor = await Professor.findById(id);
    if (!professor) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }

    // The course must exist and actually offer the requested group
    const catalogue = await Course.findOne({ code: String(course.code || '').toUpperCase() });
    if (!catalogue) {
      return res.status(400).json({ success: false, message: 'Course not found' });
    }
    if (!catalogue.groups.includes(course.group)) {
      return res.status(400).json({
        success: false,
        message: `${catalogue.code} has no group ${course.group}. Available: ${catalogue.groups.join(', ') || 'none'}`
      });
    }

    // Check if course already exists
    const exists = professor.courses.some(c => c.code === course.code && c.group === course.group);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Course already assigned' });
    }

    professor.courses.push(course);
    await professor.save();

    res.json({ success: true, data: professor });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const removeCourseFromProfessor = async (req, res) => {
  try {
    const { id, courseCode } = req.params;

    const professor = await Professor.findById(id);
    if (!professor) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }

    professor.courses = professor.courses.filter(c => c.code !== courseCode);
    await professor.save();

    res.json({ success: true, data: professor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getActiveProfessors = async (req, res) => {
  try {
    const professors = await Professor.find({ isActive: true }).populate('accountId', 'name email');
    res.json({ success: true, data: professors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInactiveProfessors = async (req, res) => {
  try {
    const professors = await Professor.find({ isActive: false }).populate('accountId', 'name email');
    res.json({ success: true, data: professors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfessorByAccountId = async (req, res) => {
  try {
    const { accountId } = req.params;
    const professor = await Professor.findOne({ accountId }).populate('accountId', 'name email phoneNumber');
    if (!professor) {
      return res.status(404).json({ success: false, message: 'Professor not found' });
    }
    res.json({ success: true, data: professor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
