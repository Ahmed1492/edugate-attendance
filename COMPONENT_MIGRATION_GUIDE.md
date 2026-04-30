# Component Migration Guide - localStorage to API

This guide shows how to migrate each component from localStorage to the backend API.

## Quick Reference

### Import the Data Service
```javascript
import dataService from '../../services/dataService';
import Swal from 'sweetalert2';
```

### Common Pattern
```javascript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);

const fetchData = async () => {
  try {
    setLoading(true);
    const result = await dataService.getSomeData();
    setData(result);
  } catch (error) {
    console.error('Error:', error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to load data'
    });
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchData();
}, []);
```

## Component-by-Component Migration

### ✅ COMPLETED
- [x] AdminAddNewUserAccount
- [x] AdminHomePageProCourse
- [x] AdminHomePageAddSubjects

### 🔄 TO DO

#### 1. AdminAddNewSubjectMode
**File:** `client/src/Components/AdminAddNewSubjectMode/AdminAddNewSubjectMode.jsx`

**Replace:**
```javascript
const sendNewCourseToApi = async () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  data.courses.push(getDataFromInputs);
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const sendNewCourseToApi = async () => {
  try {
    setLoading(true);
    await dataService.createCourse(getDataFromInputs);
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Course added successfully',
      timer: 1500
    });
    
    setIsAddNewSubjectMode(false);
    if (onCourseAdded) onCourseAdded(); // Refresh parent
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.message || 'Failed to add course'
    });
  } finally {
    setLoading(false);
  }
};
```

#### 2. AdminShowSubjectsMode
**File:** `client/src/Components/AdminShowSubjectsMode/AdminShowSubjectsMode.jsx`

**Replace:**
```javascript
const deleteFromSystem = async (targetCourseToDelete) => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  data.courses.splice(findObjectIndex(data.courses, targetCourseToDelete), 1);
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const deleteFromSystem = async (targetCourseToDelete) => {
  try {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Delete ${targetCourseToDelete.courseName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      await dataService.deleteCourse(targetCourseToDelete.code);
      
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Course has been deleted.',
        timer: 1500
      });
      
      if (onCourseDeleted) onCourseDeleted(); // Refresh parent
    }
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to delete course'
    });
  }
};
```

#### 3. AdminSelectSubjectToDoctor
**File:** `client/src/Components/AdminSelectSubjectToDoctor/AdminSelectSubjectToDoctor.jsx`

**Replace:**
```javascript
const handleAdding = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  const doctorIndex = data.prof.findIndex(prof => prof.id === targetProfToAddCourses.id);
  data.prof[doctorIndex].courses.push(selectedData);
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};

const getAllCourses = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllSubjects(data?.courses);
};

const getAllGroups = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllGroups(data?.groups);
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const handleAdding = async () => {
  try {
    setLoading(true);
    await dataService.addCourseToProfessor(
      targetProfToAddCourses._id,
      selectedData
    );
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Course assigned to professor',
      timer: 1500
    });
    
    setIsAddSubjectMode(false);
    if (onCourseAdded) onCourseAdded();
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.message || 'Failed to assign course'
    });
  } finally {
    setLoading(false);
  }
};

const getAllCourses = async () => {
  try {
    const courses = await dataService.getAllCourses();
    setAllSubjects(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
  }
};

const getAllGroups = async () => {
  try {
    const groups = await dataService.getAllGroups();
    setAllGroups(groups);
  } catch (error) {
    console.error('Error fetching groups:', error);
  }
};
```

#### 4. AdminProfessorCourseDeleteSubject
**File:** `client/src/Components/AdminProfessorCourseDeleteSubject/AdminProfessorCourseDeleteSubject.jsx`

**Replace:**
```javascript
const data = JSON.parse(localStorage.getItem("edugateSystem"));
const courseIndex = targetProfToDeleteCourses.courses.findIndex(...);
data.prof[profIndex].courses.splice(courseIndex, 1);
localStorage.setItem("edugateSystem", JSON.stringify(data));
```

