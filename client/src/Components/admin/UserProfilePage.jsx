import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminProfAccountAPI, professorAPI, studentAPI, studentAccountAPI, attendanceAPI, courseAPI } from "../../services/api";
import Swal from "sweetalert2";
import { Kicker, PillButton } from "./editorial/AdminLayout";
import { DialogShell, ChoiceRow, ChoiceList, GroupPicker, Spinner } from "./editorial/Dialog";
import { SearchField } from "./studentCourses/shared";

// Restrained warm palette for per-item markers. The ink/muted/accent entries
// use the theme variables so they also read in dark mode.
const COLORS = ["var(--ed-accent)","var(--ed-ink)","var(--ed-success)","var(--ed-warn)","var(--ed-muted)","var(--ed-danger)","var(--ed-faint)"];
const WEEKS = 14;

const ROW_LIMIT = 10; // register rows shown before "Show all"
const MATRIX_COLS = `minmax(140px, 180px) repeat(${WEEKS}, minmax(30px, 1fr)) 56px`;

// Attendance % → theme colour (75% and 50% cut-offs); null means no data
const pctTone = (pct) =>
  pct === null ? "var(--ed-muted)"
  : pct >= 75 ? "var(--ed-success)"
  : pct >= 50 ? "var(--ed-warn)"
  : "var(--ed-danger)";

// ── Editorial style tokens ──
const CARD       = "bg-ed-paper border border-ed-line rounded-[6px]";
const BTN_SM     = "h-8 px-4 rounded-full text-xs font-semibold border cursor-pointer transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1.5";
const BTN_SOLID  = `${BTN_SM} bg-ed-ink text-ed-bg border-ed-ink hover:opacity-90`;
const CHIP       = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-ed-line bg-ed-paper text-ed-ink";
// Groups a professor can be given (fixed list, as before)

