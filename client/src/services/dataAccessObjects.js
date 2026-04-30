/**
 * Data Access Objects for EduGate System
 * Provides specific methods for each data type
 */

import localStorageService from './localStorageService';

/**
 * Base DAO class with common operations
 */
class BaseDAO {
  constructor(sectionName) {
    this.sectionName = sectionName;
  }

  getAll() {
    const data = localStorageService.getData();
    return data ? data[this.sectionName] || [] : [];
  }

  getById(id) {
    const items = this.getAll();
    return items.find(item => item.id === id);
  }

  add(item) {
    return localStorageService.addToSection(this.sectionName, item);
  }

  update(id, updatedItem) {
    return localStorageService.updateInSection(
      this.sectionName,
      item => item.id === id,
      updatedItem
    );
  }

  delete(id) {
    return localStorageService.removeFromSectionBy(
      this.sectionName,
      item => item.id === id
    );
  }

  deleteByIndex(index) {
    return localStorageService.removeFromSection(this.sectionName, index);
  }

  search(searchTerm, searchFields = ['name']) {
    const items = this.getAll();
    return items.filter(item =>
      searchFields.some(field =>
        item[field] && item[field].toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }

  count() {
    return this.getAll().length;
  }
}

/**
 * Admin and Professor Accounts DAO
 */
class AdminProfAccountDAO extends BaseDAO {
  constructor() {
    super('admin_prof_accounts');
  }

  getByRole(role) {
    const accounts = this.getAll();
    return accounts.filter(account => account.role === role);
  }

  getByEmail(email) {
    const accounts = this.getAll();
    return accounts.find(account => account.email === email);
  }

  getByUsername(username) {
    const accounts = this.getAll();
    return accounts.find(account => account.username === username);
  }

  authenticate(username, password) {
    const accounts = this.getAll();
    return accounts.find(account =>
      (account.username === username || account.email === username) &&
      account.password === password
    );
  }

  updatePassword(id, newPassword) {
    return this.update(id, { password: newPassword });
  }

  getAdmins() {
    return this.getByRole('Admin');
  }

  getDoctors() {
    return this.getByRole('Doctor');
  }
}

/**
 * Student Accounts DAO
 */
class StudentAccountDAO extends BaseDAO {
  constructor() {
    super('student_accounts');
  }

  getByEmail(email) {
    const students = this.getAll();
    return students.find(student => student.email === email);
  }

  getByUsername(username) {
    const students = this.getAll();
    return students.find(student => student.username === username);
  }

  authenticate(username, password) {
    const students = this.getAll();
    return students.find(student =>
      (student.username === username || student.email === username) &&
      student.password === password
    );
  }

  updatePassword(id, newPassword) {
    return this.update(id, { password: newPassword });
  }
}

/**
 * Professors DAO
 */
class ProfessorDAO extends BaseDAO {
  constructor() {
    super('prof');
  }

  getActive() {
    const professors = this.getAll();
    return professors.filter(prof => prof.isActive);
  }

  getInactive() {
    const professors = this.getAll();
    return professors.filter(prof => !prof.isActive);
  }

  setActiveStatus(id, isActive) {
    return this.update(id, { isActive });
  }

  addCourse(professorId, course) {
    const professor = this.getById(professorId);
    if (professor) {
      const updatedCourses = [...(professor.courses || []), course];
      return this.update(professorId, { courses: updatedCourses });
    }
    return false;
  }

  removeCourse(professorId, courseCode) {
    const professor = this.getById(professorId);
    if (professor && professor.courses) {
      const updatedCourses = professor.courses.filter(course => course.code !== courseCode);
      return this.update(professorId, { courses: updatedCourses });
    }
    return false;
  }

  getCoursesByProfessor(professorId) {
    const professor = this.getById(professorId);
    return professor ? professor.courses || [] : [];
  }

  getProfessorsByCourse(courseCode) {
    const professors = this.getAll();
    return professors.filter(prof =>
      prof.courses && prof.courses.some(course => course.code === courseCode)
    );
  }
}

/**
 * Courses DAO
 */
class CourseDAO extends BaseDAO {
  constructor() {
    super('courses');
  }

  getByCode(code) {
    const courses = this.getAll();
    return courses.find(course => course.code === code);
  }

  getByName(courseName) {
    const courses = this.getAll();
    return courses.find(course => course.courseName === courseName);
  }

  exists(code) {
    return this.getByCode(code) !== undefined;
  }
}

/**
 * Students DAO (for course enrollments and attendance)
 */
class StudentDAO extends BaseDAO {
  constructor() {
    super('student');
  }

  getByName(studentname) {
    const students = this.getAll();
    return students.find(student => student.studentname === studentname);
  }

  addCourse(studentId, course) {
    const student = this.getById(studentId);
    if (student) {
      const updatedCourses = [...(student.courses || []), course];
      // Initialize attendance array with 14 false values
      const updatedAttendance = [...(student.studentAttend || []), new Array(14).fill(false)];
      return this.update(studentId, {
        courses: updatedCourses,
        studentAttend: updatedAttendance
      });
    }
    return false;
  }

  removeCourse(studentId, courseCode) {
    const student = this.getById(studentId);
    if (student && student.courses) {
      const courseIndex = student.courses.findIndex(course => course.code === courseCode);
      if (courseIndex !== -1) {
        const updatedCourses = student.courses.filter((_, index) => index !== courseIndex);
        const updatedAttendance = student.studentAttend ?
          student.studentAttend.filter((_, index) => index !== courseIndex) : [];

        return this.update(studentId, {
          courses: updatedCourses,
          studentAttend: updatedAttendance
        });
      }
    }
    return false;
  }

  updateAttendance(studentId, courseIndex, weekIndex, attended) {
    const student = this.getById(studentId);
    if (student && student.studentAttend && student.studentAttend[courseIndex]) {
      const updatedAttendance = [...student.studentAttend];
      updatedAttendance[courseIndex][weekIndex] = attended;
      return this.update(studentId, { studentAttend: updatedAttendance });
    }
    return false;
  }

  getAttendanceStats(studentId, courseIndex) {
    const student = this.getById(studentId);
    if (student && student.studentAttend && student.studentAttend[courseIndex]) {
      const attendance = student.studentAttend[courseIndex];
      const totalWeeks = attendance.length;
      const attendedWeeks = attendance.filter(week => week === true).length;
      const attendancePercentage = totalWeeks > 0 ? (attendedWeeks / totalWeeks) * 100 : 0;

      return {
        totalWeeks,
        attendedWeeks,
        missedWeeks: totalWeeks - attendedWeeks,
        attendancePercentage: Math.round(attendancePercentage * 100) / 100
      };
    }
    return null;
  }

  getStudentsByCourse(courseCode) {
    const students = this.getAll();
    return students.filter(student =>
      student.courses && student.courses.some(course => course.code === courseCode)
    );
  }

  getCoursesByStudent(studentId) {
    const student = this.getById(studentId);
    return student ? student.courses || [] : [];
  }
}

/**
 * Groups DAO
 */
class GroupDAO extends BaseDAO {
  constructor() {
    super('groups');
  }

  getByName(groupName) {
    const groups = this.getAll();
    return groups.find(group => group.groupName === groupName);
  }
}

/**
 * Roles DAO
 */
class RoleDAO extends BaseDAO {
  constructor() {
    super('roles');
  }

  exists(role) {
    const roles = this.getAll();
    return roles.includes(role);
  }
}

// Create and export DAO instances
export const adminProfAccountDAO = new AdminProfAccountDAO();
export const studentAccountDAO = new StudentAccountDAO();
export const professorDAO = new ProfessorDAO();
export const courseDAO = new CourseDAO();
export const studentDAO = new StudentDAO();
export const groupDAO = new GroupDAO();
export const roleDAO = new RoleDAO();

// Export all DAOs as a single object for convenience
export const dataAccess = {
  adminProfAccounts: adminProfAccountDAO,
  studentAccounts: studentAccountDAO,
  professors: professorDAO,
  courses: courseDAO,
  students: studentDAO,
  groups: groupDAO,
  roles: roleDAO
};

export default dataAccess;