// Replaces all courses, groups, professors and students with one clean, realistic term.
//
//   npm run seed-clean -- --yes
//
// - Backs up every affected collection to server/backups/<time>.json first.
// - Keeps every real Admin account as it is (same login and password).
// - Recreates the demo accounts (see seedDemo.js) and gives the demo professor a real class.
// - Deterministic: running it again produces the same people and the same attendance.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import '../loadEnv.js';

if (!process.argv.includes('--yes')) {
  console.log('This replaces all courses, groups, professors and students.');
  console.log('Admin accounts are kept and a backup is written first.');
  console.log('Run again with --yes to continue:  npm run seed-clean -- --yes');
  process.exit(1);
}

const PASSWORDS = { prof: 'Professor@2026', student: 'Student@2026', demo: process.env.DEMO_PASSWORD || 'Demo@2026' };
const WEEKS = 14;

// ── Deterministic randomness ──
let seed = 20261;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

// ── Catalogue: code, name, sections ──
const COURSES = [
  ['CS101', 'Introduction to Computer Science', ['A', 'B', 'C']],
  ['CS102', 'Programming Fundamentals', ['A', 'B']],
  ['MATH101', 'Calculus I', ['A', 'B']],
  ['MATH102', 'Discrete Mathematics', ['A', 'B']],
  ['CS201', 'Data Structures', ['A', 'B']],
  ['CS202', 'Algorithms', ['A', 'B']],
  ['CS203', 'Database Systems', ['A', 'B']],
  ['CS207', 'Web Development', ['A', 'B']],
  ['CS204', 'Operating Systems', ['A']],
  ['CS205', 'Computer Networks', ['A', 'B']],
  ['CS206', 'Software Engineering', ['A']],
  ['CS211', 'Artificial Intelligence', ['A']],
];
const courseName = Object.fromEntries(COURSES.map(([c, n]) => [c, n]));

// ── Professors: every section has exactly one professor ──
const PROFESSORS = [
  { name: 'Dr. Ahmed Zaki',    teaches: ['CS101 B', 'CS102 A', 'CS102 B'] },
  { name: 'Dr. Laila Nabil',   teaches: ['CS101 C'] },
  { name: 'Dr. Sara Hassan',   teaches: ['CS201 A', 'CS201 B'] },
  { name: 'Dr. Omar Farouk',   teaches: ['CS202 A', 'CS202 B'] },
  { name: 'Dr. Mona Adel',     teaches: ['CS203 A', 'CS203 B'] },
  { name: 'Dr. Khaled Nasser', teaches: ['CS204 A', 'CS205 A', 'CS205 B'] },
  { name: 'Dr. Hala Mostafa',  teaches: ['CS206 A', 'CS207 A'] },
  { name: 'Dr. Tamer Hossam',  teaches: ['CS207 B', 'CS211 A'] },
  { name: 'Dr. Reem Adel',     teaches: ['MATH101 A', 'MATH101 B'] },
  { name: 'Dr. Youssef Kamal', teaches: ['MATH102 A', 'MATH102 B'] },
  { name: 'Dr. Nada Sherif',   teaches: [], inactive: true }, // on leave: shows the inactive state
];
const DEMO_PROF_TEACHES = ['CS101 A'];

// ── Students by year: [count, courses] ──
const YEARS = [
  [24, ['CS101', 'CS102', 'MATH101', 'MATH102']],
  [20, ['CS201', 'CS202', 'CS203', 'CS207']],
  [16, ['CS204', 'CS205', 'CS206', 'CS211']],
];
// Teaching weeks run so far this term, per section (week 10 of 14)
const heldWeeks = () => (rand() < 0.3 ? 8 : 9);

const MALE = ['Ahmed', 'Mohamed', 'Omar', 'Youssef', 'Karim', 'Mostafa', 'Ali', 'Hassan', 'Khaled', 'Mahmoud', 'Ibrahim', 'Tarek', 'Amr', 'Hazem', 'Ziad', 'Adham', 'Seif', 'Marwan', 'Hamza', 'Yassin'];
const FEMALE = ['Mariam', 'Nour', 'Salma', 'Farida', 'Habiba', 'Jana', 'Malak', 'Hana', 'Yasmin', 'Aya', 'Rana', 'Laila', 'Dina', 'Menna', 'Reem', 'Nada', 'Sara', 'Lina', 'Rawan', 'Shahd'];
const LAST = ['Hassan', 'Ibrahim', 'Mahmoud', 'Fathy', 'Saleh', 'Mansour', 'Abdelrahman', 'Farouk', 'Gamal', 'Shawky', 'Naguib', 'Ramadan', 'Soliman', 'Zaki', 'Kamel', 'Helmy', 'Fouad', 'Sabry', 'Lotfy', 'Rashad', 'Wahba', 'Abdallah', 'Tawfik', 'Mostafa'];