**With:**
```javascript
import dataService from '../../services/dataService';

const handleDelete = async () => {
  try {
    await dataService.removeCourseFromProfessor(
      targetProfToDeleteCourses._id,
      deletedCourse.code
    );
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Course removed from professor',
      timer: 1500
    });
    
    setIsDeleteSubjectMode(false);
    if (onCourseDeleted) onCourseDeleted();
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to remove course'
    });
  }
};
```

#### 5. AdminProfessorStatus
**File:** `client/src/Components/AdminProfessorStatus/AdminProfessorStatus.jsx`

**Replace:**
```javascript
const handleStatus = async (index, doctor) => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  data.prof[index].isActive = !doctor.isActive;
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};

const getProfData = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllProfessors(data?.prof);
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const handleStatus = async (professor) => {
  try {
    const newStatus = !professor.isActive;
    await dataService.updateProfessorStatus(professor._id, newStatus);
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: `Professor ${newStatus ? 'activated' : 'deactivated'}`,
      timer: 1500
    });
    
    getProfData(); // Refresh list
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to update status'
    });
  }
};

const getProfData = async () => {
  try {
    setLoading(true);
    const professors = await dataService.getAllProfessors();
    setAllProfessors(professors);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
};
```

#### 6. AdminStudentAccount
**File:** `client/src/Components/AdminStudentAccount/AdminStudentAccount.jsx`

**Replace:**
```javascript
const getAccounts = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllAccounts(data?.student_accounts);
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const getAccounts = async () => {
  try {
    setLoading(true);
    const accounts = await dataService.getAllStudentAccounts();
    setAllAccounts(accounts);
  } catch (error) {
    console.error('Error:', error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to load student accounts'
    });
  } finally {
    setLoading(false);
  }
};
```

#### 7. AdminStudentCourse
**File:** `client/src/Components/AdminStudentCourse/AdminStudentCourse.jsx`

**Replace:**
```javascript
const getStdData = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllStudents(data?.student);
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const getStdData = async () => {
  try {
    setLoading(true);
    const students = await dataService.getAllStudents();
    setAllStudents(students);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
};
```

#### 8. AdminStudentList
**File:** `client/src/Components/AdminStudentList/AdminStudentList.jsx`

**Replace:**
```javascript
const getStdList = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllStudents(data?.student);
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const getStdList = async () => {
  try {
    setLoading(true);
    const students = await dataService.getAllStudents();
    setAllStudents(students);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
};
```

#### 9. AdminSelectSubjectToStudent
**File:** `client/src/Components/AdminSelectSubjectToStudent/AdminSelectSubjectToStudent.jsx`

**Replace:**
```javascript
const handleAdding = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  let stdIndex = findObjectIndex(data.student, currentStudent);
  data.student[stdIndex].courses.push(selectedData);
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const handleAdding = async () => {
  try {
    setLoading(true);
    await dataService.addCourseToStudent(currentStudent._id, selectedData);
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Course assigned to student',
      timer: 1500
    });
    
    setIsAddSubjectMode(false);
    if (onCourseAdded) onCourseAdded();
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to assign course'
    });
  } finally {
    setLoading(false);
  }
};
```

#### 10. AdminStudentCourseDeleteSubject
**File:** `client/src/Components/AdminStudentCourseDeleteSubject/AdminStudentCourseDeleteSubject.jsx`

**Replace:**
```javascript
const data = JSON.parse(localStorage.getItem("edugateSystem"));
const stdIndex = findObjectIndex(data.student, targetStudentToDelete);
data.student[stdIndex].courses.splice(courseIndex, 1);
localStorage.setItem("edugateSystem", JSON.stringify(data));
```

**With:**
```javascript
import dataService from '../../services/dataService';

const handleDelete = async () => {
  try {
    await dataService.removeCourseFromStudent(
      targetStudentToDelete._id,
      deletedCourse.code
    );
    
    Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: 'Course removed from student',
      timer: 1500
    });
    
    setIsDeleteSubjectMode(false);
    if (onCourseDeleted) onCourseDeleted();
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to remove course'
    });
  }
};
```

