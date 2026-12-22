import React, { useMemo, useState } from "react";
import Swal from "sweetalert2";
import { studentAPI } from "../../services/api";
import { PillButton } from "./editorial/AdminLayout";
import { DialogShell, ChoiceRow, GroupPicker, Spinner } from "./editorial/Dialog";
import { SearchField, emailOf } from "./studentCourses/shared";

// Shared add-course call: same API and payload shape for both flows
const assignCourse = async (student, course, group) => {
  await studentAPI.addCourse(student._id, {
    coursename: course.courseName,
    code: course.code,
    group,
  });
  await Swal.fire({
    icon: "success",
    title: "Course assigned!",
    text: `${course.courseName}, Group ${group} was added to ${student.studentname}.`,
    showConfirmButton: false,
    timer: 1500,
  });
};

// ── Assign course to student (student first) ───────────────────────────────
export const AssignStudentCourseModal = ({ student, courses = [], onClose, onDone }) => {
  const [code, setCode] = useState("");
  const [group, setGroup] = useState("");
  const [loading, setLoading] = useState(false);
  const course = courses.find((c) => c.code === code);
  const enrolledIn = (c) => student.courses?.find((sc) => sc.code === c.code);

  const handleSubmit = async () => {
    if (!course || !group) {
      Swal.fire({ title: "Select course and group", icon: "warning" });
      return;
    }
    try {
      setLoading(true);
      await assignCourse(student, course, group);
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message || "Could not assign course" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      id="dlg-assign-course"
      kicker="Enrolment"
      title="Assign a course"
      prep="to"
      name={student.studentname}
      onClose={onClose}
      busy={loading}
      footer={
        <>
          <PillButton variant="quiet" onClick={onClose} disabled={loading}>Cancel</PillButton>
          <PillButton variant="solid" onClick={handleSubmit} disabled={loading || !course || !group}>
            {loading && <Spinner />}
            {loading ? "Assigning…" : "Assign course"}
          </PillButton>
        </>
      }
    >
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-xs font-semibold text-ed-muted mb-1.5">Course</legend>
        {courses.length === 0 ? (
          <p className="m-0 text-sm italic text-ed-muted">No courses exist yet. Add one from the dashboard.</p>
        ) : (
          <div className="max-h-[18rem] overflow-y-auto border-t border-ed-line">
            {courses.map((c) => {
              const enrolled = enrolledIn(c);
              const n = c.groups?.length || 0;
              return (
                <ChoiceRow
                  key={c.code}
                  code={c.code}
                  label={c.courseName}
                  on={code === c.code}
                  disabled={!!enrolled || loading}
                  meta={enrolled ? `Enrolled · ${enrolled.group}` : `${n} ${n === 1 ? "group" : "groups"}`}
                  onClick={() => {
                    setCode(c.code);
                    setGroup("");
                  }}
                />
              );
            })}
          </div>
        )}
      </fieldset>
      <GroupPicker course={course} group={group} setGroup={setGroup} disabled={loading} />
    </DialogShell>
  );
};

// ── Remove course from student ─────────────────────────────────────────────
// `courseCode` (optional) preselects one course and limits the list to it,
// used when removing from a course roster.
export const RemoveStudentCourseModal = ({ student, courseCode, onClose, onDone }) => {
  const [selected, setSelected] = useState(courseCode || "");
  const [loading, setLoading] = useState(false);
  const list = (student.courses || []).filter((c) => !courseCode || c.code === courseCode);
  const chosen = list.find((c) => c.code === selected);

  const handleSubmit = async () => {
    if (!selected) {
      Swal.fire({ title: "Select a course", icon: "warning" });
      return;
    }
    try {
      setLoading(true);
      await studentAPI.removeCourse(student._id, selected);
      await Swal.fire({
        icon: "success",
        title: "Course removed!",
        text: `${chosen?.coursename || "The course"} was removed from ${student.studentname}.`,
        showConfirmButton: false,
        timer: 1500,
      });
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message || "Could not remove course" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      id="dlg-remove-course"
      kicker="Unenrol"
      danger
      title="Remove a course"
      prep="from"
      name={student.studentname}
      onClose={onClose}
      busy={loading}
      footer={
        <>
          <PillButton variant="quiet" onClick={onClose} disabled={loading}>Cancel</PillButton>
          <PillButton variant="danger" onClick={handleSubmit} disabled={loading || !selected}>
            {loading && <Spinner />}
            {loading ? "Removing…" : "Remove course"}
          </PillButton>
        </>
      }
    >
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-xs font-semibold text-ed-muted mb-1.5">Course to remove</legend>
        <div className="max-h-[18rem] overflow-y-auto border-t border-ed-line">
          {list.map((c) => (
            <ChoiceRow
              key={c.code}
              code={c.code}
              label={c.coursename}
              meta={`Group ${c.group}`}
              on={selected === c.code}
              disabled={loading}
              onClick={() => setSelected(c.code)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2.5 px-3.5 py-3 rounded-md bg-ed-warn-soft text-ed-warn text-[13px] leading-[1.45]">
        <i className="fa-solid fa-triangle-exclamation mt-0.5" aria-hidden="true" />
        <span>
          The student will no longer be enrolled in this course, and their attendance record for it
          will be deleted. This can't be undone.
        </span>
      </div>
    </DialogShell>
  );
};

// ── Assign a student to a course (course first) ────────────────────────────
export const AssignStudentToCourseModal = ({ course, students = [], onClose, onDone }) => {
  const [studentId, setStudentId] = useState("");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const candidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => !s.courses?.some((c) => c.code === course.code))
      .filter(
        (s) => !q || s.studentname?.toLowerCase().includes(q) || emailOf(s).toLowerCase().includes(q),
      )
      .sort((a, b) => (a.studentname || "").localeCompare(b.studentname || ""));
  }, [students, course.code, search]);

  const student = students.find((s) => s._id === studentId);

  const handleSubmit = async () => {
    if (!student || !group) {
      Swal.fire({ title: "Select student and group", icon: "warning" });
      return;
    }
    try {
      setLoading(true);
      await assignCourse(student, course, group);
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message || "Could not assign course" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      id="dlg-assign-student"
      kicker={`Enrolment · ${course.code}`}
      title="Assign a student"
      prep="to"
      name={course.courseName}
      onClose={onClose}
      busy={loading}
      footer={
        <>
          <PillButton variant="quiet" onClick={onClose} disabled={loading}>Cancel</PillButton>
          <PillButton variant="solid" onClick={handleSubmit} disabled={loading || !student || !group}>
            {loading && <Spinner />}
            {loading ? "Assigning…" : "Assign student"}
          </PillButton>
        </>
      }
    >
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-xs font-semibold text-ed-muted mb-1.5">Student</legend>
        <SearchField
          label="Search students not in this course"
          value={search}
          onChange={setSearch}
          placeholder="Search by name or email…"
          className="mb-2"
        />
        <div className="max-h-[16rem] overflow-y-auto">
          {candidates.length === 0 ? (
            <p className="m-0 py-4 text-sm italic text-ed-muted">
              {search ? "No student matches." : "Every student is already in this course."}
            </p>
          ) : (
            candidates.map((s) => {
              const on = studentId === s._id;
              return (
                <button
                  key={s._id}
                  type="button"
                  aria-pressed={on}
                  disabled={loading}
                  onClick={() => setStudentId(s._id)}
                  className={`w-full flex items-center gap-3 min-h-[44px] py-1.5 px-2.5 border-0 border-b border-ed-line text-left cursor-pointer transition-colors ${
                    on ? "bg-ed-soft" : "bg-transparent hover:bg-ed-soft"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 flex-none rounded-full box-border ${on ? "border-4 border-ed-accent" : "border-[1.5px] border-ed-muted"}`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-ed-ink truncate">{s.studentname}</span>
                    {emailOf(s) && <span className="block text-xs text-ed-muted truncate">{emailOf(s)}</span>}
                  </span>
                  <span className="text-xs text-ed-muted flex-none">
                    {s.courses?.length || 0} {s.courses?.length === 1 ? "course" : "courses"}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </fieldset>
      <GroupPicker course={course} group={group} setGroup={setGroup} disabled={loading} />
    </DialogShell>
  );
};
