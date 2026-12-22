import jwt from 'jsonwebtoken';
import AdminProfAccount from '../../db/models/AdminProfAccount.model.js';
import StudentAccount from '../../db/models/StudentAccount.model.js';
import Professor from '../../db/models/Professor.model.js';

// Generate JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role || 'Student',
      name: user.name
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );
};

// Login
export const login = async (req, res) => {
  try {
    console.log('Login attempt:', { emailOrUsername: req.body.emailOrUsername });

    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      console.log('Missing credentials');
      return res.status(400).json({
        success: false,
        message: 'Email/username and password are required'
      });
    }

    // Check environment variables
    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET not set');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error'
      });
    }

    console.log('Searching admin/prof accounts...');
    // Check admin/professor accounts
    let user = await AdminProfAccount.findOne({
      $or: [
        { email: emailOrUsername.toLowerCase() },
        { username: emailOrUsername }
      ]
    });

    if (user) {
      console.log('Found admin/prof user:', user.email);
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        console.log('Password mismatch for admin/prof');
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // An inactive professor may not sign in (Admin → Professor status)
      if (user.role === 'Doctor') {
        const professor = await Professor.findOne({ accountId: user._id }).select('isActive');
        if (professor && professor.isActive === false) {
          return res.status(403).json({
            success: false,
            message: 'Your professor account is inactive. Please contact the administrator.'
          });
        }
      }

      const token = generateToken(user);
      console.log('Admin/prof login successful');
      return res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    console.log('Searching student accounts...');
    // Check student accounts
    user = await StudentAccount.findOne({
      $or: [
        { email: emailOrUsername.toLowerCase() },
        { username: emailOrUsername }
      ]
    });

    if (user) {
      console.log('Found student user:', user.email);
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        console.log('Password mismatch for student');
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      const token = generateToken({ ...user.toObject(), role: 'Student' });
      console.log('Student login successful');
      return res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: 'Student'
        }
      });
    }

    console.log('No user found with credentials');
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      ...(process.env.NODE_ENV !== 'production' && { detail: error.message })
    });
  }
};

// Verify token
export const verifyToken = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current and new passwords are required'
      });
    }

    let user;
    if (req.user.role === 'Student') {
      user = await StudentAccount.findById(userId);
    } else {
      user = await AdminProfAccount.findById(userId);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
