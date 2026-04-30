# EduGate Local Storage System Guide

This guide explains how to use the new centralized local storage system for your EduGate graduation project.

## Overview

The new system provides:
- **Centralized Storage Management**: All localStorage operations go through a single service
- **Data Validation**: Ensures data integrity and structure
- **Backup & Restore**: Automatic backups and manual restore functionality
- **Import/Export**: Easy data migration and sharing
- **React Hooks**: Reactive state management with localStorage persistence
- **Error Handling**: Graceful error recovery and user feedback

## Architecture

```
src/
├── services/
│   ├── localStorageService.js    # Core storage service
│   └── dataAccessObjects.js      # Data-specific CRUD operations
├── hooks/
│   └── useLocalStorage.js        # React hooks for components
└── Components/
    └── DataManager/               # UI for data management
```

## Quick Start

### 1. Using React Hooks (Recommended)

```javascript
import { useAdminProfAccounts } from '../hooks/useLocalStorage';

function MyComponent() {
  const {
    data: accounts,
    loading,
    error,
    add,
    update,
    remove,
    search
  } = useAdminProfAccounts();

  // Add new account
  const addAccount = () => {
    const newAccount = {
      id: Date.now(),
      name: "John Doe",
      email: "john@example.com",
      role: "Admin"
    };
    add(newAccount);
  };

  // Update account
  const updateAccount = (id) => {
    update(id, { name: "Updated Name" });
  };

  // Delete account
  const deleteAccount = (id) => {
    remove(id);
  };

  // Search accounts
  const searchAccounts = (term) => {
    return search(term, ['name', 'email']);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {accounts.map(account => (
        <div key={account.id}>{account.name}</div>
      ))}
    </div>
  );
}
```

### 2. Using Data Access Objects Directly

```javascript
import { dataAccess } from '../services/dataAccessObjects';

// Get all admin accounts
const admins = dataAccess.adminProfAccounts.getAdmins();

// Add new student
dataAccess.students.add({
  id: 123,
  studentname: "Jane Smith",
  courses: [],
  studentAttend: []
});

// Update professor status
dataAccess.professors.setActiveStatus(professorId, true);

// Add course to student
dataAccess.students.addCourse(studentId, {
  coursename: "Mathematics",
  code: "MATH101",
  group: "A"
});
```

### 3. Using Core Storage Service

```javascript
import localStorageService from '../services/localStorageService';

// Get all data
const allData = localStorageService.getData();

// Update specific section
localStorageService.updateSection('courses', newCoursesArray);

// Create backup
localStorageService.createBackup();

// Export data
const jsonData = localStorageService.exportData();
```

## Available Hooks

### useAdminProfAccounts()
Manages admin and professor accounts.

**Methods:**
- `authenticate(username, password)` - Login validation
- `getByRole(role)` - Get accounts by role
- `updatePassword(id, newPassword)` - Update password
- `getAdmins()` - Get all admin accounts
- `getDoctors()` - Get all doctor accounts

### useStudentAccounts()
Manages student account data.

**Methods:**
- `authenticate(username, password)` - Login validation
- `updatePassword(id, newPassword)` - Update password

### useProfessors()
Manages professor course assignments and status.

**Methods:**
- `addCourse(professorId, course)` - Assign course to professor
- `removeCourse(professorId, courseCode)` - Remove course from professor
- `setActiveStatus(id, isActive)` - Set professor active/inactive
- `getActive()` - Get active professors
- `getInactive()` - Get inactive professors

### useStudents()
Manages student course enrollments and attendance.

**Methods:**
- `addCourse(studentId, course)` - Enroll student in course
- `removeCourse(studentId, courseCode)` - Remove student from course
- `updateAttendance(studentId, courseIndex, weekIndex, attended)` - Mark attendance
- `getAttendanceStats(studentId, courseIndex)` - Get attendance statistics

### useCourses()
Manages course/subject data.

**Methods:**
- `exists(code)` - Check if course exists
- `getByCode(code)` - Get course by code

## Data Manager Component

The DataManager component provides a UI for:
- Creating and restoring backups
- Exporting data to JSON files
- Importing data from JSON files
- Resetting data to defaults
- Clearing all data
- Viewing storage information

```javascript
import DataManager from '../Components/DataManager/DataManager';

function MyComponent() {
  const [showDataManager, setShowDataManager] = useState(false);

  return (
    <div>
      <button onClick={() => setShowDataManager(true)}>
        Manage Data
      </button>
      
      {showDataManager && (
        <DataManager onClose={() => setShowDataManager(false)} />
      )}
    </div>
  );
}
```

