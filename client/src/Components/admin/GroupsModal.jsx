import React, { useCallback, useEffect, useState } from "react";
import { groupAPI } from "../../services/api";
import Swal from "sweetalert2";
import { PillButton } from "./editorial/AdminLayout";
import { DialogShell, Spinner } from "./editorial/Dialog";

export const GroupsModal = ({ onClose }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const res = await groupAPI.getAll();
      if (res.success) setGroups(res.data);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load groups",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = async (group) => {
    const result = await Swal.fire({
      title: "Delete Group?",
      text: `Delete "${group.groupName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#3b82f6",
      confirmButtonText: "Delete",
    });
    if (!result.isConfirmed) return;
    try {
      await groupAPI.delete(group._id);
      await Swal.fire({
        icon: "success",
        title: "Deleted!",
        showConfirmButton: false,
        timer: 1500,
      });
      fetchGroups();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete group",
      });
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const byCourse = groups.reduce((acc, g) => {
    const key = g.courseCode || "Unassigned";
    if (!acc[key])
      acc[key] = {
        courseName: g.courseName || "Unassigned",
        courseCode: key,
        groups: [],
      };
    acc[key].groups.push(g);
    return acc;
  }, {});

  return (
    <DialogShell
      id="dlg-manage-groups"
      kicker="Courses"
      title="Manage groups"
      subtitle={loading ? "Groups by course" : `Groups by course · ${groups.length} total`}
      onClose={onClose}
      footer={
        <PillButton variant="quiet" onClick={onClose}>
          Close
        </PillButton>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center gap-2.5 py-[48px] text-sm text-ed-muted" role="status">
          <Spinner />
          Loading groups…
        </div>
      ) : groups.length === 0 ? (
        <p className="m-0 py-[32px] text-center text-sm italic text-ed-muted">
          No groups available. Create courses with groups first.
        </p>
      ) : (
        <div className="max-h-[55vh] overflow-y-auto ed-scroll border-t border-ed-line">
          {Object.values(byCourse).map((course) => (
            <section
              key={course.courseCode}
              aria-labelledby={`grp-${course.courseCode}`}
              className="py-[14px] border-b border-ed-line"
            >
              <div className="flex items-baseline gap-[12px] mb-2.5">
                <span className="text-xs font-bold tracking-[0.04em] text-ed-ink">{course.courseCode}</span>
                <h3
                  id={`grp-${course.courseCode}`}
                  className="m-0 flex-1 min-w-0 truncate font-display text-base font-medium text-ed-ink"
                >
                  {course.courseName}
                </h3>
                <span className="text-xs text-ed-muted flex-none">
                  {course.groups.length} {course.groups.length === 1 ? "group" : "groups"}
                </span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-wrap gap-2">
                {course.groups.map((g) => (
                  <li
                    key={g._id}
                    className="h-[38px] pl-[16px] pr-1 rounded-full border border-ed-line inline-flex items-center gap-2 text-[13px] font-semibold text-ed-ink"
                  >
                    {g.groupName}
                    <button
                      type="button"
                      onClick={() => handleDelete(g)}
                      title="Delete group"
                      aria-label={`Delete group ${g.groupName}`}
                      className="w-[30px] h-[30px] rounded-full border-0 bg-transparent text-ed-muted flex items-center justify-center cursor-pointer transition-colors hover:bg-ed-danger-soft hover:text-ed-danger"
                    >
                      <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </DialogShell>
  );
};
