import mongoose from 'mongoose';
import dotenv from 'dotenv';
import StudentAccount from '../db/models/StudentAccount.model.js';
import Student from '../db/models/Student.model.js';

dotenv.config();

const students = [
  { fullName: "Ahmed Ali", username: "ahmed_ali", phone: "01012345671", email: "ahmed1@gmail.com", password: "Ahmed@123" },
  { fullName: "Omar Hassan", username: "omar_hassan", phone: "01012345672", email: "omar2@gmail.com", password: "Ahmed@123" },
  { fullName: "Sara Mohamed", username: "sara_mohamed", phone: "01012345673", email: "sara3@gmail.com", password: "Ahmed@123" },
  { fullName: "Mona Ahmed", username: "mona_ahmed", phone: "01012345674", email: "mona4@gmail.com", password: "Ahmed@123" },
  { fullName: "Khaled Ali", username: "khaled_ali", phone: "01012345675", email: "khaled5@gmail.com", password: "Ahmed@123" },

  { fullName: "Youssef Tarek", username: "youssef_tarek", phone: "01012345676", email: "youssef6@gmail.com", password: "Ahmed@123" },
  { fullName: "Nour Khalil", username: "nour_khalil", phone: "01012345677", email: "nour7@gmail.com", password: "Ahmed@123" },
  { fullName: "Hana Mostafa", username: "hana_mostafa", phone: "01012345678", email: "hana8@gmail.com", password: "Ahmed@123" },
  { fullName: "Tamer Samir", username: "tamer_samir", phone: "01012345679", email: "tamer9@gmail.com", password: "Ahmed@123" },
  { fullName: "Reem Adel", username: "reem_adel", phone: "01012345680", email: "reem10@gmail.com", password: "Ahmed@123" },

  { fullName: "Mahmoud Fathy", username: "mahmoud_fathy", phone: "01012345681", email: "mahmoud11@gmail.com", password: "Ahmed@123" },
  { fullName: "Dina Samy", username: "dina_samy", phone: "01012345682", email: "dina12@gmail.com", password: "Ahmed@123" },
  { fullName: "Ali Hassan", username: "ali_hassan", phone: "01012345683", email: "ali13@gmail.com", password: "Ahmed@123" },
  { fullName: "Salma Youssef", username: "salma_youssef", phone: "01012345684", email: "salma14@gmail.com", password: "Ahmed@123" },
  { fullName: "Mostafa Nabil", username: "mostafa_nabil", phone: "01012345685", email: "mostafa15@gmail.com", password: "Ahmed@123" },

  { fullName: "Aya Gamal", username: "aya_gamal", phone: "01012345686", email: "aya16@gmail.com", password: "Ahmed@123" },
  { fullName: "Mohamed Adel", username: "mohamed_adel", phone: "01012345687", email: "mohamed17@gmail.com", password: "Ahmed@123" },
  { fullName: "Laila Ashraf", username: "laila_ashraf", phone: "01012345688", email: "laila18@gmail.com", password: "Ahmed@123" },
  { fullName: "Hossam Ibrahim", username: "hossam_ibrahim", phone: "01012345689", email: "hossam19@gmail.com", password: "Ahmed@123" },
  { fullName: "Fatma Said", username: "fatma_said", phone: "01012345690", email: "fatma20@gmail.com", password: "Ahmed@123" },
];

const seedStudents = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edugate');
    console.log('Connected to MongoDB');

    // Clear existing student accounts and students
    await Student.deleteMany({});
    await StudentAccount.deleteMany({});
    console.log('Cleared existing students and student accounts');

    // Create student accounts first
    const studentAccounts = [];
    for (const student of students) {
      const account = await StudentAccount.create({
        name: student.fullName,
        username: student.username,
        email: student.email,
        phoneNumber: student.phone,
        password: student.password
      });
      studentAccounts.push(account);
      console.log(`Created student account: ${student.fullName} (${student.username})`);
    }

    // Create student records linked to accounts
    const studentRecords = [];
    for (let i = 0; i < studentAccounts.length; i++) {
      const account = studentAccounts[i];
      const studentData = students[i];
      
      const studentRecord = await Student.create({
        studentname: studentData.fullName,
        accountId: account._id,
        courses: [], // Students will be assigned to courses later
        studentAttend: [] // Attendance will be populated when courses are assigned
      });
      studentRecords.push(studentRecord);
      console.log(`Created student record: ${studentData.fullName}`);
    }

    console.log('\n=== Summary ===');
    console.log(`Total student accounts created: ${studentAccounts.length}`);
    console.log(`Total student records created: ${studentRecords.length}`);
    console.log('All students have been added to the database successfully!');

  } catch (error) {
    console.error('Error seeding students:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seeding function
seedStudents();
