import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { professorAPI, courseAPI } from "../../services/api";
import { PillButton } from "../admin/editorial/AdminLayout";
import { DialogShell, ChoiceList, ChoiceRow, GroupPicker, DialogNote, Spinner } from "../admin/editorial/Dialog";

// Groups of `code` the professor already teaches
const taughtGroups = (professor, code) =>
  (professor?.courses || []).filter((c) => c.code === code).map((c) => c.group);

// ── Assign course to professor ─────────────────────────────────────────────
export const AssignCourseModal = ({ professor, onClose, onDone }) => {
  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState({
    coursename: "",
    group: "",
    code: "",
  });

  useEffect(() => {
    courseAPI
      .getAll()
      .then((r) => {
        if (r.success) setAllCourses(r.data);
      })
      .catch(console.error);
  }, []);

  const chooseCourse = (course) => {
    setSelected({ coursename: course.courseName, code: course.code, group: "" });
    setAllGroups(course.groups || []);
  };

  const course = allCourses.find((c) => c.code === selected.code);
  const taught = taughtGroups(professor, selected.code);
  const openGroups = allGroups.filter((g) => !taught.includes(g));

  const handleSubmit = async () => {
    if (!selected.coursename || !selected.group || !selected.code) {
      Swal.fire({
        title: "Incomplete",
        text: "Select both a course and a group",
        icon: "warning",
      });
      return;
    }
    try {
      setLoading(true);
      await professorAPI.addCourse(professor._id, selected);
      await Swal.fire({
        icon: "success",
        title: "Course assigned!",
        showConfirmButton: false,
        timer: 1500,
      });
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: err.message || "Could not assign course",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      id="dlg-assign-prof-course"
      kicker="Teaching"
      title="Assign a course"
      prep="to"
      name={professor?.name}
      onClose={onClose}
      busy={loading}
      footer={
        <>
          <PillButton variant="quiet" onClick={onClose} disabled={loading}>Cancel</PillButton>
          <PillButton variant="solid" onClick={handleSubmit} disabled={loading || !selected.group}>
            {loading && <Spinner />}
            {loading ? "Assigning…" : "Assign course"}
          </PillButton>
        </>
      }
    >
      <fieldset className="border-0 p-0 m-0">
        <legend className="text-xs font-semibold text-ed-muted mb-1.5">Course</legend>
        {allCourses.length === 0 ? (
          <p className="m-0 text-sm italic text-ed-muted">No courses to show yet.</p>
        ) : (
          <ChoiceList>
            {allCourses.map((c) => {
              const groups = c.groups || [];
              const mine = taughtGroups(professor, c.code);
              const full = groups.length > 0 && groups.every((g) => mine.includes(g));
              const n = groups.length;
              return (
                <ChoiceRow
                  key={c._id || c.code}
                  code={c.code}
                  label={c.courseName}
                  on={selected.code === c.code}
                  disabled={full || loading}
                  meta={full ? `Teaching · ${mine.join(", ")}` : `${n} ${n === 1 ? "group" : "groups"}`}
                  onClick={() => chooseCourse(c)}
                />
              );
            })}
          </ChoiceList>
        )}
      </fieldset>
      <GroupPicker
        course={course}
        groups={openGroups}
        group={selected.group}
        setGroup={(g) => setSelected((p) => ({ ...p, group: g }))}
        disabled={loading}
      />
      {course && taught.length > 0 && (
        <DialogNote tone="info" icon="fa-circle-info">
          Already teaching {taught.length === 1 ? "group" : "groups"} {taught.join(", ")} of this course.
        </DialogNote>
      )}
    </DialogShell>
  );
};

// ── Remove course from professor ───────────────────────────────────────────
export const RemoveCourseModal = ({ professor, onClose, onDone }) => {
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  // One row per course code: removal is by code, so it drops every group of it
  const list = [];
  (professor?.courses || []).forEach((c) => {
    const row = list.find((r) => r.code === c.code);
    if (row) row.groups.push(c.group);
    else list.push({ code: c.code, coursename: c.coursename, groups: [c.group] });
  });

  const handleSubmit = async () => {
    if (!selected) {
      Swal.fire({ title: "Select a course", icon: "warning" });
      return;
    }
    try {
      setLoading(true);
      await professorAPI.removeCourse(professor._id, selected);
      await Swal.fire({
        icon: "success",
        title: "Course removed!",
        showConfirmButton: false,
        timer: 1500,
      });
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: err.message || "Could not remove course",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      id="dlg-remove-prof-course"
      kicker="Teaching"
      danger
      title="Remove a course"
      prep="from"
      name={professor?.name}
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
        {list.length === 0 ? (
          <p className="m-0 text-sm italic text-ed-muted">This professor has no courses assigned.</p>
        ) : (
          <ChoiceList>
            {list.map((c) => (
              <ChoiceRow
                key={c.code}
                code={c.code}
                label={c.coursename}
                meta={`${c.groups.length === 1 ? "Group" : "Groups"} ${c.groups.join(", ")}`}
                on={selected === c.code}
                disabled={loading}
                onClick={() => setSelected(c.code)}
              />
            ))}
          </ChoiceList>
        )}
      </fieldset>
      <DialogNote>
        The professor will no longer teach this course. If they teach it in more than one group, every
        group is removed.
      </DialogNote>
    </DialogShell>
  );
};
