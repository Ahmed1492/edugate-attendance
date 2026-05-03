import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export const AttendanceList = ({ baseUrl }) => {
  let id = 13;
  const urlOfSubjects = `${baseUrl}Attendance/DoctorCourse?doctorId=${id}`;
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const getData = async () => {
    try {
      setLoading(true);
      let myRespone = await axios.get(urlOfSubjects, {
        headers: {
          "ngrok-skip-browser-warning": "69420",
        },
      });
      setAllCourses(myRespone.data[0]);
    } catch (error) {
      console.error("Attendance fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
          <p className="text-white/60 font-medium">Cataloging Records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 pt-24 min-h-screen bg-[radial-gradient(circle_at_top_right,_#1e293b_0%,_#0f172a_50%,_#020617_100%)] text-[#f8fafc]">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col gap-2 mb-12">
          <h2 className="text-4xl font-bold text-white tracking-tight">
            Attendance Repositories
          </h2>
          <p className="text-white/40 text-sm font-medium">
            Select a subject to view detailed attendance logs and analytics
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allCourses?.courses?.map((course, index) => (
            <Link
              to={`/prof/Attendance/${course.courseId}/${course.groupId}`}
              key={index}
              className="block bg-glass-dark backdrop-blur-xl p-8 rounded-[40px] border border-white/5 hover:border-violet-500/40 hover:bg-glass-darker hover:-translate-y-2 transition-all duration-300 shadow-2xl group relative overflow-hidden no-underline"
            >
              {/* Background Glow */}
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-500/5 blur-3xl group-hover:bg-violet-500/20 transition-all"></div>

              <div className="relative z-10">
                <div className="w-14 h-14 bg-white/5 rounded-lg t-card flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-violet-500/20 transition-all border border-white/10 group-hover:border-violet-500/30">
                  <i className="fa-solid fa-folder-open text-white/40 group-hover:text-violet-400 text-xl transition-colors"></i>
                </div>

                <h3 className="text-2xl font-bold text-white/90 mb-2 group-hover:text-white transition-colors">
                  {course.courseName}
                </h3>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-xs font-mono font-bold text-white/20 uppercase tracking-widest">
                    {course.courseCode}
                  </span>
                  <div className="h-1 w-1 rounded-full bg-white/10"></div>
                  <span className="text-xs font-medium text-white/40">
                    Active Subject
                  </span>
                </div>

                <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/5">
                  <div className="px-4 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                      {course.groupName}
                    </span>
                  </div>
                  <div className="text-white/20 group-hover:text-violet-400 transition-all group-hover:translate-x-1">
                    <i className="fa-solid fa-chevron-right"></i>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
