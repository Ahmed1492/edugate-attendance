import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";

export const ProfessorsubjectAttendance = ({
  setStudentAttendanceCourse,
  currentProfessor,
}) => {
  const courseCount = currentProfessor?.courses?.length || 0;

  const settings = {
    dots: true,
    speed: 500,
    slidesToShow: Math.min(3, courseCount) || 1,
    slidesToScroll: 1,
    infinite: courseCount > 3,
    autoplay: false,
    responsive: [
      { breakpoint: 1400, settings: { slidesToShow: Math.min(2, courseCount) || 1, infinite: courseCount > 2 } },
      { breakpoint: 768,  settings: { slidesToShow: 1, infinite: courseCount > 1 } },
    ],
  };

  return (
    <div className="p-6">
      {/* Section heading */}
      <div className="mb-6">
        <h3 className="text-xl font-bold t-text-primary leading-tight">Your Subjects</h3>
        <p className="t-text-muted text-sm mt-1">Click a subject to manage attendance</p>
      </div>

      {courseCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 t-text-muted">
          <i className="fa-solid fa-book-open text-4xl" />
          <p className="text-sm font-medium">No subjects assigned yet</p>
        </div>
      ) : (
        <Slider key={courseCount} {...settings}>
          {currentProfessor.courses.map((course, index) => (
            <div key={index} className="px-2 py-2">
              <Link
                onClick={() => setStudentAttendanceCourse(course)}
                to={`/prof/Attendance/${encodeURIComponent(course.coursename)}/${encodeURIComponent(course.group)}`}
                className="block t-card t-border rounded-2xl p-5 hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-200 no-underline group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 flex-shrink-0">
                    <i className="fa-solid fa-book text-sm" />
                  </div>
                  <span className="text-xs font-semibold t-text-muted t-muted px-2.5 py-1 rounded-full">
                    {course.group}
                  </span>
                </div>
                <h4 className="text-sm font-bold t-text-primary leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
                  {course.coursename}
                </h4>
                <p className="text-xs t-text-muted font-mono">{course.code || "—"}</p>
                <div className="mt-4 flex items-center gap-1.5 text-blue-500 text-xs font-semibold">
                  <span>View Attendance</span>
                  <i className="fa-solid fa-arrow-right text-[10px]" />
                </div>
              </Link>
            </div>
          ))}
        </Slider>
      )}
    </div>
  );
};
