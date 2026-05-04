import React, { useContext, useState } from "react";
import { LocationTimeContext } from "./GetLocationAndTime";
import Swal from "sweetalert2";

export const ProfessorGenerateForm = ({
  setIsGeneratingQrCode,
  generatedCourse,
  serGenerate,
  baseUrl,
  setNewData,
}) => {
  const [generatedWeekNum, setGeneratedWeekNum] = useState("");

  const generatedCourseName = generatedCourse.coursename;
  const generatedId2 = generatedCourse.courseCode;
  const groupName = generatedCourse.group;
  const groupId = generatedCourse.groupId;

  const { location, currentTime, currentLocation, setCurrentLocation } =
    useContext(LocationTimeContext);
  const latitude = location.coordinates.lat;
  const longitude = location.coordinates.lng;

  const handleGenerate = () => {
    if (!generatedWeekNum) {
      Swal.fire({
        title: "Select a week",
        text: "Please choose a week number",
        icon: "warning",
      });
      return;
    }
    const sendData = `${generatedCourseName} - ${generatedId2} - ${groupName} - ${groupId || "N/A"} - ${Number(generatedWeekNum)} - ${longitude} - ${latitude} - ${currentTime}`;
    setNewData(btoa(sendData));
    serGenerate(true);
    setIsGeneratingQrCode(false);
    setCurrentLocation(!currentLocation);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-md flex justify-center items-center p-4">
      <div className="w-full t-card max-w-[26rem]  rounded-3xl shadow-2xl overflow-hidden">
        {/* Colored top bar */}
        <div
          className="px-6 pt-6 pb-5 relative"
          style={{
            background:
              "linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(79,70,229,0.06) 100%)",
            borderBottom: "1px solid rgba(37,99,235,0.1)",
          }}
        >
          {/* Close */}
          <button
            onClick={() => setIsGeneratingQrCode(false)}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-xl t-icon-btn t-text-muted transition-all cursor-pointer border-none bg-transparent"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>

          {/* Icon + title */}
          <div className="flex items-center gap-3 pr-8">
            <div
              className="w-10 h-10 rounded-lg t-card flex items-center justify-center flex-shrink-0"
              style={{
                background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
              }}
            >
              <i className="fa-solid fa-qrcode text-white text-sm" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold  truncate">
                {generatedCourseName}
              </h4>
              <p className="text-xs t-text-muted mt-0.5">
                Generate attendance QR code
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          {/* Group */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold t-text-muted uppercase tracking-wide">
              Group
            </label>
            <div className="flex items-center gap-2.5 py-2.5 px-3.5 t-muted rounded-xl">
              <i className="fa-solid fa-users text-xs t-text-muted" />
              <span className="text-sm font-medium ">{groupName || "—"}</span>
            </div>
          </div>

          {/* Week */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold t-text-muted uppercase tracking-wide">
              Attendance Week
            </label>
            <div className="relative">
              <i className="fa-solid fa-calendar-week absolute left-3.5 top-1/2 -translate-y-1/2 text-xs t-text-muted pointer-events-none" />
              <select
                onChange={(e) => setGeneratedWeekNum(e.target.value)}
                className="w-full py-2.5 pl-9 pr-4 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer appearance-none"
              >
                <option value="">Select week…</option>
                {[...Array(14)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Week {i + 1}
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-xs t-text-muted pointer-events-none" />
            </div>
          </div>

          {/* Info strip */}
          <div
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl"
            style={{
              background: "rgba(37,99,235,0.06)",
              border: "1px solid rgba(37,99,235,0.12)",
            }}
          >
            <i className="fa-solid fa-location-dot text-xs text-blue-500 flex-shrink-0" />
            <span className="text-xs t-text-muted">
              Location & time will be embedded in the QR
            </span>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            className="w-full py-3 text-white text-sm font-semibold rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg,#2563eb,#4f46e5)",
              boxShadow: "0 4px 16px rgba(37,99,235,0.35)",
            }}
          >
            <i className="fa-solid fa-qrcode text-sm" />
            Generate QR Code
          </button>
        </div>
      </div>
    </div>
  );
};
