import React, { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { courseAPI, studentAPI } from "../../services/api";
import {
  AssignStudentCourseModal,
  AssignStudentToCourseModal,
  RemoveStudentCourseModal,
} from "./StudentCourseModal";
import { PageMasthead } from "./editorial/AdminLayout";
import { ByStudentView } from "./studentCourses/ByStudentView";
import { ByCourseView } from "./studentCourses/ByCourseView";

const VIEWS = [
  { key: "student", label: "By student", icon: "fa-user-graduate" },
  { key: "course", label: "By course", icon: "fa-table-columns" },
];

export const AdminStudentCourse = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("student");
  // { type: "assign" | "remove" | "assignToCourse", student?, course?, courseCode? }
  const [dialog, setDialog] = useState(null);

  // One load for both views; only the first load shows the spinner so the
  // views keep their search/page state when refreshing after a change.
  const fetchData = useCallback(async (initial = false) => {
    try {
      if (initial) setLoading(true);
      const [stRes, coRes] = await Promise.all([studentAPI.getAll(), courseAPI.getAll()]);
      if (stRes.success) setStudents(stRes.data);
      if (coRes.success) setCourses(coRes.data);
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to load students and courses" });
    } finally {
      if (initial) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  const close = () => setDialog(null);
  const refresh = () => fetchData();

  return (
    <div className="flex flex-col pb-14">
      {dialog?.type === "assign" && (
        <AssignStudentCourseModal student={dialog.student} courses={courses} onClose={close} onDone={refresh} />
      )}
      {dialog?.type === "remove" && (
        <RemoveStudentCourseModal
          student={dialog.student}
          courseCode={dialog.courseCode}
          onClose={close}
          onDone={refresh}
        />
      )}
      {dialog?.type === "assignToCourse" && (
        <AssignStudentToCourseModal course={dialog.course} students={students} onClose={close} onDone={refresh} />
      )}

      <PageMasthead
        kicker={`Admin panel · Enrolment${view === "course" ? " · by course" : ""}`}
        title={view === "course" ? <>Course <em>rosters</em></> : <>Student <em>courses</em></>}
        actions={
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-5xl leading-none font-medium text-ed-ink">
                {view === "course" ? courses.length : students.length}
              </span>
              <span className="text-sm font-semibold text-ed-muted">
                {view === "course" ? (courses.length === 1 ? "course" : "courses") : students.length === 1 ? "student" : "students"}
              </span>
            </div>
            <div
              role="group"
              aria-label="Assign by"
              className="flex gap-1 p-1 rounded-full bg-ed-paper border border-ed-line"
            >
              {VIEWS.map((v) => {
                const on = view === v.key;
                return (
                  <button
                    key={v.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setView(v.key)}
                    className={`h-9 px-4 rounded-full border-0 text-[13px] font-semibold cursor-pointer inline-flex items-center gap-2 transition-colors ${
                      on ? "bg-ed-ink text-ed-bg" : "bg-transparent text-ed-ink hover:bg-ed-soft"
                    }`}
                  >
                    <i className={`fa-solid ${v.icon} text-xs`} aria-hidden="true" />
                    {v.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      {loading ? (
        <div className="py-32 flex items-center justify-center" role="status">
          <span className="sr-only">Loading…</span>
          <div className="w-10 h-10 border-[3px] border-ed-line border-t-ed-accent rounded-full animate-spin" aria-hidden="true" />
        </div>
      ) : view === "student" ? (
        <ByStudentView
          students={students}
          onAssign={(student) => setDialog({ type: "assign", student })}
          onRemove={(student) => setDialog({ type: "remove", student })}
        />
      ) : (
        <ByCourseView
          students={students}
          courses={courses}
          onAssignToCourse={(course) => setDialog({ type: "assignToCourse", course })}
          onRemoveFromCourse={(student, courseCode) => setDialog({ type: "remove", student, courseCode })}
          onAssignStudent={(student) => setDialog({ type: "assign", student })}
        />
      )}
    </div>
  );
};
