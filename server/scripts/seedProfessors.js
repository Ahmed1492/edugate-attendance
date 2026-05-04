import mongoose from 'mongoose';
import dotenv from 'dotenv';
import AdminProfAccount from '../db/models/AdminProfAccount.model.js';
import Professor from '../db/models/Professor.model.js';

dotenv.config();

const professors = [
  { fullName: "Dr. Ahmed Zaki", username: "ahmed_zaki", phone: "01112345001", email: "ahmed.zaki@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Sara Hassan", username: "sara_hassan", phone: "01112345002", email: "sara.hassan@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Omar Farouk", username: "omar_farouk", phone: "01112345003", email: "omar.farouk@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Mona Adel", username: "mona_adel", phone: "01112345004", email: "mona.adel@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Khaled Nasser", username: "khaled_nasser", phone: "01112345005", email: "khaled.nasser@gmail.com", password: "Ahmed@123" },

  { fullName: "Dr. Youssef Kamal", username: "youssef_kamal", phone: "01112345006", email: "youssef.kamal@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Hala Mostafa", username: "hala_mostafa", phone: "01112345007", email: "hala.mostafa@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Tamer Hossam", username: "tamer_hossam", phone: "01112345008", email: "tamer.hossam@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Reem Adel", username: "reem_adel", phone: "01112345009", email: "reem.adel@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Mahmoud Saeed", username: "mahmoud_saeed", phone: "01112345010", email: "mahmoud.saeed@gmail.com", password: "Ahmed@123" },

  { fullName: "Dr. Dina Ashraf", username: "dina_ashraf", phone: "01112345011", email: "dina.ashraf@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Ali Gamal", username: "ali_gamal", phone: "01112345012", email: "ali.gamal@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Salma Yassin", username: "salma_yassin", phone: "01112345013", email: "salma.yassin@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Mostafa El-Sayed", username: "mostafa_elsayed", phone: "01112345014", email: "mostafa.elsayed@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Aya Tarek", username: "aya_tarek", phone: "01112345015", email: "aya.tarek@gmail.com", password: "Ahmed@123" },

  { fullName: "Dr. Hossam Ali", username: "hossam_ali", phone: "01112345016", email: "hossam.ali@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Laila Nabil", username: "laila_nabil", phone: "01112345017", email: "laila.nabil@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Mohamed Fathy", username: "mohamed_fathy", phone: "01112345018", email: "mohamed.fathy@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Nada Sherif", username: "nada_sherif", phone: "01112345019", email: "nada.sherif@gmail.com", password: "Ahmed@123" },
  { fullName: "Dr. Ahmed Mostafa", username: "ahmed_mostafa", phone: "01112345020", email: "ahmed.mostafa@gmail.com", password: "Ahmed@123" },
];

const seedProfessors = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edugate');
    console.log('Connected to MongoDB');

    // Clear existing professor accounts and professors
    await Professor.deleteMany({});
    await AdminProfAccount.deleteMany({ role: 'Doctor' });
    console.log('Cleared existing professors and professor accounts');

    // Create professor accounts first
    const professorAccounts = [];
    for (const professor of professors) {
      const account = await AdminProfAccount.create({
        name: professor.fullName,
        username: professor.username,
        email: professor.email,
        phoneNumber: professor.phone,
        password: professor.password,
        role: 'Doctor'
      });
      professorAccounts.push(account);
      console.log(`Created professor account: ${professor.fullName} (${professor.username})`);
    }

    // Create professor records linked to accounts
    const professorRecords = [];
    for (let i = 0; i < professorAccounts.length; i++) {
      const account = professorAccounts[i];
      const professorData = professors[i];
      
      const professorRecord = await Professor.create({
        name: professorData.fullName,
        accountId: account._id,
        isActive: true,
        courses: [] // Professors will be assigned to courses later
      });
      professorRecords.push(professorRecord);
      console.log(`Created professor record: ${professorData.fullName}`);
    }

    console.log('\n=== Summary ===');
    console.log(`Total professor accounts created: ${professorAccounts.length}`);
    console.log(`Total professor records created: ${professorRecords.length}`);
    console.log('All professors have been added to the database successfully!');

  } catch (error) {
    console.error('Error seeding professors:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the seeding function
seedProfessors();