const slug = (s) => s.toLowerCase().replace(/^dr\.\s*/, '').replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '');
const phone = () => '01' + pick(['0', '1', '2', '5']) + String(Math.floor(rand() * 1e8)).padStart(8, '0');

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const col = (n) => db.collection(n);
  const NAMES = ['adminprofaccounts', 'professors', 'studentaccounts', 'students', 'courses', 'groups'];

  // 1. Backup
  const here = path.dirname(fileURLToPath(import.meta.url));
  const dir = path.join(here, '..', 'backups');
  fs.mkdirSync(dir, { recursive: true });
  const backup = {};
  for (const n of NAMES) backup[n] = await col(n).find().toArray();
  const file = path.join(dir, `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(file, JSON.stringify(backup));
  console.log(`Backup written: ${file}`);

  // 2. Keep real admins (not the demo admin)
  const admins = backup.adminprofaccounts.filter((a) => a.role === 'Admin' && a.email !== 'demo.admin@edugate.com');

  // 3. Clear
  for (const n of NAMES) await col(n).deleteMany({});
  if (admins.length) await col('adminprofaccounts').insertMany(admins);

  const now = new Date();
  const stamp = { createdAt: now, updatedAt: now, __v: 0 };
  const [profHash, studentHash, demoHash] = await Promise.all(
    [PASSWORDS.prof, PASSWORDS.student, PASSWORDS.demo].map((p) => bcrypt.hash(p, 10))
  );

  // 4. Courses and groups
  await col('courses').insertMany(COURSES.map(([code, name, groups]) => ({ courseName: name, code, groups, ...stamp })));
  await col('groups').insertMany(COURSES.flatMap(([code, name, groups]) =>
    groups.map((g) => ({ groupName: g, courseCode: code, courseName: name, ...stamp }))));

  // 5. Professors (+ demo accounts)
  const toCourses = (list) => list.map((s) => {
    const [code, group] = s.split(' ');
    return { _id: new mongoose.Types.ObjectId(), coursename: courseName[code], code, group };
  });
  const addProf = async ({ name, email, username, hash, teaches, inactive }) => {
    const accountId = new mongoose.Types.ObjectId();
    await col('adminprofaccounts').insertOne({ _id: accountId, name, username, email, phoneNumber: phone(), password: hash, role: 'Doctor', ...stamp });
    await col('professors').insertOne({ name, accountId, isActive: !inactive, courses: toCourses(teaches), ...stamp });
  };
  for (const p of PROFESSORS) {
    await addProf({ ...p, email: `${slug(p.name)}@edugate.edu`, username: slug(p.name), hash: profHash });
  }
  await col('adminprofaccounts').insertOne({ name: 'Demo Admin', username: 'demo.admin', email: 'demo.admin@edugate.com', phoneNumber: '01000000001', password: demoHash, role: 'Admin', ...stamp });
  await addProf({ name: 'Demo Professor', email: 'demo.prof@edugate.com', username: 'demo.prof', hash: demoHash, teaches: DEMO_PROF_TEACHES });

  // 6. Students with a realistic attendance pattern
  const sectionHeld = {};
  COURSES.forEach(([code, , groups]) => groups.forEach((g) => { sectionHeld[`${code} ${g}`] = heldWeeks(); }));
  const used = new Set();
  const newName = () => {
    for (;;) {
      const first = rand() < 0.5 ? pick(MALE) : pick(FEMALE);
      const n = `${first} ${pick(LAST)}`;
      if (!used.has(n)) { used.add(n); return n; }
    }
  };
  // How reliably each student turns up: most are steady, a few struggle
  const reliability = () => {
    const r = rand();
    if (r < 0.6) return 0.85 + rand() * 0.13;
    if (r < 0.88) return 0.65 + rand() * 0.2;
    return 0.3 + rand() * 0.3;
  };

  let studentCount = 0;
  for (const [count, courses] of YEARS) {
    for (let i = 0; i < count; i++) {
      const name = newName();
      const accountId = new mongoose.Types.ObjectId();
      const user = slug(name);
      await col('studentaccounts').insertOne({ _id: accountId, name, username: user, email: `${user}@student.edugate.edu`, phoneNumber: phone(), password: studentHash, ...stamp });

      const r = reliability();
      const enrolled = courses.map((code) => {
        const groups = COURSES.find(([c]) => c === code)[2];
        return { _id: new mongoose.Types.ObjectId(), coursename: courseName[code], code, group: groups[i % groups.length] };
      });
      const studentAttend = enrolled.map(({ code, group }) => {
        const held = sectionHeld[`${code} ${group}`];
        return Array.from({ length: WEEKS }, (_, w) => {
          if (w >= held) return false;
          const dip = w === 6 || w === 7 ? 0.08 : 0; // mid-term slump
          return rand() < r - dip;
        });
      });
      await col('students').insertOne({ studentname: name, accountId, courses: enrolled, studentAttend, ...stamp });
      studentCount++;
    }
  }

  console.log(`Kept admins: ${admins.map((a) => a.email).join(', ') || 'none'}`);
  console.log(`Courses ${COURSES.length} · sections ${Object.keys(sectionHeld).length} · professors ${PROFESSORS.length + 1} · students ${studentCount}`);
  console.log(`Passwords: professors ${PASSWORDS.prof} · students ${PASSWORDS.student} · demo ${PASSWORDS.demo}`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
