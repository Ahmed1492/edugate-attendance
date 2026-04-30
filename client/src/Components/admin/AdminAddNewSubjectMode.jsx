import React, { useState } from "react";
import Swal from "sweetalert2";
import { courseAPI } from "../../services/api";

export const AdminAddNewSubjectMode = ({
  setIsAddNewSubjectMode,
  onCourseAdded,
}) => {
  const [loading, setLoading] = useState(false);
  const [courseData, setCourseData] = useState({ code: "", courseName: "" });
  const [groupInput, setGroupInput] = useState("");
  const [groupsList, setGroupsList] = useState([]);

  const getDataFromUser = (e) => {
    setCourseData({ ...courseData, [e.target.name]: e.target.value });
  };

  const handleGroupKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addGroup();
    }
  };

  const addGroup = () => {
    const trimmed = groupInput.trim();
    if (!trimmed) return;
    if (groupsList.includes(trimmed)) {
      Swal.fire({ title: "Warning", text: "Group already added", icon: "warning" });
      return;
    }
    setGroupsList((prev) => [...prev, trimmed]);
    setGroupInput("");
  };

  const removeGroup = (name) => {
    setGroupsList((prev) => prev.filter((g) => g !== name));
  };

  const createNewSubject = async (e) => {
    e.preventDefault();
    if (!courseData.code || !courseData.courseName) {
      Swal.fire({ title: "Warning", text: "Please fill in Course Name and Code", icon: "warning" });
      return;
    }

    const finalGroups = [...groupsList];
    if (groupInput.trim() && !finalGroups.includes(groupInput.trim())) {
      finalGroups.push(groupInput.trim());
    }

    try {
      setLoading(true);

      await courseAPI.create({
        code: courseData.code.toUpperCase().trim(),
        courseName: courseData.courseName.trim(),
        groups: finalGroups,
      });

      await Swal.fire({
        icon: "success",
        title: "Success!",
        text: finalGroups.length > 0
          ? `Course and ${finalGroups.length} group(s) added`
          : "Course added successfully",
        showConfirmButton: false,
        timer: 1500,
      });

      setIsAddNewSubjectMode(false);
      if (onCourseAdded) onCourseAdded();
    } catch (error) {
      console.error("Error adding course:", error);
      Swal.fire({ icon: "error", title: "Error", text: error.message || "Failed to add course" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-[4px] flex justify-center items-center">
      <div className="w-[30rem] max-w-[90vw] max-h-[90vh] overflow-y-auto bg-glass-modal backdrop-blur-[24px] rounded-[20px] p-[30px] border border-white/10 shadow-2xl custom-scrollbar">
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-[29px] font-bold text-[#f8fafc]">Adding Subject</h4>
            <i 
              className="fa-solid fa-xmark text-2xl cursor-pointer text-[#f8fafc] hover:text-red-400 transition-colors" 
              onClick={() => setIsAddNewSubjectMode(false)}
            ></i>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-bold mt-1 text-[19px] text-[#f8fafc]" htmlFor="courseName">Subject Name</label>
            <input
              className="w-full py-[13px] px-[15px] bg-white/10 border border-white/10 rounded-[15px] text-[#f8fafc] outline-none placeholder:text-white/50 focus:border-violet-500/50 transition-colors"
              onChange={getDataFromUser}
              type="text"
              name="courseName"
              id="courseName"
              placeholder="e.g., Computer Science"
              disabled={loading}
            />

            <label className="font-bold mt-4 text-[19px] text-[#f8fafc]" htmlFor="code">Subject Code</label>
            <input
              className="w-full py-[13px] px-[15px] bg-white/10 border border-white/10 rounded-[15px] text-[#f8fafc] outline-none placeholder:text-white/50 focus:border-violet-500/50 transition-colors"
              onChange={getDataFromUser}
              type="text"
              name="code"
              id="code"
              placeholder="e.g., CSC101"
              disabled={loading}
            />

            <label className="font-bold mt-4 text-[19px] text-[#f8fafc]" htmlFor="groupInput">Groups (press Enter to add)</label>
            <input
              className="w-full py-[13px] px-[15px] bg-white/10 border border-white/10 rounded-[15px] text-[#f8fafc] outline-none placeholder:text-white/50 focus:border-violet-500/50 transition-colors"
              type="text"
              id="groupInput"
              value={groupInput}
              onChange={(e) => setGroupInput(e.target.value)}
              onKeyPress={handleGroupKeyPress}
              placeholder="e.g., A, B, C..."
              disabled={loading}
            />

            {groupsList.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {groupsList.map((g) => (
                  <span key={g} className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-br from-blue-500/40 to-violet-500/40 border border-white/10 rounded-full text-sm font-medium text-[#f8fafc]">
                    {g}
                    <button 
                      type="button" 
                      onClick={() => removeGroup(g)} 
                      disabled={loading}
                      className="bg-transparent border-none text-white text-lg cursor-pointer p-0 leading-none opacity-80 hover:opacity-100"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}

            <button 
              className="w-full py-4 px-3 bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-violet-500/50 rounded-xl text-[#f8fafc] mt-12 transition-all hover:bg-white/10 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              onClick={createNewSubject} 
              disabled={loading}
            >
              {loading ? "Adding..." : "Add New Subject"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
