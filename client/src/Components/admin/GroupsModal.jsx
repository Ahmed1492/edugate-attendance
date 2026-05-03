import React, { useEffect, useState } from "react";
import { groupAPI } from "../../services/api";
import Swal from "sweetalert2";

export const GroupsModal = ({ onClose }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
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
  };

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
  }, []);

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
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center">
      <div className="w-[34rem] max-w-[95vw] max-h-[85vh]  rounded-lg t-card shadow-2xl p-6 overflow-y-auto flex flex-col">
        <div className="flex justify-between items-center mb-6 t-divider pb-4">
          <h4 className="text-lg font-bold ">Manage Groups</h4>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all cursor-pointer border-none bg-transparent t-text-muted"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-sm t-text-muted font-medium">
            Groups by course{" "}
            <span className="t-text-muted">({groups.length} total)</span>
          </p>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 t-text-muted">
              <div className="w-8 h-8 border-2 t-border border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-sm">Loading groups...</p>
            </div>
          ) : groups.length === 0 ? (
            <div className="text-center py-16 px-8 t-muted rounded-lg t-card border border-dashed t-border t-text-muted">
              <i className="fa-solid fa-users-slash text-3xl mb-3 block"></i>
              <p className="text-sm">
                No groups available. Create courses with groups first.
              </p>
            </div>
          ) : (
            Object.values(byCourse).map((course) => (
              <div
                key={course.courseCode}
                className=" rounded-lg t-card shadow-sm p-5"
              >
                <div className="flex items-center gap-3 mb-4 pb-3 t-divider">
                  <div className="w-8 h-8 flex items-center justify-center bg-blue-50 rounded-lg t-card text-blue-500">
                    <i className="fa-solid fa-book text-sm"></i>
                  </div>
                  <div className="flex flex-col flex-1">
                    <span className="text-sm font-semibold ">
                      {course.courseName}
                    </span>
                    <span className="text-xs t-text-muted">
                      {course.courseCode}
                    </span>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 t-muted rounded-full t-text-muted">
                    {course.groups.length} groups
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {course.groups.map((g) => (
                    <div
                      key={g._id}
                      className="flex justify-between items-center px-4 py-3 t-muted rounded-xl t-border hover:border-slate-200 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <i className="fa-solid fa-users text-blue-400 text-sm"></i>
                        <span className="text-sm font-medium ">
                          {g.groupName}
                        </span>
                      </div>
                      <button
                        className="w-8 h-8 flex items-center justify-center t-text-muted hover:text-red-500 hover:bg-red-50 rounded-lg t-card transition-all border-none bg-transparent cursor-pointer"
                        onClick={() => handleDelete(g)}
                        title="Delete group"
                      >
                        <i className="fa-solid fa-trash text-sm"></i>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
