import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export const AdminHomePageProCourseAddMode = ({
  setIsAddNewProfessorMode,
  baseUrl,
  getProfData,
}) => {
  const [allGroups, setAllGroups] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [allProfessors, setAllProfessors] = useState([]);
  const [addedProfessor, setAddProfessor] = useState({
    name: "",
    id: "",
    isActive: true,
    courses: [{ coursename: "", group: "" }],
  });

  const getDoctorData = (e) => {
    const selectedOption = e.target.selectedOptions[0];
    if (!selectedOption) return;

    const id = parseInt(selectedOption.getAttribute("data-id"));
    let newObj = { ...addedProfessor };
    newObj.id = id;
    newObj.name = e.target.value;
    setAddProfessor(newObj);
  };

  const getCourseName = (e) => {
    let newObj = { ...addedProfessor };
    newObj.courses[0].coursename = e.target.value;
    setAddProfessor(newObj);
  };

  const getCourseGroup = (e) => {
    let newObj = { ...addedProfessor };
    newObj.courses[0].group = e.target.value;
    setAddProfessor(newObj);
  };

  const addNewProfessorToCourseInSystem = async () => {
    if (
      addedProfessor.name !== "" &&
      addedProfessor.courses[0].coursename !== "" &&
      addedProfessor.courses[0].group !== ""
    ) {
      setIsAddNewProfessorMode(false);
      let data = JSON.parse(localStorage.getItem("edugateSystem")) || {
        prof: [],
      };

      data.prof.push(addedProfessor);
      localStorage.setItem("edugateSystem", JSON.stringify(data));

      if (getProfData) getProfData();

      await Swal.fire({
        icon: "success",
        title: "Assignment Successful",
        text: `Dr. ${addedProfessor.name} assigned to ${addedProfessor.courses[0].coursename}`,
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });
    } else {
      Swal.fire({
        title: "Incomplete Data",
        text: "Please select a doctor, course, and group.",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
    }
  };

  const isProfessorAlreadyExist = (currentProfessor) => {
    const data = JSON.parse(localStorage.getItem("edugateSystem")) || {
      prof: [],
    };
    return !data.prof.some((prof) => prof.name === currentProfessor.name);
  };

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("edugateSystem")) || {};
    setAllProfessors(data.admin_prof_accounts || []);
    setAllCourses(data.courses || []);
    setAllGroups(data.groups || []);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex justify-center items-center p-4 animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-glass-modal backdrop-blur-2xl border border-white/10 text-[#f8fafc] rounded-[32px] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
        <div className="flex justify-between items-center mb-8">
          <div className="flex flex-col">
            <h4 className="text-2xl font-black tracking-tight">
              Assign Faculty
            </h4>
            <p className="text-white/40 text-xs font-bold uppercase tracking-widest mt-1">
              Course Assignment Terminal
            </p>
          </div>
          <button
            onClick={() => setIsAddNewProfessorMode(false)}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-red-500/10 hover:text-red-400 flex items-center justify-center transition-all border border-white/5"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label
              className="text-xs font-bold text-blue-400 uppercase tracking-widest ml-1"
              htmlFor="doctor"
            >
              Select Professor
            </label>
            <select
              onChange={getDoctorData}
              id="doctor"
              className="w-full py-4 px-5 bg-slate-950/50 border border-white/10 rounded-lg t-card text-white outline-none focus:border-blue-500/50 transition-all cursor-pointer appearance-none shadow-inner"
            >
              <option value="">Choose Faculty Member</option>
              {allProfessors
                .filter(
                  (prof) =>
                    prof.role === "Doctor" && isProfessorAlreadyExist(prof),
                )
                .map((prof, index) => (
                  <option
                    key={index}
                    value={prof.name}
                    data-id={prof.id}
                    className="bg-slate-900"
                  >
                    {prof.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="text-xs font-bold text-blue-400 uppercase tracking-widest ml-1"
              htmlFor="course"
            >
              Academic Subject
            </label>
            <select
              onChange={getCourseName}
              id="course"
              className="w-full py-4 px-5 bg-slate-950/50 border border-white/10 rounded-lg t-card text-white outline-none focus:border-blue-500/50 transition-all cursor-pointer appearance-none shadow-inner"
            >
              <option value="">Choose Course</option>
              {allCourses.map((course, index) => (
                <option key={index} value={course.id} className="bg-slate-900">
                  {course.courseName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              className="text-xs font-bold text-blue-400 uppercase tracking-widest ml-1"
              htmlFor="group"
            >
              Designated Group
            </label>
            <select
              onChange={getCourseGroup}
              id="group"
              className="w-full py-4 px-5 bg-slate-950/50 border border-white/10 rounded-lg t-card text-white outline-none focus:border-blue-500/50 transition-all cursor-pointer appearance-none shadow-inner"
            >
              <option value="">Choose Group</option>
              {allGroups.map((group, index) => (
                <option
                  key={index}
                  value={group.groupName}
                  className="bg-slate-900"
                >
                  {group.groupName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-10">
          <button
            onClick={addNewProfessorToCourseInSystem}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg t-card font-bold shadow-xl shadow-blue-900/20 hover:from-blue-500 hover:to-indigo-500 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            <i className="fa-solid fa-plus-circle text-sm opacity-50"></i>
            Finalize Assignment
          </button>
        </div>
      </div>
    </div>
  );
};
