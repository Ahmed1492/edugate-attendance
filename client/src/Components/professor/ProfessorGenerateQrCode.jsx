import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const COLORS = [
  { from: "#2563eb", to: "#4f46e5", badge: "#dbeafe", badgeText: "#1e40af", btn: "#2563eb" },
  { from: "#7c3aed", to: "#6366f1", badge: "#ede9fe", badgeText: "#5b21b6", btn: "#7c3aed" },
  { from: "#059669", to: "#0ea5e9", badge: "#d1fae5", badgeText: "#065f46", btn: "#059669" },
  { from: "#d97706", to: "#ef4444", badge: "#fef3c7", badgeText: "#92400e", btn: "#d97706" },
  { from: "#db2777", to: "#7c3aed", badge: "#fce7f3", badgeText: "#9d174d", btn: "#db2777" },
];

export const ProfessorGenerateQrCode = ({ setIsGeneratingQrCode, setGeneratedCourse, currentProfessor }) => {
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
        <i className="fa-solid fa-qrcode text-2xl text-blue-500" />
      </div>
      <p className="text-sm font-semibold" style={{ color: "#8a99b0" }}>No subjects to generate QR for</p>
    </div>
  );

  return (
    <>
      <style>{`
        .prof-qr .slick-dots { bottom: -32px; }
        .prof-qr .slick-dots li button:before { color: #dde3ed; font-size: 7px; }
        .prof-qr .slick-dots li.slick-active button:before { color: #2563eb; }
        .prof-qr .slick-track { display: flex !important; gap: 16px; margin-left: 0 !important; }
        .prof-qr .slick-slide { height: inherit !important; }
        .prof-qr .slick-slide > div { height: 100%; }
        .prof-qr .slick-prev, .prof-qr .slick-next { display: none !important; }
      `}</style>
      <div className="prof-qr pb-10">
        <Slider key={courseCount} {...settings}>
          {currentProfessor.courses.map((course, i) => {
            const c = COLORS[i % COLORS.length];
            return (
              <div key={i} style={{ height: "100%" }}>
                <div className="flex flex-col mx-2 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg h-full"
                  style={{ background: "#ffffff", border: "1px solid #dde3ed", minHeight: "200px" }}>

                  {/* Top color strip */}
                  <div className="h-1.5 w-full flex-shrink-0"
                    style={{ background: `linear-gradient(90deg,${c.from},${c.to})` }} />

                  <div className="flex flex-col flex-1 p-5 gap-4">
                    {/* Icon + group */}
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `linear-gradient(135deg,${c.from},${c.to})` }}>
                        <i className="fa-solid fa-qrcode text-white text-sm" />
                      </div>
                      <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: c.badge, color: c.badgeText }}>
                        {course.group}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="flex-1">
                      <h4 className="text-sm font-bold leading-tight line-clamp-2" style={{ color: "#0f172a" }}>{course.coursename}</h4>
                      <p className="text-[10px] font-mono mt-1" style={{ color: "#8a99b0" }}>{course.courseCode || course.code || "—"}</p>
                    </div>

                    {/* Button */}
                    <button
                      onClick={() => { setIsGeneratingQrCode(true); setGeneratedCourse(course); }}
                      className="w-full py-2.5 text-white text-xs font-bold rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider hover:opacity-90"
                      style={{ background: `linear-gradient(135deg,${c.from},${c.to})` }}>
                      <i className="fa-solid fa-qrcode text-xs" />
                      Generate QR
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </Slider>
      </div>
    </>
  );
};
