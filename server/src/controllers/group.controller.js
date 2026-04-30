import Group from '../../db/models/Group.model.js';

export const getAllGroups = async (req, res) => {
  try {
    const { courseCode } = req.query;
    const filter = courseCode ? { courseCode: courseCode.toUpperCase() } : {};
    const groups = await Group.find(filter).sort({ courseCode: 1, groupName: 1 });
    res.json({ success: true, data: groups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getGroupsByCourse = async (req, res) => {
  try {
    const { courseCode } = req.params;
    const groups = await Group.find({ courseCode: courseCode.toUpperCase() }).sort({ groupName: 1 });
    res.json({ success: true, data: groups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createGroup = async (req, res) => {
  try {
    const group = new Group(req.body);
    await group.save();
    res.status(201).json({ success: true, data: group });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Group already exists for this course' });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    res.json({ success: true, data: group });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    res.json({ success: true, message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
