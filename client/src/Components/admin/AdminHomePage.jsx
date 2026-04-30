import { AdminHomePageHeader } from "./AdminHomePageHeader";
import { AdminHomePageProCourse } from "./AdminHomePageProCourse";
import { AdminHomePageAddSubjects } from "./AdminHomePageAddSubjects";
import { AdminHomePageAddNewUserAccount } from "./AdminHomePageAddNewUserAccount";
import { AdminGroupsManagement } from "../AdminGroupsManagement/AdminGroupsManagement";
import authService from "../../services/authService";
import { useState } from "react";

export const AdminHomePage = ({ baseUrl }) => {
  const currentUser = authService.getCurrentUser();
  const [showGroupsManagement, setShowGroupsManagement] = useState(false);

  return (
    <div className="relative overflow-x-hidden p-6 bg-[radial-gradient(circle_at_top_right,_#1e293b_0%,_#0f172a_50%,_#020617_100%)] min-h-screen text-[#f8fafc]">
      {/* Dynamic Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[120px] -top-96 -left-96 animate-float-blob"></div>
        <div className="absolute w-[800px] h-[800px] bg-violet-600/5 rounded-full blur-[120px] -bottom-96 -right-96 animate-float-blob delay-700"></div>
      </div>

      {showGroupsManagement && (
        <AdminGroupsManagement onClose={() => setShowGroupsManagement(false)} />
      )}

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <AdminHomePageHeader baseUrl={baseUrl} decodedToken={currentUser} />

        <div className="flex flex-col gap-8">
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <button
              className="group flex items-center gap-3 px-8 py-4 rounded-[20px] text-sm font-bold border border-white/10 bg-white/5 backdrop-blur-xl transition-all hover:bg-white/10 hover:-translate-y-1 hover:shadow-2xl hover:border-violet-500/30 active:scale-95"
              onClick={() => setShowGroupsManagement(true)}
            >
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 group-hover:bg-violet-500 group-hover:text-white transition-all">
                <i className="fa-solid fa-users-gear"></i>
              </div>
              System Group Logistics
            </button>

            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">
                Network Status: Operational
              </span>
            </div>
          </div>

          {/* Main Intelligence Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Faculty Workload Segment */}
            <div className="xl:col-span-7 col-span-12 group">
              <div className="bg-slate-900/40 backdrop-blur-2xl rounded-[40px] border border-white/5 shadow-2xl overflow-hidden h-[32rem] transition-all duration-500 hover:border-blue-500/20">
                <AdminHomePageProCourse baseUrl={baseUrl} />
              </div>
            </div>

            {/* Curriculum & Identity Segment */}
            <div className="xl:col-span-5 col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8 col-span-12 group">
                <div className="bg-slate-900/40 backdrop-blur-2xl rounded-[40px] border border-white/5 shadow-2xl overflow-hidden transition-all duration-500 hover:border-violet-500/20">
                  <AdminHomePageAddSubjects baseUrl={baseUrl} />
                </div>
              </div>
              <div className="md:col-span-4 col-span-12 group">
                <div className="h-full">
                  <AdminHomePageAddNewUserAccount baseUrl={baseUrl} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
