import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from "react-router-dom";

const COLORS = [
  { from: "#2563eb", to: "#4f46e5", bg: "#eff6ff", text: "#1d4ed8", badge: "#dbeafe", badgeText: "#1e40af" },
  { from: "#7c3aed", to: "#6366f1", bg: "#f5f3ff", text: "#6d28d9", badge: "#ede9fe", badgeText: "#5b21b6" },
  { from: "#059669", to: "#0ea5e9", bg: "#ecfdf5", text: "#047857", badge: "#d1fae5", badgeText: "#065f46" },
  { from: "#d97706", to: "#ef4444", bg: "#fffbeb", text: "#b45309", badge: "#fef3c7", badgeText: "#92400e" },
  { from: "#db2777", to: "#7c3aed", bg: "#fdf2f8", text: "#be185d", badge: "#fce7f3", badgeText: "#9d174d" },
];

export const ProfessorsubjectAttendance = ({ setStudentAttendanceCourse, currentProfessor }) => {
  const courseCount = currentProfessor?.courses?.length || 0;

  const settings = {
    dots: true,
    speed: 400,
    slidesToShow: 3,
    slidesToScroll: 1,
    infinite: false,
    autoplay: false,
    centerMode: false,
    responsive: [
      { breakpoint: 1200, settings: { slidesToShow: 3, centerMode: false } },
      { breakpoint: 768,  settings: { slidesToShow: 2, centerMode: false } },
      { breakpoint: 480,  settings: { slidesToShow: 1, centerMode: false } },
    ],
  };

  if (courseCount === 0) return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{ background: "#eff6ff", border: "1px solid #dbeafe" }}>
        <i className="fa-solid fa-book-open text-2xl text-blue-500" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No subjects assigned yet</p>
        <p className="text-xs mt-1" style={{ color: "#8a99b0" }}>Your courses will appear here once assigned</p>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        .prof-att .slick-dots { bottom: -32px; }
        .prof-att .slick-dots li button:before { color: #dde3ed; font-size: 7px; }
        .prof-att .slick-dots li.slick-active button:before { color: #2563eb; }
        .prof-att .slick-track { display: flex !important; gap: 16px; margin-left: 0 !important; }
        .prof-att .slick-slide { height: inherit !important; }
        .prof-att .slick-slide > div { height: 100%; }
        .prof-att .slick-prev, .prof-att .slick-next { display: none !important; }
      `}</style>
      <div className="prof-att pb-10">
        <Slider key={courseCount} {...settings}>
          {currentProfessor.courses.map((course, i) => {
            const c = COLORS[i % COLORS.length];
            return (
              <div key={i} style={{ height: "100%" }}>
                <Link
                  onClick={() => setStudentAttendanceCourse(course)}
                  to={`/prof/Attendance/${encodeURIComponent(course.coursename)}/${encodeURIComponent(course.group)}`}
                  className="flex flex-col no-underline group h-full mx-2 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                  style={{ background: "#ffffff", border: "1px solid #dde3ed", minHeight: "160px" }}>

                  {/* Top color strip */}
                  <div className="h-1.5 w-full flex-shrink-0"
                    style={{ background: `linear-gradient(90deg,${c.from},${c.to})` }} />

                  <div className="flex flex-col flex-1 p-5 gap-3">
                    {/* Icon + group */}
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `linear-gradient(135deg,${c.from},${c.to})` }}>
                        <i className="fa-solid fa-book text-white text-sm" />
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: c.badge, color: c.badgeText }}>
                        {course.group}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="flex-1">
                      <h4 className="text-sm font-bold leading-tight line-clamp-2" style={{ color: "#0f172a" }}>{course.coursename}</h4>
                      {course.code && <p className="text-[10px] font-mono mt-1" style={{ color: "#8a99b0" }}>{course.code}</p>}
                    </div>

                    {/* CTA */}
                    <div className="flex items-center justify-between pt-2"
                      style={{ borderTop: "1px solid #eef2f7" }}>
                      <span className="text-xs font-medium" style={{ color: "#8a99b0" }}>View Attendance</span>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform"
                        style={{ background: `linear-gradient(135deg,${c.from},${c.to})` }}>
                        <i className="fa-solid fa-arrow-right text-white text-[9px]" />
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </Slider>
      </div>
    </>
  );
};
