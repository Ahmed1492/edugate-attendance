import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export const ProfessorGenerateQrCode = ({
  setIsGeneratingQrCode,
  setGeneratedCourse,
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

  const handleGeneration = (course) => {
    setIsGeneratingQrCode(true);
    setGeneratedCourse(course);
  };

  return (
    <div className="p-6">
      {/* Section heading */}
      <div className="mb-6">
        <h3 className="text-xl font-bold  leading-tight">Generate QR Code</h3>
        <p className="t-text-muted text-sm mt-1">
          Select a subject to generate an attendance QR
        </p>
      </div>

      {courseCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 t-text-muted">
          <i className="fa-solid fa-qrcode text-4xl" />
          <p className="text-sm font-medium">No subjects to generate QR for</p>
        </div>
      ) : (
        <Slider key={courseCount} {...settings}>
          {currentProfessor.courses.map((course, index) => (
            <div key={index} className="px-2 py-2">
              <div className=" t-border rounded-lg t-card p-5 hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex flex-col gap-4">
                {/* Course info */}
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 flex-shrink-0">
                    <i className="fa-solid fa-qrcode text-sm" />
                  </div>
                  <span className="text-xs font-semibold t-text-muted t-muted px-2.5 py-1 rounded-full">
                    {course.group}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-bold  leading-tight line-clamp-2 mb-1">
                    {course.coursename}
                  </h4>
                  <p className="text-xs t-text-muted font-mono">
                    {course.courseCode || course.code || "—"}
                  </p>
                </div>

                <button
                  onClick={() => handleGeneration(course)}
                  className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-qrcode text-xs" />
                  Generate QR
                </button>
              </div>
            </div>
          ))}
        </Slider>
      )}
    </div>
  );
};
