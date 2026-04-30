import { useState } from "react";
import { AdminHeader } from "./AdminHeader";
import { ProfessorCourses } from "../professor/ProfessorCourses";
import { CourseManager } from "../admin/CourseManager";
import { UserAccountButton } from "./UserAccountModal";
import { GroupsModal } from "./GroupsModal";
import authService from "../../services/authService";

export const AdminDashboard = () => {
  const currentUser = authService.getCurrentUser();
  const [showGroups, setShowGroups] = useState(false);

  return (
    <div className="h-screen t-page flex flex-col p-5 gap-4 overflow-hidden">
      {showGroups && <GroupsModal onClose={() => setShowGroups(false)} />}

      {/* Header */}
      <div className="flex-shrink-0">
        <AdminHeader decodedToken={currentUser} />
      </div>

      {/* Main content */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Professor Courses */}
        <div className="flex-[6] min-w-0 t-card rounded-2xl overflow-hidden flex flex-col">
          <ProfessorCourses onManageGroups={() => setShowGroups(true)} />
        </div>

        {/* Right column */}
        <div className="flex-[4] min-w-0 flex flex-col gap-4 min-h-0">
          {/* Subjects */}
          <div className="flex-1 min-h-0 t-card rounded-2xl overflow-hidden flex flex-col">
            <CourseManager />
          </div>

          {/* Create Account */}
          <div className="flex-shrink-0">
            <UserAccountButton />
          </div>
        </div>
      </div>
    </div>
  );
};
