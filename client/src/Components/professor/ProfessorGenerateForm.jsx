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
  const generatedId2       = generatedCourse.courseCode;
  const groupName          = generatedCourse.group;
  const groupId            = generatedCourse.groupId;

  const { location, currentTime, currentLocation, setCurrentLocation } = useContext(LocationTimeContext);
  const latitude  = location.coordinates.lat;
  const longitude = location.coordinates.lng;

  const handleGenerate = () => {
    if (!generatedWeekNum) {
      Swal.fire({ title: "Select a week", text: "Please choose a week number", icon: "warning" });
      return;
    }
    const sendData = `${generatedCourseName} - ${generatedId2} - ${groupName} - ${groupId || "N/A"} - ${Number(generatedWeekNum)} - ${longitude} - ${latitude} - ${currentTime}`;
    setNewData(btoa(sendData));
    serGenerate(true);
    setIsGeneratingQrCode(false);
    setCurrentLocation(!currentLocation);
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-[26rem] t-card rounded-2xl shadow-2xl p-6">

        {/* Header */}
        <div className="flex justify-between items-center mb-5 pb-4 t-divider">
          <div>
            <h4 className="text-base font-bold t-text-primary line-clamp-1">{generatedCourseName}</h4>
            <p className="text-xs t-text-muted mt-0.5">Generate attendance QR code</p>
          </div>
          <button
            onClick={() => setIsGeneratingQrCode(false)}
            className="w-8 h-8 flex items-center justify-center rounded-xl t-icon-btn t-text-muted transition-all cursor-pointer border-none bg-transparent"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Group */}
          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">Group</label>
            <input
              type="text"
              value={groupName || ""}
              disabled
              className="w-full py-2.5 px-3.5 t-input rounded-xl t-text-secondary text-sm font-medium cursor-not-allowed"
            />
          </div>

          {/* Week */}
          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">Attendance Week</label>
            <select
              onChange={(e) => setGeneratedWeekNum(e.target.value)}
              className="w-full py-2.5 px-3.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer"
            >
              <option value="">Select week...</option>
              {[...Array(14)].map((_, i) => (
                <option key={i + 1} value={i + 1}>Week {i + 1}</option>
              ))}
            </select>
          </div>

          {/* Generate button */}
          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl mt-2 transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-qrcode text-sm" />
            Generate QR Code
          </button>
        </div>
      </div>
    </div>
  );
};
