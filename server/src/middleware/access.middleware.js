import mongoose from 'mongoose';
import Professor from '../../db/models/Professor.model.js';
import Student from '../../db/models/Student.model.js';

/*
 * Ownership rules on top of `authenticate` + role checks.
 *
 *   Admin    – everything.
 *   Doctor   – only while their professor profile is active; only their own
 *              professor profile; only course groups they teach (rosters,
 *              attendance, enrolment changes in those groups).
 *   Student  – only their own student record.
 *
 * Every helper answers 403 "Access denied" (or 404 when the record a check
 * needs does not exist), so the client's existing error handling applies.
 */

const deny = (res, message = 'Access denied') =>
  res.status(403).json({ success: false, message });

const same = (a, b) => a != null && b != null && String(a) === String(b);
const sameCode = (a, b) => String(a ?? '').toUpperCase() === String(b ?? '').toUpperCase();

const isAdmin = (req) => req.user?.role === 'Admin';
const isDoctor = (req) => req.user?.role === 'Doctor';
const isStudent = (req) => req.user?.role === 'Student';

/** The signed-in professor's profile (cached on the request). */
export const loadProfessor = async (req) => {
  if (req.professor === undefined) {
    req.professor = await Professor.findOne({ accountId: req.user.id });
  }
  return req.professor;
};

/** Does this professor teach the course (and, if given, this group)? */
export const teaches = (prof, code, group) =>
  !!prof?.courses?.some((c) => sameCode(c.code, code) && (group === undefined || c.group === group));

/** Active professor profile for a Doctor, or null (and the response is sent). */
const activeProfessor = async (req, res) => {
  const prof = await loadProfessor(req);
  if (!prof) {
    deny(res, 'Professor profile not found');
    return null;
  }
  if (prof.isActive === false) {
    deny(res, 'Your professor account is inactive. Please contact the administrator.');
    return null;
  }
  return prof;
};

const findStudent = async (id) =>
  mongoose.isValidObjectId(id) ? Student.findById(id) : null;

/** Wrap an async check so thrown errors become 500s instead of hanging. */
const guard = (check) => async (req, res, next) => {
  try {
    await check(req, res, next);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── Professors ──────────────────────────────────────────────────────────────

/** /professors/:id/... — Admin, or the Doctor who owns that profile. */
export const ownProfessor = (param = 'id') =>
  guard(async (req, res, next) => {
    if (isAdmin(req)) return next();
    if (!isDoctor(req)) return deny(res);
    const prof = await activeProfessor(req, res);
    if (!prof) return;
    if (!same(prof._id, req.params[param])) return deny(res);
    next();
  });

/** /professors/account/:accountId — Admin, or the Doctor reading their own. */
export const ownProfessorAccount = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (isDoctor(req) && same(req.user.id, req.params.accountId)) return next();
  deny(res);
});

/** Lists of professors / courses data used by the professor portal. */
export const staffOnly = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  if (await activeProfessor(req, res)) next();
});

// ── Students ────────────────────────────────────────────────────────────────

/** /students/course/:courseCode[/group/:group] — Admin, or a Doctor teaching it. */
export const canViewRoster = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  if (!teaches(prof, req.params.courseCode, req.params.group)) return deny(res);
  next();
});

/** Does a Doctor teach at least one of this student's course groups? */
const teachesStudent = (prof, student) =>
  !!student?.courses?.some((c) => teaches(prof, c.code, c.group));

/**
 * One student record, by student id (`param`, default :id) — Admin; the student
 * themself; or a Doctor who teaches the student in some course group.
 */
export const canViewStudent = (param = 'id') =>
  guard(async (req, res, next) => {
    if (isAdmin(req)) return next();
    const student = await findStudent(req.params[param]);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (isStudent(req)) return same(student.accountId, req.user.id) ? next() : deny(res);
    if (!isDoctor(req)) return deny(res);
    const prof = await activeProfessor(req, res);
    if (!prof) return;
    if (!teachesStudent(prof, student)) return deny(res);
    next();
  });

/** /students/account/:accountId — Admin, the student themself, or their professor. */
export const canViewStudentAccount = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (isStudent(req)) return same(req.params.accountId, req.user.id) ? next() : deny(res);
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  const student = mongoose.isValidObjectId(req.params.accountId)
    ? await Student.findOne({ accountId: req.params.accountId })
    : null;
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  if (!teachesStudent(prof, student)) return deny(res);
  next();
});

/** POST /students/:id/courses — Admin, or a Doctor enrolling into a group they teach. */
export const canEnrol = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  if (!teaches(prof, req.body?.code, req.body?.group)) return deny(res);
  next();
});

/** DELETE /students/:id/courses/:courseCode — Admin, or a Doctor teaching that student's group. */
export const canUnenrol = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  const student = await findStudent(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const entry = student.courses.find((c) => sameCode(c.code, req.params.courseCode));
  if (!entry || !teaches(prof, entry.code, entry.group)) return deny(res);
  next();
});

// ── Attendance ──────────────────────────────────────────────────────────────

/** PUT /attendance/:studentId/:courseIndex/:weekIndex — Admin, or the Doctor teaching that course group. */
export const canMarkAttendance = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  const student = await findStudent(req.params.studentId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  const entry = student.courses[Number(req.params.courseIndex)];
  if (!entry || !teaches(prof, entry.code, entry.group)) return deny(res);
  next();
});

/** POST /attendance/bulk — Admin, or the Doctor teaching body.courseCode / body.group. */
export const canMarkBulk = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  if (!teaches(prof, req.body?.courseCode, req.body?.group)) return deny(res);
  next();
});

/** GET /attendance/stats/:studentId/:courseIndex — staff as above, or the student themself. */
export const canViewStats = guard(async (req, res, next) => {
  if (isAdmin(req)) return next();
  const student = await findStudent(req.params.studentId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  if (isStudent(req)) return same(student.accountId, req.user.id) ? next() : deny(res);
  if (!isDoctor(req)) return deny(res);
  const prof = await activeProfessor(req, res);
  if (!prof) return;
  const entry = student.courses[Number(req.params.courseIndex)];
  if (!entry || !teaches(prof, entry.code, entry.group)) return deny(res);
  next();
});
