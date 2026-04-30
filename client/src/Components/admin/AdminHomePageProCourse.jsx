import React, { useEffect, useState } from "react";
import { AdminProfessorCourseDeleteSubject } from "./AdminProfessorCourseDeleteSubject";
import { AdminSelectSubjectToDoctor } from "./AdminSelectSubjectToDoctor";
import { professorAPI } from "../../services/api";
import Swal from "sweetalert2";

export const AdminHomePageProCourse = () => {
  const [allProfessors, setAllProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [targetProfToDeleteCourses, setTargetProfToDeleteCourses] = useState({});
  const [targetProfToAddCourses, setTargetProfToAddCourses] = useState({});
  const [isDeleteSubjectMode, setIsDeleteSubjectMode] = useState(false);
  const [isAddSubjectMode, setIsAddSubjectMode] = useState(false);

  const getProfData = async () => {
    try {
      setLoading(true);
      const response = await professorAPI.getAll();
      if (response.success) {
        setAllProfessors(response.data.filter((p) => p.isActive));
      }
    } catch (error) {
      console.error("Error fetching professors:", error);
      Swal.fire({
        icon: "error",
        title: "Network Error",
        text: "Failed to establish connection with academic server",
        background: "#1e293b",
        color: "#f8fafc"
      });
    } finally {
      setLoading(false);
    }
  };

  const removeEmptyProf = async (professor) => {
    try {
      const result = await Swal.fire({
        title: "Security Clearance",
        text: `Remove ${professor.name} from the active database?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#475569",
        confirmButtonText: "Purge Record",
        background: "#1e293b",
        color: "#f8fafc"
      });

      if (result.isConfirmed) {
        await professorAPI.updateStatus(professor._id, false);
        
        await Swal.fire({
          icon: "success",
          title: "Record Purged",
          text: "Professor has been moved to archived storage.",
          showConfirmButton: false,
          timer: 1500,
          background: "#1e293b",
          color: "#f8fafc"
        });
        
        getProfData();
      }
    } catch (error) {
      console.error("Error removing professor:", error);
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: "System could not purge the selected record",
        background: "#1e293b",
        color: "#f8fafc"
      });
    }
  };

  useEffect(() => {
    getProfData();
  }, []);

  return (
    <div className="flex flex-col h-full">
      {isDeleteSubjectMode && (
        <AdminProfessorCourseDeleteSubject
          targetProfToDeleteCourses={targetProfToDeleteCourses}
          setIsDeleteSubjectMode={setIsDeleteSubjectMode}
          onCourseDeleted={getProfData}
        />
      )}
      {isAddSubjectMode && (
        <AdminSelectSubjectToDoctor
          targetProfToAddCourses={targetProfToAddCourses}
          setIsAddSubjectMode={setIsAddSubjectMode}
          onCourseAdded={getProfData}
        />
      )}
      
      <div className="flex-1 bg-slate-900/40 backdrop-blur-xl rounded-[32px] border border-white/10 shadow-2xl overflow-hidden flex flex-col">
        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <i className="fa-solid fa-chalkboard-user"></i>
            </div>
            <div>
              <h4 className="text-xl font-bold text-white tracking-tight">Faculty Workload</h4>
              <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">Active Professor Subject Mapping</p>
            </div>
          </div>
          <button 
            onClick={getProfData} 
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 text-white/20 hover:text-white hover:bg-white/10 transition-all"
            title="Refresh Data"
          >
            <i className={`fa-solid fa-rotate ${loading ? 'animate-spin' : ''}`}></i>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {loading && allProfessors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 opacity-20">
              <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
              <p className="text-xl font-medium">Synchronizing Workload...</p>
            </div>
          ) : allProfessors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 opacity-20">
              <i className="fa-solid fa-user-slash text-5xl mb-4"></i>
              <p className="text-xl font-medium tracking-widest uppercase">Registry Empty</p>
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-800/80 backdrop-blur-md">
                <tr>
                  <th className="px-8 py-5 text-left text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Professor Profile</th>
                  <th className="px-8 py-5 text-left text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Subject Assignments</th>
                  <th className="px-8 py-5 text-center text-[10px] font-bold text-white/40 uppercase tracking-[0.2em]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {allProfessors.map((professor, index) => (
                  <tr key={professor._id || index} className="group hover:bg-white/5 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/10 flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">
                          {professor.name?.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-lg text-white/90 group-hover:text-blue-400 transition-colors">{professor.name}</span>
                          <span className="text-[10px] text-white/20 font-mono">UID: {professor.userId || "UNSET"}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-wrap gap-2">
                        {professor.courses && professor.courses.length > 0 ? (
                          professor.courses.map((course, idx) => (
                            <div key={idx} className="group/course px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center gap-2 group-hover:bg-blue-500/20 transition-all">
                              <span className="text-xs font-bold text-blue-300">{course.coursename}</span>
                              <div className="h-4 w-px bg-white/10 group-hover/course:bg-blue-500/40"></div>
                              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-tighter">GRP: {course.group}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-white/20 text-xs italic font-medium">No assigned subjects</span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow-lg shadow-blue-900/10"
                          onClick={() => {
                            setTargetProfToAddCourses(professor);
                            setIsAddSubjectMode(true);
                          }}
                          title="Assign Subject"
                        >
                          <i className="fa-solid fa-plus text-xs"></i>
                        </button>
                        {professor.courses && professor.courses.length > 0 ? (
                          <button
                            className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 text-white/40 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all shadow-lg"
                            onClick={() => {
                              setTargetProfToDeleteCourses(professor);
                              setIsDeleteSubjectMode(true);
                            }}
                            title="Remove Subject"
                          >
                            <i className="fa-solid fa-minus text-xs"></i>
                          </button>
                        ) : (
                          <button 
                            className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-900/10"
                            onClick={() => removeEmptyProf(professor)}
                            title="Purge Record"
                          >
                            <i className="fa-solid fa-trash-can text-xs"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
