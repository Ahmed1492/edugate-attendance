import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export const AdminStudentCourseAddMode = ({
  setAddNewStudentMode,
  baseUrl,
  setStudentWithGroups,
}) => {
  const [addGroups, setAllGroups] = useState([]);
  const [addSubjects, setAllSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedData, setSelectedData] = useState({
    studentId: "",
    courseId: "",
    groupId: "",
  });
  const token = localStorage.getItem("myToken");

  const getAllSubjectsToAdd = async () => {
    try {
      const myResponse = await axios.get(baseUrl + "Course", {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });
      setAllSubjects(myResponse.data);
    } catch (error) {
      console.error("Subject fetch error:", error);
    }
  };

  const getAllGroups = async () => {
    try {
      let myResponse = await axios.get(baseUrl + "group", {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });
      setAllGroups(myResponse.data);
    } catch (error) {
      console.error("Group fetch error:", error);
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setSelectedData((prev) => ({
      ...prev,
      [id === "name" ? "studentId" : id]: value,
    }));
  };

  const addNewStudent = async () => {
    if (
      selectedData.courseId !== "" &&
      selectedData.groupId !== "" &&
      selectedData.studentId !== ""
    ) {
      try {
        setLoading(true);
        await axios.post(baseUrl + "studentCourseGroup", selectedData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        });

        await Swal.fire({
          icon: "success",
          title: "Student Registered",
          text: "Course assignment has been successfully linked",
          showConfirmButton: false,
          timer: 1500,
          background: "#1e293b",
          color: "#f8fafc",
        });

        await setAddNewStudentMode(false);
        await setStudentWithGroups([]);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text:
            error.response?.data?.message ||
            error.message ||
            "Failed to link student with course",
          background: "#1e293b",
          color: "#f8fafc",
        });
      } finally {
        setLoading(false);
      }
    } else {
      Swal.fire({
        title: "Incomplete Form",
        text: "Please provide the Student ID, Subject, and Group",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
    }
  };

  useEffect(() => {
    getAllGroups();
    getAllSubjectsToAdd();
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4">
      <div className="w-[32rem] bg-glass-modal backdrop-blur-[32px] rounded-[32px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Student Enrollment
            </h4>
            <p className="text-white/40 text-xs font-medium">
              Link a student ID to an academic group
            </p>
          </div>
          <div
            onClick={() => setAddNewStudentMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer text-white/60 hover:text-red-400"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="name"
                className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1"
              >
                Student Identifier (ID)
              </label>
              <input
                onChange={handleInputChange}
                type="text"
                id="name"
                placeholder="Ex : 42020161"
                disabled={loading}
                className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="courseId"
                className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1"
              >
                Academic Subject
              </label>
              <div className="relative">
                <select
                  onChange={handleInputChange}
                  id="courseId"
                  disabled={loading}
                  className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer shadow-inner"
                >
                  <option value="">Select a subject...</option>
                  {addSubjects.map((subject, index) => (
                    <option
                      key={index}
                      value={subject?.id}
                      className="bg-slate-900"
                    >
                      {subject.courseName}
                    </option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-white/20">
                  <i className="fa-solid fa-chevron-down text-xs"></i>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="groupId"
                className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1"
              >
                Assigned Group
              </label>
              <div className="relative">
                <select
                  onChange={handleInputChange}
                  id="groupId"
                  disabled={loading}
                  className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer shadow-inner"
                >
                  <option value="">Select a group...</option>
                  {addGroups.map((group, index) => (
                    <option
                      key={index}
                      value={group.id}
                      className="bg-slate-900"
                    >
                      {group.groupName}
                    </option>
                  ))}
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-white/20">
                  <i className="fa-solid fa-chevron-down text-xs"></i>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg t-card p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 flex-shrink-0">
              <i className="fa-solid fa-link"></i>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              This mapping links the physical student ID to the academic
              catalog. The student will immediately appear in the attendance
              rosters for the selected group.
            </p>
          </div>

          <button
            onClick={addNewStudent}
            disabled={loading}
            className="w-full py-4.5 bg-gradient-to-r from-blue-600/80 to-indigo-600/80 hover:from-blue-600 hover:to-indigo-600 text-white rounded-[20px] font-bold transition-all active:scale-[0.98] shadow-xl shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-user-plus text-sm"></i>
            )}
            {loading ? "Registering..." : "Assign Student"}
          </button>
        </div>
      </div>
    </div>
  );
};