#### 11. ProfessorHomePage
**File:** `client/src/Components/ProfessorHomePage/ProfessorHomePage.jsx`

**Replace:**
```javascript
const system = JSON.parse(localStorage.getItem("edugateSystem"));
const professor = system.prof.find(p => p.id === loggedInUser.id);
```

**With:**
```javascript
import dataService from '../../services/dataService';

const [professor, setProfessor] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const loadProfessorData = async () => {
    try {
      setLoading(true);
      const loggedInUser = authService.getCurrentUser();
      
      // Get all professors and find the one matching logged in user
      const professors = await dataService.getAllProfessors();
      const prof = professors.find(p => 
        p.accountId._id === loggedInUser.id || 
        p.accountId.email === loggedInUser.email
      );
      
      setProfessor(prof);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  loadProfessorData();
}, []);
```

#### 12. StudentAttendance
**File:** `client/src/Components/StudentAttendance/StudentAttendance.jsx`

**Replace:**
```javascript
const loadStudents = () => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  setAllStudents(data?.student || []);
};

const toggleWeek = (student, weekIndex) => {
  const data = JSON.parse(localStorage.getItem("edugateSystem"));
  const stdIndex = data.student.findIndex(s => s.id === student.id);
  data.student[stdIndex].studentAttend[courseIndex][weekIndex] = !currentValue;
  localStorage.setItem("edugateSystem", JSON.stringify(data));
};
```

**With:**
```javascript
import dataService from '../../services/dataService';

const loadStudents = async () => {
  try {
    setLoading(true);
    // Get students enrolled in this specific course
    const students = await dataService.getStudentsByCourse(coursecode);
    setAllStudents(students);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    setLoading(false);
  }
};

const toggleWeek = async (student, weekIndex) => {
  try {
    const courseIndex = student.courses.findIndex(c => c.code === coursecode);
    const currentValue = student.studentAttend[courseIndex][weekIndex];
    
    await dataService.updateAttendance(
      student._id,
      courseIndex,
      weekIndex,
      !currentValue
    );
    
    // Refresh students list
    loadStudents();
  } catch (error) {
    console.error('Error updating attendance:', error);
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Failed to update attendance'
    });
  }
};
```

## Important Notes

### 1. ID Changes
- **Old:** Used numeric `id` field
- **New:** Uses MongoDB `_id` field
- Update all `id` references to `_id`

### 2. Nested Data
- Backend populates related data automatically
- `professor.accountId` contains full account object
- `student.accountId` contains full account object

### 3. Error Handling
Always wrap API calls in try-catch:
```javascript
try {
  await dataService.someMethod();
} catch (error) {
  Swal.fire({
    icon: 'error',
    title: 'Error',
    text: error.message || 'Operation failed'
  });
}
```

### 4. Loading States
Add loading states for better UX:
```javascript
const [loading, setLoading] = useState(false);

// In JSX
{loading ? <div>Loading...</div> : <YourContent />}
```

### 5. Refresh Parent Components
Pass callback functions to child components:
```javascript
// Parent
<ChildComponent onDataChanged={() => fetchData()} />

// Child
if (props.onDataChanged) {
  props.onDataChanged();
}
```

## Testing Checklist

After migrating each component:
- [ ] Component loads without errors
- [ ] Data displays correctly
- [ ] Create operation works
- [ ] Update operation works
- [ ] Delete operation works
- [ ] Loading states show
- [ ] Error messages display
- [ ] Success messages display
- [ ] Parent component refreshes

## Quick Migration Steps

1. Import dataService
2. Add loading state
3. Replace localStorage.getItem with dataService method
4. Replace localStorage.setItem with dataService method
5. Add try-catch error handling
6. Add loading indicators
7. Add success/error messages
8. Test all operations

## Need Help?

Check these files for examples:
- `AdminAddNewUserAccount.jsx` - Complete example
- `AdminHomePageProCourse.jsx` - List with actions
- `AdminHomePageAddSubjects.jsx` - Simple list
- `dataService.js` - All available methods
