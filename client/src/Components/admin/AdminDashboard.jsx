import { useState } from "react";
import { AdminHeader } from "./AdminHeader";
import { ProfessorCourses } from "../professor/ProfessorCourses";
import { CourseManager } from "../admin/CourseManager";
import { UserAccountButton } from "./UserAccountModal";
import { GroupsModal } from "./GroupsModal";
import authService from "../../services/authService";
import InstructionNote from "../shared/InstructionNote";

export const AdminDashboard = () => {
  const currentUser = authService.getCurrentUser();
  const [showGroups, setShowGroups] = useState(false);

  return (
    <div className="xl:h-screena t-page flex flex-col p-5a gap-4 overflow-hidden px-8 md:px-16 lg:px-16 2xl:px-64 pb-4 ">
      {showGroups && <GroupsModal onClose={() => setShowGroups(false)} />}

      {/* Header */}
      <div className="flex-shrink-0">
        <AdminHeader decodedToken={currentUser} />
      </div>

      {/* Instructions */}
      <div className="flex-shrink-0">
        <InstructionNote
          title="Admin Dashboard Guide"
          instructions={[
            "View and manage all courses in the main panel",
            "Add or remove courses using the Course Manager",
            "Create and manage user accounts in User Accounts section",
            "Organize students into groups for better management"
          ]}
          icon="fas fa-tachometer-alt"
        />
      </div>

      {/* Main content */}
      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-9a xl:max-h-[30rem]">
        {/* Section 1 - more than half */}
        <div className="md:flex-[3] min-w-0 t-card  rounded-lg t-card overflow-hidden flex flex-col min-h-[18rem]">
          <ProfessorCourses onManageGroups={() => setShowGroups(true)} />
        </div>

        {/* Right column - less than half, split 2/3 + 1/3 horizontally */}
        <div className="md:flex-[2] min-w-0 flex flex-col xl:flex-row  gap-4 min-h-0">
          {/* Section 2 - 2/3 width */}
          <div className="flex-[2] min-w-0  t-card rounded-lg t-card overflow-hidden flex flex-col min-h-[18rem] ">
            <CourseManager />
          </div>

          {/* Section 3 - 1/3 width */}
          <div className="flex-[1] min-w-0  rounded-lg t-card overflow-hidden flex flex-col ">
            <UserAccountButton />
          </div>
        </div>
      </div>
    </div>
  );
};