## Migration from Old System

### Before (Old Way)
```javascript
// Getting data
const data = JSON.parse(localStorage.getItem("edugateSystem"));
const professors = data.admin_prof_accounts;

// Adding data
data.admin_prof_accounts.push(newAccount);
localStorage.setItem("edugateSystem", JSON.stringify(data));

// Deleting data
const index = data.admin_prof_accounts.findIndex(prof => prof.id === id);
data.admin_prof_accounts.splice(index, 1);
localStorage.setItem("edugateSystem", JSON.stringify(data));
```

### After (New Way)
```javascript
// Using hooks
const { data: professors, add, remove } = useAdminProfAccounts();

// Adding data
add(newAccount);

// Deleting data
remove(id);
```

## Best Practices

### 1. Use Hooks in Components
Always use the provided hooks in React components for automatic state management and re-rendering.

### 2. Handle Loading and Error States
```javascript
const { data, loading, error } = useAdminProfAccounts();

if (loading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;
```

### 3. Validate Data Before Operations
```javascript
const addAccount = (accountData) => {
  if (!accountData.email || !accountData.name) {
    alert('Email and name are required');
    return;
  }
  add(accountData);
};
```

### 4. Use Appropriate DAO Methods
```javascript
// Instead of generic search
const results = search(term, ['name', 'email']);

// Use specific methods when available
const admin = dataAccess.adminProfAccounts.getByEmail(email);
```

### 5. Handle Errors Gracefully
```javascript
const deleteAccount = async (id) => {
  try {
    const success = remove(id);
    if (success) {
      showSuccessMessage('Account deleted successfully');
    } else {
      showErrorMessage('Failed to delete account');
    }
  } catch (error) {
    showErrorMessage('An error occurred: ' + error.message);
  }
};
```

## Data Structure

The system manages these data types:

```javascript
{
  admin_prof_accounts: [
    {
      id: number,
      name: string,
      username: string,
      email: string,
      phoneNumber: string,
      password: string,
      role: "Admin" | "Doctor"
    }
  ],
  student_accounts: [
    {
      id: number,
      name: string,
      username: string,
      email: string,
      phoneNumber: string,
      password: string
    }
  ],
  prof: [
    {
      id: number,
      name: string,
      isActive: boolean,
      courses: [
        {
          coursename: string,
          code: string,
          group: string
        }
      ]
    }
  ],
  courses: [
    {
      courseName: string,
      code: string
    }
  ],
  student: [
    {
      id: number,
      studentname: string,
      courses: [
        {
          coursename: string,
          code: string,
          group: string
        }
      ],
      studentAttend: [
        [boolean, boolean, ...] // 14 weeks per course
      ]
    }
  ],
  groups: [
    {
      id: number,
      groupName: string
    }
  ],
  roles: ["Admin", "Doctor", "Student"]
}
```

## Troubleshooting

### Data Not Updating
- Ensure you're using the hooks correctly
- Check if the component is re-rendering after data changes
- Verify the data structure matches expected format

### Storage Quota Exceeded
- Use the DataManager to clear old data
- Export important data before clearing
- Consider implementing data cleanup strategies

### Import/Export Issues
- Ensure JSON format is valid
- Check that all required fields are present
- Use the DataManager component for safer operations

### Performance Issues
- Use specific DAO methods instead of getting all data
- Implement pagination for large datasets
- Consider lazy loading for heavy components

## Advanced Usage

### Custom Data Operations
```javascript
import localStorageService from '../services/localStorageService';

// Custom complex operation
const transferStudentBetweenGroups = (studentId, fromGroup, toGroup) => {
  const data = localStorageService.getData();
  
  // Find student in fromGroup
  const student = data.student.find(s => s.id === studentId);
  if (student) {
    // Update student's group in all courses
    student.courses = student.courses.map(course => ({
      ...course,
      group: course.group === fromGroup ? toGroup : course.group
    }));
    
    // Save changes
    localStorageService.setData(data);
  }
};
```

### Batch Operations
```javascript
import { dataAccess } from '../services/dataAccessObjects';

// Add multiple courses at once
const addMultipleCourses = (courses) => {
  courses.forEach(course => {
    dataAccess.courses.add(course);
  });
};
```

This new system provides a robust, maintainable, and user-friendly way to manage your application's data with localStorage while maintaining all existing functionality and adding powerful new features.