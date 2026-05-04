import Student from '../../db/models/Student.model.js';

export const updateAttendance = async (req, res) => {
  try {
    const { studentId, courseIndex, weekIndex } = req.params;
    const { attended } = req.body;

    console.log('Updating attendance:', { studentId, courseIndex, weekIndex, attended });

    const student = await Student.findById(studentId);
    if (!student) {
      console.error('Student not found:', studentId);
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    console.log('Student courses:', student.courses);
    console.log('Student attendance arrays:', student.studentAttend);
    console.log('Course index:', courseIndex, 'Total attendance arrays:', student.studentAttend.length);

    if (!student.studentAttend || !Array.isArray(student.studentAttend)) {
      console.error('Student attendance data is missing or not an array');
      return res.status(400).json({ success: false, message: 'Student attendance data not found' });
    }

    if (courseIndex < 0 || courseIndex >= student.studentAttend.length) {
      console.error('Invalid course index:', courseIndex, 'Available indices:', student.studentAttend.length);
      return res.status(400).json({ success: false, message: 'Invalid course index' });
    }

    if (!student.studentAttend[courseIndex]) {
      console.error('Attendance array not found for course index:', courseIndex);
      // Initialize the attendance array if it doesn't exist
      student.studentAttend[courseIndex] = new Array(14).fill(false);
    }

    if (weekIndex < 0 || weekIndex >= 14) {
      console.error('Invalid week index:', weekIndex);
      return res.status(400).json({ success: false, message: 'Week index must be between 0 and 13' });
    }

    student.studentAttend[courseIndex][weekIndex] = attended;
    console.log('Updated attendance to:', attended);
    await student.save();

    res.json({ success: true, data: student });
  } catch (error) {
    console.error('Error updating attendance:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAttendanceStats = async (req, res) => {
  try {
    const { studentId, courseIndex } = req.params;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (!student.studentAttend[courseIndex]) {
      return res.status(400).json({ success: false, message: 'Invalid course index' });
    }

    const attendance = student.studentAttend[courseIndex];
    const totalWeeks = attendance.length;
    const attendedWeeks = attendance.filter(week => week === true).length;
    const missedWeeks = totalWeeks - attendedWeeks;
    const attendancePercentage = totalWeeks > 0 ? (attendedWeeks / totalWeeks) * 100 : 0;

    res.json({
      success: true,
      data: {
        totalWeeks,
        attendedWeeks,
        missedWeeks,
        attendancePercentage: Math.round(attendancePercentage * 100) / 100
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const bulkUpdateAttendance = async (req, res) => {
  try {
    const { courseCode, group, weekIndex, attendanceData } = req.body;

    if (weekIndex < 0 || weekIndex >= 14) {
      return res.status(400).json({ success: false, message: 'Week index must be between 0 and 13' });
    }

    const students = await Student.find({
      'courses.code': courseCode,
      'courses.group': group
    });

    const updates = [];
    for (const student of students) {
      const courseIndex = student.courses.findIndex(
        c => c.code === courseCode && c.group === group
      );

      if (courseIndex !== -1 && attendanceData[student._id.toString()] !== undefined) {
        student.studentAttend[courseIndex][weekIndex] = attendanceData[student._id.toString()];
        updates.push(student.save());
      }
    }

    await Promise.all(updates);

    res.json({ success: true, message: 'Attendance updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
