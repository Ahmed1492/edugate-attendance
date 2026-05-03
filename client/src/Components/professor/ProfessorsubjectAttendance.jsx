import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";

const COURSE_COLORS = [
  {
    bg: "bg-gradient-to-br from-blue-100 to-blue-200",
    icon: "bg-blue-500",
    text: "text-blue-700",
    badge: "bg-blue-100 text-blue-600",
    hover: "hover:border-blue-300",
  },
  {
    bg: "bg-gradient-to-br from-violet-100 to-purple-200",
    icon: "bg-violet-500",
    text: "text-violet-700",
    badge: "bg-violet-100 text-violet-600",
    hover: "hover:border-violet-300",
  },
  {
    bg: "bg-gradient-to-br from-emerald-100 to-teal-200",
    icon: "bg-emerald-500",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-600",
    hover: "hover:border-emerald-300",
  },
  {
    bg: "bg-gradient-to-br from-amber-100 to-orange-200",
    icon: "bg-amber-500",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-600",
    hover: "hover:border-amber-300",
  },
  {
    bg: "bg-gradient-to-br from-rose-100 to-pink-200",
    icon: "bg-rose-500",
    text: "text-rose-700",
    badge: "bg-rose-100 text-rose-600",
    hover: "hover:border-rose-300",
  },
];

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
      {
        breakpoint: 1400,
        settings: {
          slidesToShow: Math.min(2, courseCount) || 1,
          infinite: courseCount > 2,
        },
      },
      {
        breakpoint: 768,
        settings: { slidesToShow: 1, infinite: courseCount > 1 },
      },
    ],
  };

  return (
    <div className="p-6">
      <style>{`
        .prof-slider .slick-list { margin: 0 !important; padding: 0 !important; overflow: visible; }
        .prof-slider .slick-track { display: flex !important; gap: 12px; }
        .prof-slider .slick-slide { height: inherit !important; }
        .prof-slider .slick-slide > div { height: 100%; }
        .prof-slider .slick-dots { bottom: -28px; }
        .prof-slider .slick-dots li button:before { color: #93c5fd; font-size: 7px; }
        .prof-slider .slick-dots li.slick-active button:before { color: #2563eb; }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold  leading-tight">Your Subjects</h3>
          <p className="t-text-muted text-sm mt-0.5">
            Click a subject to manage attendance
          </p>
        </div>
        {courseCount > 0 && (
          <div
            className="px-3 py-1.5 rounded-xl flex items-center gap-1.5"
            style={{
              background: "rgba(37,99,235,0.08)",
              border: "1px solid rgba(37,99,235,0.15)",
            }}
          >
            <i className="fa-solid fa-book text-xs text-blue-500" />
            <span className="text-xs font-bold text-blue-500">
              {courseCount}
            </span>
          </div>
        )}
      </div>

      {courseCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 rounded-lg t-card bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
            <i className="fa-solid fa-book-open text-2xl text-blue-400" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold ">No subjects assigned yet</p>
            <p className="text-xs t-text-muted mt-1">
              Your courses will appear here once assigned
            </p>
          </div>
        </div>
      ) : (
        <div className="prof-slider pb-8">
          <Slider key={courseCount} {...settings}>
            {currentProfessor.courses.map((course, index) => {
              const color = COURSE_COLORS[index % COURSE_COLORS.length];
              return (
                <div key={index} style={{ height: "100%" }}>
                  <Link
                    onClick={() => setStudentAttendanceCourse(course)}
                    to={`/prof/Attendance/${encodeURIComponent(course.coursename)}/${encodeURIComponent(course.group)}`}
                    className={`flex flex-col rounded-lg t-card no-underline group transition-all duration-200 hover:shadow-lg hover:-translate-y-1 overflow-hidden t-border ${color.hover} h-full`}
                  >
                    {/* Colored top band */}
                    <div className={`${color.bg} px-5 pt-5 pb-4 flex-1`}>
                      <div className="flex items-start justify-between mb-3">
                        <div
                          className={`w-9 h-9 rounded-xl ${color.icon} flex items-center justify-center flex-shrink-0`}
                        >
                          <i className="fa-solid fa-book text-white text-xs" />
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${color.badge}`}
                        >
                          {course.group}
                        </span>
                      </div>
                      <h4
                        className={`text-sm font-bold leading-tight line-clamp-2 ${color.text}`}
                      >
                        {course.coursename}
                      </h4>
                      {course.code && (
                        <p
                          className={`text-[10px] font-mono mt-1 opacity-60 font-semibold ${color.text}`}
                        >
                          {course.code}
                        </p>
                      )}
                    </div>

                    {/* Bottom strip */}
                    <div className=" px-5 py-3 flex items-center justify-between flex-shrink-0">
                      <span className="text-xs font-semibold t-text-muted">
                        View Attendance
                      </span>
                      <div
                        className={`w-6 h-6 rounded-lg t-card ${color.icon} flex items-center justify-center group-hover:scale-110 transition-transform`}
                      >
                        <i className="fa-solid fa-arrow-right text-white text-[9px]" />
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </Slider>
        </div>
      )}
    </div>
  );
};
