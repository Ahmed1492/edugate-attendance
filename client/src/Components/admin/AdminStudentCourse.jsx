import React, { useEffect, useState } from "react";
import { studentAPI } from "../../services/api";
import {
  AssignStudentCourseModal,
  RemoveStudentCourseModal,
} from "./StudentCourseModal";

export const AdminStudentCourse = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [current, setCurrent] = useState(null);
  const [mode, setMode] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await studentAPI.getAll();
      if (res.success) setStudents(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      !q ||
      s.studentname?.toLowerCase().includes(q) ||
      s.accountId?.email?.toLowerCase().includes(q)
    );
  });

  const openModal = (student, m) => {
    setCurrent(student);
    setMode(m);
  };
  const closeModal = () => {
    setCurrent(null);
    setMode(null);
  };

  if (loading)
    return (
      <div className="min-h-screen t-page flex items-center justify-center">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen t-page flex flex-col">
      {mode === "assign" && current && (
        <AssignStudentCourseModal
          student={current}
          onClose={closeModal}
          onDone={fetchStudents}
        />
      )}
      {mode === "remove" && current && (
        <RemoveStudentCourseModal
          student={current}
          onClose={closeModal}
          onDone={fetchStudents}
        />
      )}

      <div className="t-header px-8 py-5 pt-20 bg-gray-800 text-white">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold text-indigo-500 uppercase tracking-widest mb-1">
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold ">Student Courses</h1>
          </div>
          <div className="px-4 py-2 rounded-xl flex items-center gap-2 bg-violet-500/10 border border-violet-500/20">
            <span className="text-xs font-medium text-violet-300">
              Total Students
            </span>
            <span className="text-sm font-bold text-violet-400">
              {students.length}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-8 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm t-text-muted">{filtered.length} students</p>
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 t-text-muted text-sm pointer-events-none" />
            <input
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search by name or email..."
              className="w-full md:w-80 pl-10 pr-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
            />
          </div>
        </div>

        <div className=" rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 t-text-muted">
              <i className="fa-solid fa-graduation-cap text-4xl" />
              <p className="text-sm font-medium">No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="t-table-head bg-gray-800 text-gray-300">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Enrolled Courses
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((std, i) => (
                    <tr key={std._id || i} className="t-table-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {std.studentname?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold  text-sm block">
                              {std.studentname}
                            </span>
                            <span className="text-xs t-text-muted">
                              {std.accountId?.email || "—"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {std.courses?.length > 0 ? (
                            std.courses.map((c, ci) => (
                              <span
                                key={ci}
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-full text-xs font-medium"
                              >
                                {c.coursename}{" "}
                                <span className="text-blue-400">
                                  · {c.group}
                                </span>
                              </span>
                            ))
                          ) : (
                            <span className="t-text-muted text-sm italic">
                              No courses assigned
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openModal(std, "assign")}
                            className="px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg t-card text-xs font-semibold hover:bg-blue-100 transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <i className="fa-solid fa-plus text-[10px]" />{" "}
                            Assign
                          </button>
                          {std.courses?.length > 0 && (
                            <button
                              onClick={() => openModal(std, "remove")}
                              className="px-3 py-1.5 bg-red-50 text-red-500 border border-red-200 rounded-lg t-card text-xs font-semibold hover:bg-red-100 transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <i className="fa-solid fa-minus text-[10px]" />{" "}
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
