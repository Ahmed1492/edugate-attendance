import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('edugate_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // A 401 from the login call itself just means wrong credentials: let the
    // login page show the message instead of reloading it.
    const isLoginCall = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginCall) {
      // Token expired or invalid
      localStorage.removeItem('edugate_auth_token');
      localStorage.removeItem('edugate_current_user');
      localStorage.removeItem('edugate_session');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Authentication API
export const authAPI = {
  login: (emailOrUsername, password) =>
    api.post('/auth/login', { emailOrUsername, password }),

  verifyToken: () =>
    api.get('/auth/verify'),

  changePassword: (currentPassword, newPassword) =>
    api.post('/auth/change-password', { currentPassword, newPassword })
};

// Admin/Professor Accounts API
export const adminProfAccountAPI = {
  getAll: () =>
    api.get('/accounts/admin-prof'),

  getByRole: (role) =>
    api.get(`/accounts/admin-prof/role/${role}`),

  create: (accountData) =>
    api.post('/accounts/admin-prof', accountData),

  update: (id, accountData) =>
    api.put(`/accounts/admin-prof/${id}`, accountData),

  delete: (id) =>
    api.delete(`/accounts/admin-prof/${id}`)
};

// Student Accounts API
export const studentAccountAPI = {
  getAll: () =>
    api.get('/accounts/students'),

  create: (accountData) =>
    api.post('/accounts/students', accountData),

  update: (id, accountData) =>
    api.put(`/accounts/students/${id}`, accountData),

  delete: (id) =>
    api.delete(`/accounts/students/${id}`)
};

// Professors API
export const professorAPI = {
  getAll: () =>
    api.get('/professors'),

  getById: (id) =>
    api.get(`/professors/${id}`),

  getByAccountId: (accountId) =>
    api.get(`/professors/account/${accountId}`),

  getActive: () =>
    api.get('/professors/active'),

  getInactive: () =>
    api.get('/professors/inactive'),

  updateStatus: (id, isActive) =>
    api.put(`/professors/${id}/status`, { isActive }),

  addCourse: (id, course) =>
    api.post(`/professors/${id}/courses`, course),

  removeCourse: (id, courseCode) =>
    api.delete(`/professors/${id}/courses/${courseCode}`)
};

// Courses API
export const courseAPI = {
  getAll: () =>
    api.get('/courses'),

  getByCode: (code) =>
    api.get(`/courses/${code}`),

  create: (courseData) =>
    api.post('/courses', courseData),

  update: (code, courseData) =>
    api.put(`/courses/${code}`, courseData),

  delete: (code) =>
    api.delete(`/courses/${code}`)
};

// Students API
export const studentAPI = {
  getAll: () =>
    api.get('/students'),

  getById: (id) =>
    api.get(`/students/${id}`),

  getByAccountId: (accountId) =>
    api.get(`/students/account/${accountId}`),

  create: (studentData) =>
    api.post('/students', studentData),

  getCourses: (id) =>
    api.get(`/students/${id}/courses`),

  getByCourse: (courseCode) =>
    api.get(`/students/course/${courseCode}`),

  getByCourseAndGroup: (courseCode, group) =>
    api.get(`/students/course/${courseCode}/group/${group}`),

  addCourse: (id, course) =>
    api.post(`/students/${id}/courses`, course),

  removeCourse: (id, courseCode) =>
    api.delete(`/students/${id}/courses/${courseCode}`)
};

// Attendance API
export const attendanceAPI = {
  update: (studentId, courseIndex, weekIndex, attended) =>
    api.put(`/attendance/${studentId}/${courseIndex}/${weekIndex}`, { attended }),

  getStats: (studentId, courseIndex) =>
    api.get(`/attendance/stats/${studentId}/${courseIndex}`),

  bulkUpdate: (courseCode, group, weekIndex, attendanceData) =>
    api.post('/attendance/bulk', { courseCode, group, weekIndex, attendanceData })
};

// Groups API
export const groupAPI = {
  getAll: (courseCode = null) => {
    const params = courseCode ? { courseCode } : {};
    return api.get('/groups', { params });
  },

  getByCourse: (courseCode) =>
    api.get(`/groups/course/${courseCode}`),

  create: (groupData) =>
    api.post('/groups', groupData),

  update: (id, groupData) =>
    api.put(`/groups/${id}`, groupData),

  delete: (id) =>
    api.delete(`/groups/${id}`)
};

export default api;
