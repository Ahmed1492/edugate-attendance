import React, { useEffect, useState } from "react";
import { groupAPI } from "../../services/api";
import Swal from "sweetalert2";

export const AdminGroupsManagement = ({ onClose }) => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await groupAPI.getAll();
      if (response.success) {
        setGroups(response.data);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load groups",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGroup = async (group) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Delete ${group.groupName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#3b82f6",
      confirmButtonText: "Yes, delete it!",
      background: "#1e293b",
      color: "#f8fafc",
    });

    if (result.isConfirmed) {
      try {
        await groupAPI.delete(group._id);

        await Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "Group has been deleted.",
          showConfirmButton: false,
          timer: 1500,
          background: "#1e293b",
          color: "#f8fafc",
        });

        fetchGroups();
      } catch (error) {
        console.error("Error deleting group:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to delete group",
          background: "#1e293b",
          color: "#f8fafc",
        });
      }
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const groupsByCourse = groups.reduce((acc, group) => {
    const key = group.courseCode || "Unassigned";
    if (!acc[key]) {
      acc[key] = {
        courseName: group.courseName || "Unassigned",
        courseCode: key,
        groups: [],
      };
    }
    acc[key].groups.push(group);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-[4px] flex justify-center items-center">
      <div className="w-[34rem] max-w-[95vw] max-h-[85vh] bg-glass-modal backdrop-blur-[24px] rounded-[28px] p-8 border border-white/10 shadow-2xl overflow-y-auto custom-scrollbar flex flex-col">
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-5">
          <h4 className="text-2xl font-bold text-white tracking-tight">
            Manage Groups
          </h4>
          <div
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-xl text-white/60 hover:text-red-400"></i>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col">
            <h5 className="text-sm font-bold text-blue-400 uppercase tracking-[0.2em] mb-6 px-1 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              Groups by Course ({groups.length})
            </h5>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 opacity-40 gap-3">
                <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                <p className="font-medium">Loading groups...</p>
              </div>
            ) : groups.length === 0 ? (
              <div className="text-center py-20 px-10 bg-white/5 rounded-3xl border border-dashed border-white/10 opacity-40">
                <i className="fa-solid fa-users-slash text-4xl mb-3 block"></i>
                <p className="text-lg">
                  No groups available. Create courses with groups first.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {Object.values(groupsByCourse).map((course) => (
                  <div
                    key={course.courseCode}
                    className="bg-white/5 border border-white/10 rounded-[22px] p-6 group/course transition-colors hover:border-white/20"
                  >
                    <h6 className="text-base font-bold text-white flex items-center gap-3 mb-5 border-b border-white/5 pb-4">
                      <div className="w-8 h-8 flex items-center justify-center bg-blue-500/20 rounded-lg t-card text-blue-400">
                        <i className="fa-solid fa-book text-sm"></i>
                      </div>
                      <div className="flex flex-col">
                        <span className="leading-none">
                          {course.courseName}
                        </span>
                        <span className="text-[10px] text-white/30 uppercase tracking-tighter mt-1">
                          {course.courseCode}
                        </span>
                      </div>
                      <span className="ml-auto text-[11px] font-bold px-3 py-1 bg-white/5 rounded-full text-white/40 border border-white/5">
                        {course.groups.length} Groups
                      </span>
                    </h6>
                    <div className="grid grid-cols-1 gap-3">
                      {course.groups.map((group) => (
                        <div
                          key={group._id}
                          className="flex justify-between items-center p-4 bg-slate-900/40 rounded-xl border border-white/5 hover:border-blue-500/30 transition-all group/item"
                        >
                          <div className="flex items-center gap-3">
                            <i className="fa-solid fa-users text-blue-500/40 group-hover/item:text-blue-400 transition-colors"></i>
                            <span className="text-base font-semibold text-white/90">
                              {group.groupName}
                            </span>
                          </div>
                          <button
                            className="w-9 h-9 flex items-center justify-center text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-lg t-card transition-all"
                            onClick={() => handleDeleteGroup(group)}
                            title="Delete group"
                          >
                            <i className="fa-solid fa-trash text-sm"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
