import AdminProfAccount from '../../db/models/AdminProfAccount.model.js';
import StudentAccount from '../../db/models/StudentAccount.model.js';
import Professor from '../../db/models/Professor.model.js';
import Student from '../../db/models/Student.model.js';

// Admin/Professor Accounts
export const getAllAdminProfAccounts = async (req, res) => {
  try {
    const accounts = await AdminProfAccount.find().select('-password');
    res.json({ success: true, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminProfAccountsByRole = async (req, res) => {
  try {
    const { role } = req.params;
    const accounts = await AdminProfAccount.find({ role }).select('-password');
    res.json({ success: true, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAdminProfAccount = async (req, res) => {
  try {
    const account = new AdminProfAccount(req.body);
    await account.save();

    // If role is Doctor, create professor profile
    if (account.role === 'Doctor') {
      const professor = new Professor({
        name: account.name,
        accountId: account._id,
        isActive: true,
        courses: []
      });
      await professor.save();
    }

    res.status(201).json({
      success: true,
      data: { ...account.toObject(), password: undefined }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateAdminProfAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    delete updates.password; // Don't allow password update here

    const account = await AdminProfAccount.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    // Update professor name if exists
    if (account.role === 'Doctor') {
      await Professor.findOneAndUpdate(
        { accountId: id },
        { name: account.name }
      );
    }

    res.json({ success: true, data: account });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAdminProfAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await AdminProfAccount.findByIdAndDelete(id);

    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    // Delete associated professor profile
    if (account.role === 'Doctor') {
      await Professor.findOneAndDelete({ accountId: id });
    }

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Student Accounts
export const getAllStudentAccounts = async (req, res) => {
  try {
    const accounts = await StudentAccount.find().select('-password');
    res.json({ success: true, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStudentAccount = async (req, res) => {
  try {
    const account = new StudentAccount(req.body);
    await account.save();

    // Create student profile
    const student = new Student({
      studentname: account.name,
      accountId: account._id,
      courses: [],
      studentAttend: []
    });
    await student.save();

    res.status(201).json({
      success: true,
      data: { ...account.toObject(), password: undefined }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateStudentAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };
    delete updates.password;

    const account = await StudentAccount.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    // Update student name
    await Student.findOneAndUpdate(
      { accountId: id },
      { studentname: account.name }
    );

    res.json({ success: true, data: account });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteStudentAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const account = await StudentAccount.findByIdAndDelete(id);

    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    // Delete associated student profile
    await Student.findOneAndDelete({ accountId: id });

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
