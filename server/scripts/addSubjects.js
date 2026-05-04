import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../db/models/Course.model.js';

dotenv.config();

const subjects = [
  { subjectName: "Mathematics I", subjectCode: "MATH101", groups: ["A", "B"] },
  { subjectName: "Physics I", subjectCode: "PHY101", groups: ["A", "C"] },
  { subjectName: "Computer Science Basics", subjectCode: "CS101", groups: ["A", "B", "C"] },
  { subjectName: "Programming Fundamentals", subjectCode: "CS102", groups: ["B", "C"] },
  { subjectName: "Data Structures", subjectCode: "CS201", groups: ["A", "B"] },
  { subjectName: "Algorithms", subjectCode: "CS202", groups: ["A"] },
  { subjectName: "Database Systems", subjectCode: "CS203", groups: ["B", "C"] },
  { subjectName: "Operating Systems", subjectCode: "CS204", groups: ["A", "C"] },
  { subjectName: "Computer Networks", subjectCode: "CS205", groups: ["A", "B"] },
  { subjectName: "Software Engineering", subjectCode: "CS206", groups: ["B"] },

  { subjectName: "Web Development", subjectCode: "CS207", groups: ["A", "B", "C"] },
  { subjectName: "Frontend Frameworks", subjectCode: "CS208", groups: ["A"] },
  { subjectName: "Backend Development", subjectCode: "CS209", groups: ["B", "C"] },
  { subjectName: "Mobile App Development", subjectCode: "CS210", groups: ["C"] },
  { subjectName: "Artificial Intelligence", subjectCode: "CS211", groups: ["A", "B"] },
  { subjectName: "Machine Learning", subjectCode: "CS212", groups: ["A"] },
  { subjectName: "Deep Learning", subjectCode: "CS213", groups: ["B"] },
  { subjectName: "Cyber Security", subjectCode: "CS214", groups: ["A", "C"] },
  { subjectName: "Cloud Computing", subjectCode: "CS215", groups: ["B", "C"] },
  { subjectName: "DevOps Fundamentals", subjectCode: "CS216", groups: ["A"] },

  { subjectName: "UI/UX Design", subjectCode: "CS217", groups: ["A", "B"] },
  { subjectName: "Discrete Mathematics", subjectCode: "MATH102", groups: ["A", "C"] },
  { subjectName: "Statistics", subjectCode: "MATH103", groups: ["B"] },
  { subjectName: "Linear Algebra", subjectCode: "MATH104", groups: ["A"] },
  { subjectName: "Human Computer Interaction", subjectCode: "CS218", groups: ["C"] },
  { subjectName: "Mobile Networks", subjectCode: "CS219", groups: ["B"] },
  { subjectName: "System Design", subjectCode: "CS220", groups: ["A", "B"] },
  { subjectName: "Big Data", subjectCode: "CS221", groups: ["C"] },
  { subjectName: "Game Development", subjectCode: "CS222", groups: ["A"] },
  { subjectName: "Final Year Project", subjectCode: "CS223", groups: ["A", "B", "C"] },
];

const addSubjects = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edugate');
    console.log('Connected to MongoDB');

    let addedCount = 0;
    let skippedCount = 0;
    let updatedCount = 0;

    for (const subject of subjects) {
      const existingCourse = await Course.findOne({ code: subject.subjectCode });
      
      if (existingCourse) {
        // Course exists, update it if needed
        const needsUpdate = 
          existingCourse.courseName !== subject.subjectName ||
          JSON.stringify(existingCourse.groups.sort()) !== JSON.stringify(subject.groups.sort());
        
        if (needsUpdate) {
          await Course.updateOne(
            { code: subject.subjectCode },
            { 
              courseName: subject.subjectName,
              groups: subject.groups
            }
          );
          console.log(`Updated: ${subject.subjectName} (${subject.subjectCode})`);
          updatedCount++;
        } else {
          console.log(`Skipped (already exists): ${subject.subjectName} (${subject.subjectCode})`);
          skippedCount++;
        }
      } else {
        // Course doesn't exist, create it
        await Course.create({
          courseName: subject.subjectName,
          code: subject.subjectCode,
          groups: subject.groups
        });
        console.log(`Added: ${subject.subjectName} (${subject.subjectCode})`);
        addedCount++;
      }
    }

    console.log('\n=== Summary ===');
    console.log(`Total subjects processed: ${subjects.length}`);
    console.log(`New subjects added: ${addedCount}`);
    console.log(`Subjects updated: ${updatedCount}`);
    console.log(`Subjects skipped (already exist): ${skippedCount}`);

  } catch (error) {
    console.error('Error adding subjects:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the function
addSubjects();
