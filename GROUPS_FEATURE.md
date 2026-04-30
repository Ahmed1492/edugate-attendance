# 📚 Course-Specific Groups Feature

## Overview

Groups in EduGate are now **course-specific**, meaning each course has its own set of groups (Group 1, Group 2, etc.) rather than having global groups shared across all courses.

## How It Works

### 1. Creating a Course with Groups

When creating a new course in **AdminAddNewSubjectMode**:

1. Enter the **Course Name** (e.g., "Computer Science")
2. Enter the **Course Code** (e.g., "CSC 101")
3. Enter the **Number of Groups** (e.g., 3)
4. Click "Add New Subject"

This will:
- Create the course in the database
- Automatically create the specified number of groups:
  - "Group 1" for CSC 101
  - "Group 2" for CSC 101
  - "Group 3" for CSC 101

### 2. Assigning Courses to Professors

When assigning a course to a professor in **AdminSelectSubjectToDoctor**:

1. Select a **Course** from the dropdown
2. The **Groups dropdown** will automatically load with groups for that specific course
3. Select a **Group**
4. Click "Add"

**Key Feature**: Groups are dynamically loaded based on the selected course. If you select "Computer Science", you'll only see groups for Computer Science, not groups from other courses.

### 3. Viewing Groups

In **AdminGroupsManagement**, groups are displayed organized by course:

```
📚 Computer Science (CSC 101) - 3 group(s)
  👥 Group 1
  👥 Group 2
  👥 Group 3

📚 Mathematics (MATH 201) - 2 group(s)
  👥 Group 1
  👥 Group 2
```

## Database Structure

### Group Model
```javascript
{
  groupName: "Group 1",
  courseCode: "CSC 101",
  courseName: "Computer Science",
  createdAt: "2026-04-27T...",
  updatedAt: "2026-04-27T..."
}
```

### Unique Constraint
Groups have a compound unique index on `(groupName, courseCode)`, which means:
- ✅ You can have "Group 1" for CSC 101
- ✅ You can have "Group 1" for MATH 201
- ❌ You cannot have two "Group 1" for CSC 101

## API Endpoints

### Get All Groups
```javascript
GET /api/groups
// Returns all groups

GET /api/groups?courseCode=CSC101
// Returns only groups for CSC 101
```

### Get Groups by Course
```javascript
GET /api/groups/course/CSC101
// Returns only groups for CSC 101
```

### Create Group
```javascript
POST /api/groups
{
  "groupName": "Group 1",
  "courseCode": "CSC101",
  "courseName": "Computer Science"
}
```

### Delete Group
```javascript
DELETE /api/groups/:id
```

## Frontend Implementation

### API Service (`client/src/services/api.js`)

```javascript
export const groupAPI = {
  // Get all groups or filter by course
  getAll: (courseCode = null) => {
    const params = courseCode ? `?courseCode=${courseCode}` : '';
    return api.get(`/groups${params}`);
  },

  // Get groups for a specific course
  getByCourse: (courseCode) =>
    api.get(`/groups/course/${courseCode}`),

  // Create a new group
  create: (groupData) =>
    api.post('/groups', groupData),

  // Delete a group
  delete: (id) =>
    api.delete(`/groups/${id}`)
};
```

### Component Usage

#### AdminAddNewSubjectMode
```javascript
// Create course
await courseAPI.create({
  code: "CSC101",
  courseName: "Computer Science"
});

// Create groups for the course
for (let i = 1; i <= numberOfGroups; i++) {
  await groupAPI.create({
    groupName: `Group ${i}`,
    courseCode: "CSC101",
    courseName: "Computer Science"
  });
}
```

#### AdminSelectSubjectToDoctor
```javascript
// When course is selected, load its groups
const getGroupsForCourse = async (courseCode) => {
  const response = await groupAPI.getByCourse(courseCode);
  setAllGroups(response.data);
};

// In the course dropdown onChange
if (key === "coursename" && code) {
  await getGroupsForCourse(code);
}
```

#### AdminGroupsManagement
```javascript
// Fetch all groups
const response = await groupAPI.getAll();
const groups = response.data;

// Organize by course
const groupsByCourse = groups.reduce((acc, group) => {
  const key = group.courseCode;
  if (!acc[key]) {
    acc[key] = {
      courseName: group.courseName,
      courseCode: key,
      groups: []
    };
  }
  acc[key].groups.push(group);
  return acc;
}, {});
```

## Benefits

1. **Better Organization**: Each course has its own groups, making it easier to manage
2. **No Confusion**: "Group 1" for Computer Science is different from "Group 1" for Mathematics
3. **Scalability**: Can have different numbers of groups for different courses
4. **Automatic Creation**: Groups are created automatically when creating a course
5. **Dynamic Loading**: Groups are loaded based on selected course, reducing clutter

## Migration Notes

If you have existing data with global groups, you'll need to:

1. **Backup your database**
2. **Run the seed script** to create new course-specific groups:
   ```bash
   cd server
   npm run seed
   ```
3. **Update any existing groups** to include `courseCode` and `courseName`

## Testing

### Test Scenario 1: Create Course with Groups
1. Go to Admin Home → Add Subject
2. Enter: "Computer Science", "CSC101", 3 groups
3. Click Add
4. Verify: Course and 3 groups created

### Test Scenario 2: Assign Course to Professor
1. Go to Admin Home → Professors → Add Course
2. Select "Computer Science"
3. Verify: Only CSC101 groups appear in dropdown
4. Select "Group 1"
5. Click Add
6. Verify: Course assigned with correct group

### Test Scenario 3: View Groups
1. Go to Groups Management
2. Verify: Groups are organized by course
3. Verify: Each course shows its group count
4. Delete a group
5. Verify: Only that specific group is deleted

## Future Enhancements

- [ ] Edit group names
- [ ] Bulk create groups for multiple courses
- [ ] Move students between groups
- [ ] View students in each group
- [ ] Group capacity limits
- [ ] Group schedules/timetables

---

**The course-specific groups system is now fully implemented and ready to use!** ✨
