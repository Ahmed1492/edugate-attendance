// Creates (or resets) the public demo accounts shown on the login page.
// Run again at any time to restore them: npm run seed-demo
// The password is public by design, so these must never be real people's accounts.
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import AdminProfAccount from '../db/models/AdminProfAccount.model.js';
import Professor from '../db/models/Professor.model.js';
import Course from '../db/models/Course.model.js';

dotenv.config();

const PASSWORD = process.env.DEMO_PASSWORD || 'Demo@2026';

const DEMOS = [
  { role: 'Admin',  name: 'Demo Admin',     username: 'demo.admin', email: 'demo.admin@edugate.com', phoneNumber: '01000000001' },
  { role: 'Doctor', name: 'Demo Professor', username: 'demo.prof',  email: 'demo.prof@edugate.com',  phoneNumber: '01000000002' },
];

const upsertAccount = async (d) => {
  let acc = await AdminProfAccount.findOne({ email: d.email });
  if (!acc) acc = new AdminProfAccount(d);
  Object.assign(acc, d, { password: PASSWORD }); // hashed by the model's pre-save hook
  await acc.save();
  return acc;
};

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edugate');

  for (const d of DEMOS) {
    const acc = await upsertAccount(d);

    if (d.role === 'Doctor') {
      let prof = await Professor.findOne({ accountId: acc._id });
      if (!prof) prof = new Professor({ name: d.name, accountId: acc._id, courses: [] });
      prof.isActive = true;

      // Give the demo professor one real class so every professor page has data
      if (prof.courses.length === 0) {
        const course = await Course.findOne({ 'groups.0': { $exists: true } }).sort({ code: 1 });
        if (course) prof.courses.push({ coursename: course.courseName, code: course.code, group: course.groups[0] });
      }
      await prof.save();
      console.log(`Professor  ${d.email}  teaches ${prof.courses.map(c => `${c.code} ${c.group}`).join(', ') || 'nothing yet'}`);
    } else {
      console.log(`Admin      ${d.email}`);
    }
  }

  console.log(`Password for both: ${PASSWORD}`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Demo seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