export const UserProfilePage = () => {
  const { userId } = useParams();
  const navigate   = useNavigate();

  const [user, setUser]               = useState(null);
  const [profData, setProfData]       = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [studentsMap, setStudentsMap] = useState({});
  const [loading, setLoading]         = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [error, setError]             = useState(null);

  // New states for assign students modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [allStudentAccounts, setAllStudentAccounts] = useState([]);
  const [assignSearch, setAssignSearch] = useState("");
  const [assigningStudentId, setAssigningStudentId] = useState(null);

  // New states for assign courses modal
  const [showAssignCourseModal, setShowAssignCourseModal] = useState(false);
  const [allCourses, setAllCourses] = useState([]);
  const [courseSearch, setCourseSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [assigningCourseId, setAssigningCourseId] = useState(null);
  const [pickedCourseCode, setPickedCourseCode] = useState("");

  // Split register: which course is open on the right, and whether every row shows
  const [selKey, setSelKey] = useState(null);
  const [showAllRows, setShowAllRows] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        // Find account
        let foundUser = null;
        const apRes = await adminProfAccountAPI.getAll();
        if (apRes.success) foundUser = apRes.data.find(u => u._id === userId);

        if (!foundUser) {
          const stRes = await studentAccountAPI.getAll();
          if (stRes.success) {
            foundUser = stRes.data.find(u => u._id === userId);
            if (foundUser) foundUser = { ...foundUser, role: "Student" };
          }
        }

        if (!foundUser) { setError("User not found"); return; }
        setUser(foundUser);

        if (foundUser.role === "Doctor") {
          try {
            const profRes = await professorAPI.getByAccountId(userId);
            if (profRes.success) {
              const prof = profRes.data;
              setProfData(prof);

              if (prof?.courses?.length) {
                setCoursesLoading(true);
                const results = await Promise.all(
                  prof.courses.map(async c => {
                    try {
                      const r = await studentAPI.getByCourseAndGroup(c.code, c.group);
                      return { key: `${c.code}_${c.group}`, students: r.success ? r.data : [] };
                    } catch {
                      return { key: `${c.code}_${c.group}`, students: [] };
                    }
                  })
                );
                const map = {};
                results.forEach(r => { map[r.key] = r.students; });
                setStudentsMap(map);
                setCoursesLoading(false);
              }
            }
          } catch {
            // Professor profile not linked yet — that's OK
            setProfData(null);
          }
        } else if (foundUser.role === "Student") {
          try {
            const stRes = await studentAPI.getByAccountId(userId);
            if (stRes.success) setStudentData(stRes.data);
          } catch {
            // Student profile not linked yet — that's OK
            setStudentData(null);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Could not load user data");
      } finally {
        setLoading(false);
      }
    };
    if (userId) load();
  }, [userId]);

  const toggleStatus = async () => {
    if (!profData) return;
    try {
      await professorAPI.updateStatus(profData._id, !profData.isActive);
      setProfData(p => ({ ...p, isActive: !p.isActive }));
      Swal.fire({ icon: "success", title: "Status updated", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    }
  };

  // Load all student accounts for assignment modal
  const loadStudentAccounts = async () => {
    try {
      const res = await studentAccountAPI.getAll();
      if (res.success) setAllStudentAccounts(res.data);
    } catch (err) {
      console.error("Failed to load student accounts:", err);
    }
  };

  // Open assign students modal
  const openAssignModal = (course) => {
    setSelectedCourse(course);
    setShowAssignModal(true);
    loadStudentAccounts();
  };

  // Load all courses for assignment modal
  const loadCourses = async () => {
    try {
      const res = await courseAPI.getAll();
      if (res.success) setAllCourses(res.data);
    } catch (err) {
      console.error("Failed to load courses:", err);
    }
  };

  // Open assign courses modal
  const openAssignCourseModal = () => {
    setShowAssignCourseModal(true);
    loadCourses();
  };

  // Assign course to professor
  const assignCourse = async (course) => {
    if (!profData || !selectedGroup) {
      Swal.fire({ icon: "warning", title: "Select Group", text: "Please select a group for this course" });
      return;
    }

    try {
      setAssigningCourseId(course.code);
      
      await professorAPI.addCourse(profData._id, {
        coursename: course.courseName, // Map courseName to coursename
        code: course.code,
        group: selectedGroup
      });

      // Refresh professor data
      const profRes = await professorAPI.getByAccountId(userId);
      if (profRes.success) {
        setProfData(profRes.data);
        
        // Reload students for all courses
        if (profRes.data?.courses?.length) {
          const results = await Promise.all(
            profRes.data.courses.map(async c => {
              try {
                const r = await studentAPI.getByCourseAndGroup(c.code, c.group);
                return { key: `${c.code}_${c.group}`, students: r.success ? r.data : [] };
              } catch {
                return { key: `${c.code}_${c.group}`, students: [] };
              }
            })
          );
          const map = {};
          results.forEach(r => { map[r.key] = r.students; });
          setStudentsMap(map);
        }
      }

      Swal.fire({ icon: "success", title: "Course assigned", showConfirmButton: false, timer: 1200 });
      setSelectedGroup("");
      setPickedCourseCode("");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setAssigningCourseId(null);
    }
  };

  // Assign student to course
  const assignStudent = async (studentAccount) => {
    if (!selectedCourse || !profData) return;
    
    try {
      setAssigningStudentId(studentAccount._id);
      
      // First, find or create student profile
      let studentProfile = null;
      try {
        const stRes = await studentAPI.getByAccountId(studentAccount._id);
        if (stRes.success) studentProfile = stRes.data;
      } catch {
        // Student profile doesn't exist, create it
        const createRes = await studentAPI.create({
          studentname: studentAccount.name,
          accountId: studentAccount._id,
          courses: [],
          studentAttend: []
        });
        if (createRes.success) studentProfile = createRes.data;
      }

      if (!studentProfile) {
        throw new Error("Failed to create student profile");
      }

      // Add course to student
      await studentAPI.addCourse(studentProfile._id, {
        coursename: selectedCourse.coursename,
        code: selectedCourse.code,
        group: selectedCourse.group
      });

      // Refresh students for this course
      const key = `${selectedCourse.code}_${selectedCourse.group}`;
      const r = await studentAPI.getByCourseAndGroup(selectedCourse.code, selectedCourse.group);
      setStudentsMap(prev => ({ ...prev, [key]: r.success ? r.data : [] }));

      Swal.fire({ icon: "success", title: "Student assigned", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setAssigningStudentId(null);
    }
  };

  // Attendance helper functions
  const getWeekAttendance = (student, course) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
    );
    if (idx === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[idx]) return new Array(WEEKS).fill(false);
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = raw[idx][i] === true;
    return result;
  };

  const toggleWeek = async (student, course, weekIndex) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
    );
    if (idx === -1) return;
    
    const weeks = getWeekAttendance(student, course);
    const newValue = !weeks[weekIndex];
    
    try {
      await attendanceAPI.update(student._id, idx, weekIndex, newValue);
      const key = `${course.code}_${course.group}`;
      setStudentsMap(prev => ({
        ...prev,
        [key]: (prev[key] || []).map(s => {
          if (s._id !== student._id) return s;
          const newAttend = [...(s.studentAttend || [])];
          newAttend[idx] = [...(newAttend[idx] || new Array(WEEKS).fill(false))];
          newAttend[idx][weekIndex] = newValue;
          return { ...s, studentAttend: newAttend };
        }),
      }));
    } catch (error) {
      console.error('Failed to update attendance:', error);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to update attendance" });
    }
  };

  // ── Loading ──
  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-[3px] border-ed-line border-t-ed-ink rounded-full animate-spin" />
        <p className="text-sm font-medium text-ed-muted">Loading profile…</p>
      </div>
    </div>
  );

  // ── Error ──
  if (error || !user) return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-4 text-center max-w-sm px-6">
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-ed-danger-soft">
          <i className="fa-solid fa-user-slash text-2xl text-ed-danger" />
        </div>
        <div>
          <p className="font-display text-xl font-medium text-ed-ink">{error || "User not found"}</p>
        </div>
        <PillButton variant="solid" onClick={() => navigate(-1)}>
          ← Go Back
        </PillButton>
      </div>
    </div>
  );

  const roleLabel = user.role === "Doctor" ? "Professor" : user.role;
  const roleIcon  = user.role === "Admin" ? "fa-crown" : user.role === "Doctor" ? "fa-chalkboard-user" : "fa-user-graduate";
  const courseCount = profData?.courses?.length || studentData?.courses?.length || 0;

  // Get already assigned student IDs for selected course
  const assignedStudentIds = selectedCourse ?
    (studentsMap[`${selectedCourse.code}_${selectedCourse.group}`] || [])
      .map(s => s.accountId?._id || s.accountId)
      .filter(Boolean) : [];

  // Filter students for assignment modal - exclude already assigned students
  const filteredStudentAccounts = allStudentAccounts.filter(acc => {
    const q = assignSearch.toLowerCase();
    const matchesSearch = !q || acc.name?.toLowerCase().includes(q) || acc.email?.toLowerCase().includes(q);
    const isNotAssigned = !assignedStudentIds.includes(acc._id);
    return matchesSearch && isNotAssigned;
  });

  // Assign Students Modal (per-row assign, as before)
  const AssignStudentsModal = () => {
    const busy = !!assigningStudentId;
    return (
      <DialogShell
        id="dlg-assign-students"
        kicker={`Enrolment · ${selectedCourse?.code || ""}`}
        title="Assign students"
        prep="to"
        name={`${selectedCourse?.coursename || ""} · Group ${selectedCourse?.group || ""}`}
        onClose={() => setShowAssignModal(false)}
        busy={busy}
        footer={
          <PillButton variant="quiet" onClick={() => setShowAssignModal(false)} disabled={busy}>
            Done
          </PillButton>
        }
      >
        <fieldset className="border-0 p-0 m-0">
          <legend className="text-xs font-semibold text-ed-muted mb-1.5">Students</legend>
          <SearchField
            label="Search students not in this group"
            value={assignSearch}
            onChange={setAssignSearch}
            placeholder="Search by name or email…"
            className="mb-2"
          />
          <ChoiceList max="max-h-[20rem]">
            {filteredStudentAccounts.length === 0 ? (
              <p className="m-0 py-[16px] text-sm italic text-ed-muted">
                {assignSearch ? "No student matches." : "No students found."}
              </p>
            ) : (
              filteredStudentAccounts.map((acc) => {
                const rowBusy = assigningStudentId === acc._id;
                return (
                  <div
                    key={acc._id}
                    className={`flex items-center gap-[12px] min-h-[48px] py-1.5 px-2.5 border-b border-ed-line transition-colors ${
                      rowBusy ? "bg-ed-soft" : "hover:bg-ed-soft"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 flex-none rounded-full flex items-center justify-center font-display text-sm text-ed-ink bg-ed-soft border border-ed-line"
                    >
                      {acc.name?.[0]?.toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-ed-ink truncate">{acc.name}</span>
                      {acc.email && <span className="block text-xs text-ed-muted truncate">{acc.email}</span>}
                    </span>
                    <PillButton
                      variant={rowBusy ? "quiet" : "solid"}
                      className="h-8 px-[14px] text-xs flex-none"
                      onClick={() => assignStudent(acc)}
                      disabled={busy}
                      aria-label={`Assign ${acc.name}`}
                    >
                      {rowBusy && <Spinner />}
                      {rowBusy ? "Assigning…" : "Assign"}
                    </PillButton>
                  </div>
                );
              })
            )}
          </ChoiceList>
        </fieldset>
      </DialogShell>
    );
  };

  // Assign Courses Modal: pick a course, pick a group, then assign
  const AssignCoursesModal = () => {
    const q = courseSearch.trim().toLowerCase();
    const filteredCourses = allCourses.filter(c =>
      !q ||
      (c.courseName || c.coursename)?.toLowerCase().includes(q) ||
      c.code?.toLowerCase().includes(q)
    );
    const picked = allCourses.find(c => c.code === pickedCourseCode);
    // Only the course's own groups that this professor doesn't already teach
    const taughtHere = (profData?.courses || []).filter(pc => pc.code === picked?.code).map(pc => pc.group);
    const openGroups = (picked?.groups || []).filter(g => !taughtHere.includes(g));
    const busy = !!assigningCourseId;
    const closeIt = () => setShowAssignCourseModal(false);

    return (
      <DialogShell
        id="dlg-assign-prof-course"
        kicker="Teaching"
        title="Assign a course"
        prep="to"
        name={user.name}
        onClose={closeIt}
        busy={busy}
        footer={
          <>
            <PillButton variant="quiet" onClick={closeIt} disabled={busy}>Cancel</PillButton>
            <PillButton
              variant="solid"
              onClick={() => picked && assignCourse(picked)}
              disabled={busy || !picked || !selectedGroup}
            >
              {busy && <Spinner />}
              {busy ? "Assigning…" : "Assign course"}
            </PillButton>
          </>
        }
      >
        <fieldset className="border-0 p-0 m-0">
          <legend className="text-xs font-semibold text-ed-muted mb-1.5">Course</legend>
          <SearchField
            label="Search courses"
            value={courseSearch}
            onChange={setCourseSearch}
            placeholder="Search by name or code…"
            className="mb-2"
          />
          {filteredCourses.length === 0 ? (
            <p className="m-0 py-[16px] text-sm italic text-ed-muted">
              {courseSearch ? "No course matches." : "No courses found."}
            </p>
          ) : (
            <ChoiceList>
              {filteredCourses.map((course) => {
                const taught = (profData?.courses || [])
                  .filter(pc => pc.code === course.code)
                  .map(pc => pc.group);
                return (
                  <ChoiceRow
                    key={course.code}
                    code={course.code}
                    label={course.courseName || course.coursename}
                    meta={taught.length ? `Teaching · ${taught.join(", ")}` : ""}
                    on={pickedCourseCode === course.code}
                    disabled={busy}
                    onClick={() => { setPickedCourseCode(course.code); setSelectedGroup(""); }}
                  />
                );
              })}
            </ChoiceList>
          )}
        </fieldset>
        <GroupPicker
          course={picked}
          groups={openGroups}
          group={selectedGroup}
          setGroup={setSelectedGroup}
          disabled={busy}
        />
      </DialogShell>
    );
  };

  // ── Professor: split register (profile + courses left, attendance right) ──
  const courseKey   = (c) => `${c.code}_${c.group}`;
  const profCourses = profData?.courses || [];
  const curCourse   = profCourses.find(c => courseKey(c) === selKey) || profCourses[0] || null;
  const curStudents = curCourse ? (studentsMap[courseKey(curCourse)] || []) : [];
  const shownStudents = showAllRows ? curStudents : curStudents.slice(0, ROW_LIMIT);

  const coursePct = (course) => {
    const list = studentsMap[courseKey(course)] || [];
    if (!list.length) return null;
    const present = list.reduce((sum, st) => sum + getWeekAttendance(st, course).filter(Boolean).length, 0);
    return Math.round((present / (list.length * WEEKS)) * 100);
  };
  const curPct = curCourse ? coursePct(curCourse) : null;
  const weekTotals = Array.from({ length: WEEKS }, (_, w) =>
    curCourse ? curStudents.filter(st => getWeekAttendance(st, curCourse)[w]).length : 0);

  const pickCourse = (c) => { setSelKey(courseKey(c)); setShowAllRows(false); };
  const isActive = !!profData?.isActive;

  const professorView = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 py-5">
        <PillButton variant="quiet" onClick={() => navigate(-1)} className="h-9">
          <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" /> Back
        </PillButton>
        <Kicker>Professor profile · {WEEKS}-week term</Kicker>
      </div>

      <div className={`${CARD} overflow-hidden grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)]`}>
        {/* ── Left: who, status, account, courses ── */}
        <aside className="flex flex-col border-b lg:border-b-0 lg:border-r border-ed-line">
          <div className="px-6 pt-6 pb-5 border-b-[1.5px] border-ed-ink">
            <div className="flex items-center gap-3.5">
              <span className="w-[60px] h-[60px] rounded-full flex items-center justify-center flex-none font-display text-[28px] text-ed-ink bg-ed-soft border border-ed-line">
                {user.name?.[0]?.toUpperCase()}
              </span>
              <div className="min-w-0">
                <h1 className="m-0 font-display text-[2rem] leading-[1.05] font-medium tracking-[-0.01em] text-ed-ink break-words">{user.name}</h1>
                <p className="m-0 mt-1 text-[13px] text-ed-muted break-all">Professor · {user.email}</p>
              </div>
            </div>

            {profData && (
              <div className="flex items-center justify-between mt-4 px-3.5 py-2.5 rounded-[6px] bg-ed-soft">
                <span className="text-sm font-semibold" style={{ color: isActive ? "var(--ed-success)" : "var(--ed-danger)" }}>
                  {isActive ? "Active" : "Inactive"}
                </span>
                <button type="button" role="switch" aria-checked={isActive} aria-label="Professor account active"
                  onClick={toggleStatus}
                  className="w-[52px] h-[30px] rounded-full border-0 p-[3px] flex cursor-pointer transition-all"
                  style={{ background: isActive ? "var(--ed-success)" : "var(--ed-muted)", justifyContent: isActive ? "flex-end" : "flex-start" }}>
                  <span className="w-6 h-6 rounded-full bg-ed-paper" />
                </button>
              </div>
            )}

            <dl className="m-0 mt-3.5 grid grid-cols-[90px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
              {[
                ["Full name", user.name],
                ["Username",  user.username || "—", true],
                ["Email",     user.email],
                ["Phone",     user.phoneNumber || "Not provided"],
                ["Role",      "Professor"],
              ].map(([k, v, mono]) => (
                <React.Fragment key={k}>
                  <dt className="text-ed-muted">{k}</dt>
                  <dd className={`m-0 font-medium text-ed-ink break-all ${mono ? "font-mono" : ""}`}>{v}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>

          <h2 className="m-0 px-6 pt-4 pb-2 text-xs font-semibold tracking-[0.14em] uppercase text-ed-muted">
            Assigned courses · {profCourses.length}
          </h2>

          {coursesLoading ? (
            <div className="px-6 py-2 flex flex-col gap-2">
              {[1, 2, 3].map(i => <div key={i} className="h-12 rounded bg-ed-soft animate-pulse" />)}
            </div>
          ) : !profCourses.length ? (
            <p className="m-0 px-6 py-3 text-sm text-ed-muted">No courses assigned yet.</p>
          ) : (
            <div role="listbox" aria-label="Courses" className="flex flex-col max-h-[420px] overflow-y-auto ed-scroll">
              {profCourses.map((c) => {
                const on = curCourse && courseKey(c) === courseKey(curCourse);
                const n = (studentsMap[courseKey(c)] || []).length;
                const p = coursePct(c);
                return (
                  <button key={courseKey(c)} type="button" role="option" aria-selected={!!on}
                    onClick={() => pickCourse(c)}
                    className={`text-left border-0 px-6 py-3 grid grid-cols-[64px_minmax(0,1fr)_auto] gap-2.5 items-center cursor-pointer transition-colors ${on ? "bg-ed-soft" : "bg-transparent hover:bg-ed-soft"}`}>
                    <span className="font-mono text-[13px] font-bold text-ed-ink">{c.code}</span>
                    <span className="min-w-0">
                      <span className="block font-display text-[17px] text-ed-ink truncate">{c.coursename}</span>
                      <span className="block text-xs text-ed-muted">Group {c.group} · {n ? `${n} student${n !== 1 ? "s" : ""}` : "no students"}</span>
                    </span>
                    <span className="text-[13px] font-bold" style={{ color: pctTone(p) }}>{p === null ? "—" : `${p}%`}</span>
                  </button>
                );
              })}
            </div>
          )}

          {profData && (
            <div className="px-6 pt-4 pb-6 mt-auto">
              <button type="button" onClick={openAssignCourseModal}
                className="w-full h-11 rounded-full border-0 bg-ed-ink text-ed-bg text-sm font-semibold cursor-pointer hover:opacity-90 transition-opacity">
                + Assign course
              </button>
            </div>
          )}
        </aside>

        {/* ── Right: the selected course's register ── */}
        <main className="min-w-0 px-5 md:px-8 py-6">
          {!profData ? (
            <div className="py-20 text-center">
              <p className="m-0 font-display text-[26px] text-ed-ink">Professor profile not found</p>
              <p className="m-0 mt-2 text-sm text-ed-muted">This account hasn't been linked to a professor profile yet.</p>
            </div>
          ) : !curCourse ? (
            <div className="py-20 text-center">
              <p className="m-0 font-display text-[26px] text-ed-ink">No courses yet</p>
              <p className="m-0 mt-2 mb-5 text-sm text-ed-muted">Assign a course, then its attendance register shows here.</p>
              <PillButton variant="solid" onClick={openAssignCourseModal}>+ Assign course</PillButton>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap justify-between items-end gap-4 pb-4 border-b-[1.5px] border-ed-ink">
                <div className="min-w-0">
                  <Kicker>{curCourse.code} · Group {curCourse.group} · {curStudents.length} student{curStudents.length !== 1 ? "s" : ""}</Kicker>
                  <h2 className="m-0 mt-1.5 font-display text-[2.375rem] leading-[1.05] font-medium tracking-[-0.02em] text-ed-ink">{curCourse.coursename}</h2>
                </div>
                <div className="flex items-end gap-5">
                  <div className="text-right">
                    <div className="text-[11px] font-semibold tracking-[0.14em] uppercase text-ed-muted">Overall</div>
                    <div className="font-display text-[40px] leading-none" style={{ color: pctTone(curPct) }}>{curPct === null ? "—" : `${curPct}%`}</div>
                  </div>
                  <PillButton variant="outline" onClick={() => openAssignModal(curCourse)}>+ Assign students</PillButton>
                </div>
              </div>

              {coursesLoading ? (
                <div className="py-6 flex flex-col gap-2">
                  {[1, 2, 3, 4].map(i => <div key={i} className="h-9 rounded bg-ed-soft animate-pulse" />)}
                </div>
              ) : !curStudents.length ? (
                <div className="py-20 text-center">
                  <p className="m-0 font-display text-[26px] text-ed-ink">No students enrolled</p>
                  <p className="m-0 mt-2 mb-5 text-sm text-ed-muted">This group has no students yet, so there is nothing to mark.</p>
                  <PillButton variant="solid" onClick={() => openAssignModal(curCourse)}>+ Assign students</PillButton>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto ed-scroll">
                    <div className="min-w-[720px]">
                      <div className="grid items-center pt-3 pb-2 text-[11px] font-semibold text-ed-muted" style={{ gridTemplateColumns: MATRIX_COLS }}>
                        <span className="tracking-[0.12em]">STUDENT</span>
                        {Array.from({ length: WEEKS }, (_, w) => <span key={w} className="text-center">W{w + 1}</span>)}
                        <span className="text-right">%</span>
                      </div>

                      {shownStudents.map((st) => {
                        const weeks = getWeekAttendance(st, curCourse);
                        const p = Math.round((weeks.filter(Boolean).length / WEEKS) * 100);
                        const name = st.accountId?.name || st.studentname || "Unknown";
                        return (
                          <div key={st._id} className="grid items-center py-1 border-t border-ed-soft" style={{ gridTemplateColumns: MATRIX_COLS }}>
                            <span className="text-sm font-semibold text-ed-ink truncate pr-2" title={name}>{name}</span>
                            {weeks.map((on, w) => (
                              <button key={w} type="button" aria-pressed={on}
                                aria-label={`${name}, week ${w + 1}, ${on ? "present" : "absent"}`}
                                onClick={() => toggleWeek(st, curCourse, w)}
                                className="w-[30px] h-[30px] mx-auto p-0 rounded-[6px] text-xs font-bold cursor-pointer transition-all hover:scale-105"
                                style={on
                                  ? { background: "var(--ed-success)", color: "var(--ed-paper)", border: "1px solid var(--ed-success)" }
                                  : { background: "var(--ed-paper)", color: "var(--ed-muted)", border: "1px solid var(--ed-line)" }}>
                                {on ? <i className="fa-solid fa-check text-[10px]" aria-hidden="true" /> : null}
                              </button>
                            ))}
                            <span className="text-right text-[13px] font-bold" style={{ color: pctTone(p) }}>{p}%</span>
                          </div>
                        );
                      })}

                      <div className="grid items-center py-2.5 border-t-[1.5px] border-ed-ink text-xs font-bold text-ed-ink" style={{ gridTemplateColumns: MATRIX_COLS }}>
                        <span className="text-[11px] tracking-[0.12em] text-ed-muted">PRESENT</span>
                        {weekTotals.map((t, w) => <span key={w} className="text-center">{t}</span>)}
                        <span />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-between gap-3 mt-3 text-[13px] text-ed-muted">
                    <span className="flex flex-wrap gap-4 items-center">
                      <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] bg-ed-success" />Present</span>
                      <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] border border-ed-line" />Absent</span>
                      <span>Click a cell to toggle · saved at once</span>
                    </span>
                    {curStudents.length > ROW_LIMIT && (
                      <span>
                        Showing {shownStudents.length} of {curStudents.length} ·{" "}
                        <button type="button" onClick={() => setShowAllRows(v => !v)}
                          className="p-0 border-0 bg-transparent font-semibold underline text-ed-ink cursor-pointer">
                          {showAllRows ? "Show fewer" : "Show all"}
                        </button>
                      </span>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );

  return (
    <div className="pb-16">
      {/* Modals (called as functions so their inputs keep focus while typing) */}
      {showAssignModal && AssignStudentsModal()}
      {showAssignCourseModal && AssignCoursesModal()}

      {user.role === "Doctor" ? professorView : (<>
      {/* ── Masthead ── */}
      <section className="pt-8 pb-7 border-b border-ed-line">
        <PillButton variant="quiet" onClick={() => navigate(-1)} className="h-9 mb-7">
          <i className="fa-solid fa-arrow-left text-xs" /> Back
        </PillButton>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full flex items-center justify-center font-display text-4xl font-medium text-ed-ink bg-ed-soft border border-ed-line flex-shrink-0">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <Kicker>
                <i className={`fa-solid ${roleIcon} text-[10px] mr-1.5`} />{roleLabel}
              </Kicker>
              <h1 className="mt-2 mb-0 font-display text-4xl md:text-[3rem] leading-[1.05] font-medium tracking-[-0.02em] text-ed-ink">{user.name}</h1>
              <p className="text-ed-muted text-sm mt-1.5">{user.email}</p>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className={CHIP}>
                  <i className={`fa-solid ${roleIcon} text-[10px] text-ed-muted`} /> {roleLabel}
                </span>
                {profData && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                    style={{
                      background: profData.isActive ? "var(--ed-success-soft)" : "var(--ed-danger-soft)",
                      color: profData.isActive ? "var(--ed-success)" : "var(--ed-danger)",
                      border: `1px solid ${profData.isActive ? "var(--ed-success)" : "var(--ed-danger)"}`,
                    }}>
                    <span className="w-1.5 h-1.5 rounded-full"
                      style={{ background: profData.isActive ? "var(--ed-success)" : "var(--ed-danger)" }} />
                    {profData.isActive ? "Active" : "Inactive"}
                  </span>
                )}
                <span className={CHIP}>
                  <i className="fa-solid fa-book text-[10px] text-ed-muted" /> {courseCount} course{courseCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          {profData && (
            <PillButton variant={profData.isActive ? "outline" : "accent"} onClick={toggleStatus}>
              <i className={`fa-solid ${profData.isActive ? "fa-pause" : "fa-play"} text-xs`} />
              {profData.isActive ? "Deactivate" : "Activate"}
            </PillButton>
          )}
        </div>
      </section>

      {/* ── Content ── */}
      <div className="pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left: Account info ── */}
          <div className="lg:col-span-1">
            <div className={`${CARD} p-6`}>
              <h3 className="m-0 pb-3 mb-5 font-display text-xl font-medium text-ed-ink border-b-[1.5px] border-ed-ink">Account Info</h3>
              <div className="flex flex-col gap-4">
                {[
                  { label: "Full Name",    value: user.name,                              icon: "fa-user"          },
                  { label: "Username",     value: user.username,                          icon: "fa-at"            },
                  { label: "Email",        value: user.email,                             icon: "fa-envelope"      },
                  { label: "Phone",        value: user.phoneNumber || "Not provided",     icon: "fa-phone"         },
                  { label: "Role",         value: roleLabel,                              icon: roleIcon           },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-ed-soft">
                      <i className={`fa-solid ${icon} text-xs text-ed-ink`} />
                    </div>
                    <div className="min-w-0">
                      <Kicker className="text-[10px]">{label}</Kicker>
                      <p className="text-sm font-semibold mt-0.5 text-ed-ink break-words">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Courses ── */}
          <div className="lg:col-span-2">

            {/* Student courses */}
            {user.role === "Student" && (
              <div className={`${CARD} overflow-hidden`}>
                <div className="mx-6 pt-6 pb-3 flex items-end justify-between gap-3 border-b-[1.5px] border-ed-ink">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center bg-ed-soft">
                      <i className="fa-solid fa-graduation-cap text-ed-ink text-sm" />
                    </div>
                    <div>
                      <h3 className="m-0 font-display text-xl font-medium text-ed-ink">Enrolled Courses</h3>
                      <p className="text-xs text-ed-muted">{studentData?.courses?.length || 0} courses</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-ed-success-soft text-ed-success">
                    {studentData?.courses?.length || 0} enrolled
                  </span>
                </div>

                <div className="p-6">
                  {!studentData?.courses?.length ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-14 h-14 rounded-full flex items-center justify-center bg-ed-soft">
                        <i className="fa-solid fa-book-open text-xl text-ed-muted" />
                      </div>
                      <p className="text-sm font-semibold text-ed-ink">No courses enrolled</p>
                      <button onClick={() => navigate("/admin/stdCourse")} className={`${BTN_SOLID} h-9`}>
                        Enroll in Courses
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {studentData.courses.map((c, i) => {
                        const col = COLORS[i % COLORS.length];
                        return (
                          <div key={i} className="rounded-[4px] p-4 bg-ed-paper border border-ed-line"
                            style={{ borderLeft: `3px solid ${col}` }}>
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-ed-soft">
                                <i className="fa-solid fa-book text-sm text-ed-ink" />
                              </div>
                              <div>
                                <p className="font-display text-lg font-medium text-ed-ink">{c.coursename}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-ed-soft text-ed-ink">{c.code}</span>
                                  <span className="text-[11px] text-ed-muted">Group {c.group}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Admin */}
            {user.role === "Admin" && (
              <div className={`${CARD} p-8 flex flex-col items-center justify-center text-center`}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-ed-warn-soft">
                  <i className="fa-solid fa-crown text-2xl text-ed-warn" />
                </div>
                <h3 className="m-0 mb-1 font-display text-2xl font-medium text-ed-ink">System Administrator</h3>
                <p className="text-sm text-ed-muted">This user has full administrative access to the system.</p>
              </div>
            )}

          </div>
        </div>
      </div>
      </>)}
    </div>
  );
};
