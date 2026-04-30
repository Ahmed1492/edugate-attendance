import AdminProfAccount from '../../db/models/AdminProfAccount.model.js';
import StudentAccount from '../../db/models/StudentAccount.model.js';
import Professor from '../../db/models/Professor.model.js';
import Student from '../../db/models/Student.model.js';
import Course from '../../db/models/Course.model.js';
import Group from '../../db/models/Group.model.js';

export const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await Promise.all([
      AdminProfAccount.deleteMany({}),
      StudentAccount.deleteMany({}),
      Professor.deleteMany({}),
      Student.deleteMany({}),
      Course.deleteMany({}),
      Group.deleteMany({})
    ]);

    // Seed Admin/Professor Accounts
    const adminProfAccounts = await AdminProfAccount.insertMany([
      {
        name: "Dr. Sarah Johnson",
        username: "dr.sarah",
        email: "sarah.johnson@edugate.edu",
        phoneNumber: "+1-555-0123",
        password: "Professor123!",
        role: "Doctor"
      },
      {
        name: "Prof. Michael Chen",
        username: "prof.chen",
        email: "michael.chen@edugate.edu",
        phoneNumber: "+1-555-0124",
        password: "Professor456!",
        role: "Doctor"
      },
      {
        name: "Admin John Smith",
        username: "admin.john",
        email: "john.smith@edugate.admin",
        phoneNumber: "+1-555-0100",
        password: "Admin123!",
        role: "Admin"
      },
      {
        name: "Admin Lisa Wilson",
        username: "admin.lisa",
        email: "lisa.wilson@edugate.admin",
        phoneNumber: "+1-555-0101",
        password: "Admin456!",
        role: "Admin"
      }
    ]);

    console.log('✅ Admin/Professor accounts created');

    // Seed Professors
    const doctors = adminProfAccounts.filter(acc => acc.role === 'Doctor');
    const professors = await Professor.insertMany([
      {
        name: doctors[0].name,
        accountId: doctors[0]._id,
        isActive: true,
        courses: [
          { coursename: "Computer Science", code: "CSC 101", group: "Group A" },
          { coursename: "Physics", code: "PHY 201", group: "Group B" }
        ]
      },
      {
        name: doctors[1].name,
        accountId: doctors[1]._id,
        isActive: true,
        courses: [
          { coursename: "Chemistry", code: "CHE 401", group: "Group C" }
        ]
      }
    ]);

    console.log('✅ Professors created');

    // Seed Courses
    const courses = await Course.insertMany([
      { courseName: "Computer Science", code: "CSC 101" },
      { courseName: "Physics", code: "PHY 201" },
      { courseName: "Biology", code: "BIO 301" },
      { courseName: "Chemistry", code: "CHE 401" },
      { courseName: "Mathematics", code: "MAT 501" },
      { courseName: "English", code: "ENG 601" },
      { courseName: "History", code: "HIS 701" },
      { courseName: "Data Base", code: "CSC 419" }
    ]);

    console.log('✅ Courses created');

    // Seed Groups
    const groups = await Group.insertMany([
      { groupName: "Group A" },
      { groupName: "Group B" },
      { groupName: "Group C" },
      { groupName: "Group D" }
    ]);

    console.log('✅ Groups created');

    // Seed Student Accounts
    const studentAccounts = await StudentAccount.insertMany([
      {
        name: "John Adam Doe",
        username: "johndoe123",
        email: "johndoe@example.com",
        phoneNumber: "555-123-4567",
        password: "securepassword123"
      },
      {
        name: "Jane Elizabeth Smith",
        username: "janesmith456",
        email: "janesmith@example.com",
        phoneNumber: "555-987-6543",
        password: "strongpassword456"
      },
      {
        name: "Michael David Johnson",
        username: "mjohnson789",
        email: "mjohnson@example.com",
        phoneNumber: "555-246-1357",
        password: "michael@password"
      }
    ]);

    console.log('✅ Student accounts created');

    // Seed Students with courses and attendance
    const students = await Student.insertMany([
      {
        studentname: studentAccounts[0].name,
        accountId: studentAccounts[0]._id,
        courses: [
          { coursename: "Computer Science", code: "CSC 101", group: "Group A" },
          { coursename: "Physics", code: "PHY 201", group: "Group B" }
        ],
        studentAttend: [
          [true, false, true, true, false, true, true, true, false, true, true, true, false, true],
          [true, true, false, true, true, false, true, true, true, false, true, true, true, false]
        ]
      },
      {
        studentname: studentAccounts[1].name,
        accountId: studentAccounts[1]._id,
        courses: [
          { coursename: "Chemistry", code: "CHE 401", group: "Group C" }
        ],
        studentAttend: [
          [true, true, true, false, true, true, true, false, true, true, false, true, true, true]
        ]
      },
      {
        studentname: studentAccounts[2].name,
        accountId: studentAccounts[2]._id,
        courses: [
          { coursename: "Computer Science", code: "CSC 101", group: "Group A" }
        ],
        studentAttend: [
          [false, true, true, true, true, false, true, true, true, true, false, true, true, true]
        ]
      }
    ]);

    console.log('✅ Students created');
    console.log('🎉 Database seeding completed successfully!');

    return {
      adminProfAccounts: adminProfAccounts.length,
      professors: professors.length,
      courses: courses.length,
      groups: groups.length,
      studentAccounts: studentAccounts.length,
      students: students.length
    };

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};
