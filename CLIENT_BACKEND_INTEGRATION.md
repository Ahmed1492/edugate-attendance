# EduGate Client-Backend Integration Guide

## Overview

This guide explains how to integrate the React client with the new backend API, replacing localStorage with real database operations.

## What Changed

### Before (localStorage)
- All data stored in browser localStorage
- No server communication
- Data lost when clearing browser cache
- No real authentication

### After (Backend API)
- Data stored in MongoDB database
- RESTful API communication
- Persistent data across devices
- JWT-based authentication
- Role-based access control

## Setup Instructions

### 1. Backend Setup

```bash
cd server
npm install
```

Create `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/edugate
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=24h
CLIENT_URL=http://localhost:3000
```

Seed the database:
```bash
npm run seed
```

Start the server:
```bash
npm run dev
```

### 2. Client Setup

Create `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

The client already has the new API service configured in `client/src/services/api.js`

### 3. Update Client Components

The authentication service has been updated to use the backend API. Here's how to update your components:

#### Example: Login Component

```javascript
import authService from '../services/authService';

const handleLogin = async (email, password) => {
  const result = await authService.login(email, password);
  
  if (result.success) {
    // Redirect based on role
    if (result.user.role === 'Admin') {
      navigate('/admin');
    } else if (result.user.role === 'Doctor') {
      navigate('/prof');
    } else {
      navigate('/student');
    }
  } else {
    setError(result.message);
  }
};
```

#### Example: Fetching Data

Replace localStorage operations with API calls:

**Before:**
```javascript
const data = JSON.parse(localStorage.getItem('edugateSystem'));
const courses = data.courses;
```

**After:**
```javascript
import { courseAPI } from '../services/api';

const fetchCourses = async () => {
  try {
    const response = await courseAPI.getAll();
    setCourses(response.data);
  } catch (error) {
    console.error('Error fetching courses:', error);
  }
};
```

## API Service Usage

### Authentication

```javascript
import { authAPI } from '../services/api';

// Login
const result = await authAPI.login('email@example.com', 'password');

// Verify token
const verified = await authAPI.verifyToken();

// Change password
await authAPI.changePassword('oldPass', 'newPass');
```

### Admin/Professor Accounts

```javascript
import { adminProfAccountAPI } from '../services/api';

// Get all accounts
const accounts = await adminProfAccountAPI.getAll();

// Get by role
const admins = await adminProfAccountAPI.getByRole('Admin');

// Create account
await adminProfAccountAPI.create({
  name: "John Doe",
  username: "johndoe",
  email: "john@example.com",
  phoneNumber: "123-456-7890",
  password: "password123",
  role: "Admin"
});

// Update account
await adminProfAccountAPI.update(accountId, { name: "Updated Name" });

// Delete account
await adminProfAccountAPI.delete(accountId);
```

### Student Accounts

```javascript
import { studentAccountAPI } from '../services/api';

// Get all students
const students = await studentAccountAPI.getAll();

// Create student
await studentAccountAPI.create({
  name: "Jane Doe",
  username: "janedoe",
  email: "jane@example.com",
  phoneNumber: "123-456-7890",
  password: "password123"
});
```

### Professors

```javascript
import { professorAPI } from '../services/api';

// Get all professors
const professors = await professorAPI.getAll();

// Get active professors
const active = await professorAPI.getActive();

// Update status
await professorAPI.updateStatus(profId, true);

// Add course to professor
await professorAPI.addCourse(profId, {
  coursename: "Computer Science",
  code: "CSC 101",
  group: "Group A"
});

// Remove course
await professorAPI.removeCourse(profId, "CSC 101");
```

### Courses

```javascript
import { courseAPI } from '../services/api';

// Get all courses
const courses = await courseAPI.getAll();

// Get by code
const course = await courseAPI.getByCode("CSC 101");

// Create course
await courseAPI.create({
  courseName: "Computer Science",
  code: "CSC 101"
});

// Update course
await courseAPI.update("CSC 101", { courseName: "Advanced CS" });

// Delete course
await courseAPI.delete("CSC 101");
```

### Students (Enrollment & Attendance)

```javascript
import { studentAPI } from '../services/api';

// Get all students
const students = await studentAPI.getAll();

// Get student by ID
const student = await studentAPI.getById(studentId);

// Get student's courses
const courses = await studentAPI.getCourses(studentId);

// Get students by course
const students = await studentAPI.getByCourse("CSC 101");

// Enroll student in course
await studentAPI.addCourse(studentId, {
  coursename: "Computer Science",
  code: "CSC 101",
  group: "Group A"
});

// Remove course
await studentAPI.removeCourse(studentId, "CSC 101");
```

### Attendance

```javascript
import { attendanceAPI } from '../services/api';

// Update single attendance
await attendanceAPI.update(studentId, courseIndex, weekIndex, true);

// Get attendance stats
const stats = await attendanceAPI.getStats(studentId, courseIndex);
// Returns: { totalWeeks, attendedWeeks, missedWeeks, attendancePercentage }

