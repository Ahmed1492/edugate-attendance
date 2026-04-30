/**
 * Data Service - Wrapper around API calls for easier component usage
 * This service provides simplified methods for common operations
 */

import {
  adminProfAccountAPI,
  studentAccountAPI,
  professorAPI,
  courseAPI,
  studentAPI,
  attendanceAPI,
  groupAPI
} from './api';

class DataService {
  // ==================== PROFESSORS ====================

  async getAllProfessors() {
    const response = await professorAPI.getAll();
    return response.data || [];
  }

  async getActiveProfessors() {
    const response = await professorAPI.getActive();
    return response.data || [];
  }

  async getProfessorById(id) {
    const response = await professorAPI.getById(id);
    return response.data;
  }

  async updateProfessorStatus(id, isActive) {
    return await professorAPI.updateStatus(id, isActive);
  }

  async addCourseToProfessor(professorId, course) {
    return await professorAPI.addCourse(professorId, course);
  }

  async removeCourseFromProfessor(professorId, courseCode) {
    return await professorAPI.removeCourse(professorId, courseCode);
  }

  // ==================== COURSES ====================

  async getAllCourses() {
    const response = await courseAPI.getAll();
    return response.data || [];
  }

  async getCourseByCode(code) {
    const response = await courseAPI.getByCode(code);
    return response.data;
  }

  async createCourse(courseData) {
    return await courseAPI.create(courseData);
  }

  async updateCourse(code, courseData) {
    return await courseAPI.update(code, courseData);
  }

  async deleteCourse(code) {
    return await courseAPI.delete(code);
  }

  // ==================== STUDENTS ====================

  async getAllStudents() {
    const response = await studentAPI.getAll();
    return response.data || [];
  }

  async getStudentById(id) {
    const response = await studentAPI.getById(id);
    return response.data;
  }

  async getStudentCourses(id) {
    const response = await studentAPI.getCourses(id);
    return response.data || [];
  }

  async getStudentsByCourse(courseCode) {
    const response = await studentAPI.getByCourse(courseCode);
    return response.data || [];
  }

  async addCourseToStudent(studentId, course) {
    return await studentAPI.addCourse(studentId, course);
  }

  async removeCourseFromStudent(studentId, courseCode) {
    return await studentAPI.removeCourse(studentId, courseCode);
  }

  // ==================== ATTENDANCE ====================

  async updateAttendance(studentId, courseIndex, weekIndex, attended) {
    return await attendanceAPI.update(studentId, courseIndex, weekIndex, attended);
  }

  async getAttendanceStats(studentId, courseIndex) {
    const response = await attendanceAPI.getStats(studentId, courseIndex);
    return response.data;
  }

  async bulkUpdateAttendance(courseCode, group, weekIndex, attendanceData) {
    return await attendanceAPI.bulkUpdate(courseCode, group, weekIndex, attendanceData);
  }

  // ==================== ACCOUNTS ====================

  async getAllAdminProfAccounts() {
    const response = await adminProfAccountAPI.getAll();
    return response.data || [];
  }

  async getAccountsByRole(role) {
    const response = await adminProfAccountAPI.getByRole(role);
    return response.data || [];
  }

  async createAdminProfAccount(accountData) {
    return await adminProfAccountAPI.create(accountData);
  }

  async updateAdminProfAccount(id, accountData) {
    return await adminProfAccountAPI.update(id, accountData);
  }

  async deleteAdminProfAccount(id) {
    return await adminProfAccountAPI.delete(id);
  }

  async getAllStudentAccounts() {
    const response = await studentAccountAPI.getAll();
    return response.data || [];
  }

  async createStudentAccount(accountData) {
    return await studentAccountAPI.create(accountData);
  }

  async updateStudentAccount(id, accountData) {
    return await studentAccountAPI.update(id, accountData);
  }

  async deleteStudentAccount(id) {
    return await studentAccountAPI.delete(id);
  }

  // ==================== GROUPS ====================

  async getAllGroups() {
    const response = await groupAPI.getAll();
    return response.data || [];
  }

  async createGroup(groupData) {
    return await groupAPI.create(groupData);
  }

  async updateGroup(id, groupData) {
    return await groupAPI.update(id, groupData);
  }

  async deleteGroup(id) {
    return await groupAPI.delete(id);
  }

  // ==================== HELPER METHODS ====================

  /**
   * Get all data needed for admin dashboard
   */
  async getAdminDashboardData() {
    try {
      const [professors, students, courses, groups] = await Promise.all([
        this.getAllProfessors(),
        this.getAllStudents(),
        this.getAllCourses(),
        this.getAllGroups()
      ]);

      return {
        professors,
        students,
        courses,
        groups
      };
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  }

  /**
   * Get professor with their account details
   */
  async getProfessorWithAccount(professorId) {
    const professor = await this.getProfessorById(professorId);
    return professor; // Already populated by backend
  }

  /**
   * Get student with their account details
   */
  async getStudentWithAccount(studentId) {
    const student = await this.getStudentById(studentId);
    return student; // Already populated by backend
  }
}

// Create and export singleton instance
const dataService = new DataService();
export default dataService;