// Bulk update (for QR code scanning)
await attendanceAPI.bulkUpdate("CSC 101", "Group A", 5, {
  [studentId1]: true,
  [studentId2]: false,
  [studentId3]: true
});
```

### Groups

```javascript
import { groupAPI } from '../services/api';

// Get all groups
const groups = await groupAPI.getAll();

// Create group
await groupAPI.create({ groupName: "Group E" });

// Update group
await groupAPI.update(groupId, { groupName: "Updated Group" });

// Delete group
await groupAPI.delete(groupId);
```

## Component Migration Examples

### Example 1: Admin Home Page

**Before (localStorage):**
```javascript
const data = JSON.parse(localStorage.getItem('edugateSystem'));
const professors = data.prof;
const students = data.student;
const courses = data.courses;
```

**After (API):**
```javascript
import { professorAPI, studentAPI, courseAPI } from '../services/api';

useEffect(() => {
  const fetchData = async () => {
    try {
      const [profsRes, studentsRes, coursesRes] = await Promise.all([
        professorAPI.getAll(),
        studentAPI.getAll(),
        courseAPI.getAll()
      ]);
      
      setProfessors(profsRes.data);
      setStudents(studentsRes.data);
      setCourses(coursesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };
  
  fetchData();
}, []);
```

### Example 2: Adding a New Professor Account

**Before (localStorage):**
```javascript
const data = JSON.parse(localStorage.getItem('edugateSystem'));
data.admin_prof_accounts.push(newAccount);
localStorage.setItem('edugateSystem', JSON.stringify(data));
```

**After (API):**
```javascript
import { adminProfAccountAPI } from '../services/api';

const handleAddAccount = async (accountData) => {
  try {
    const response = await adminProfAccountAPI.create(accountData);
    if (response.success) {
      alert('Account created successfully!');
      // Refresh the list
      fetchAccounts();
    }
  } catch (error) {
    alert('Error creating account: ' + error.message);
  }
};
```

### Example 3: Marking Attendance

**Before (localStorage):**
```javascript
const data = JSON.parse(localStorage.getItem('edugateSystem'));
const student = data.student.find(s => s.id === studentId);
student.studentAttend[courseIndex][weekIndex] = true;
localStorage.setItem('edugateSystem', JSON.stringify(data));
```

**After (API):**
```javascript
import { attendanceAPI } from '../services/api';

const handleMarkAttendance = async (studentId, courseIndex, weekIndex, attended) => {
  try {
    await attendanceAPI.update(studentId, courseIndex, weekIndex, attended);
    alert('Attendance updated!');
  } catch (error) {
    alert('Error updating attendance: ' + error.message);
  }
};
```

## Error Handling

All API calls should include error handling:

```javascript
try {
  const response = await courseAPI.getAll();
  setCourses(response.data);
} catch (error) {
  if (error.status === 401) {
    // Unauthorized - redirect to login
    navigate('/login');
  } else if (error.status === 403) {
    // Forbidden - show access denied message
    alert('Access denied');
  } else {
    // Other errors
    console.error('Error:', error.message);
    alert('An error occurred: ' + error.message);
  }
}
```

## Authentication Flow

1. User logs in via `/login`
2. Backend validates credentials and returns JWT token
3. Token is stored in localStorage
4. All subsequent API calls include token in Authorization header
5. Backend validates token on each request
6. If token is invalid/expired, user is redirected to login

## Protected Routes

Update your ProtectedRoute component to check authentication:

```javascript
import { Navigate } from 'react-router-dom';
import authService from '../services/authService';

const ProtectedRoute = ({ children, requiredRole }) => {
  const user = authService.getCurrentUser();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }
  
  return children;
};
```

## Testing the Integration

1. Start MongoDB
2. Start backend: `cd server && npm run dev`
3. Start client: `cd client && npm start`
4. Login with test credentials (see SETUP.md)
5. Test CRUD operations in the UI

## Migration Checklist

- [ ] Backend server running
- [ ] MongoDB connected
- [ ] Database seeded
- [ ] Client `.env` configured
- [ ] Login component updated
- [ ] Admin components updated to use API
- [ ] Professor components updated to use API
- [ ] Student components updated to use API
- [ ] Attendance tracking updated to use API
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Protected routes configured

## Common Issues

### CORS Errors
- Ensure `CLIENT_URL` in server `.env` matches your client URL
- Check that CORS is properly configured in `server.js`

### 401 Unauthorized
- Token might be expired or invalid
- Check if token is being sent in Authorization header
- Verify JWT_SECRET matches between requests

### Network Errors
- Ensure backend server is running
- Check `REACT_APP_API_URL` in client `.env`
- Verify network connectivity

## Next Steps

1. Remove old localStorage code from components
2. Add loading spinners for async operations
3. Implement proper error messages
4. Add data validation on forms
5. Implement pagination for large lists
6. Add search and filter functionality
7. Implement real-time updates (optional: WebSockets)

## Support

For issues:
1. Check server logs
2. Check browser console
3. Check Network tab in DevTools
4. Verify API endpoints in `server/README.md`
