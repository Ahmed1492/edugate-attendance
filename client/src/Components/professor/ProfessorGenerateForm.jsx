import React, { useContext, useState } from "react";
import { LocationTimeContext } from "./GetLocationAndTime";
import Swal from "sweetalert2";
import { PillButton } from "../admin/editorial/AdminLayout";

const WEEKS = 14;
const FIELD =
  "block w-full mt-1 h-[38px] border-0 border-b border-ed-ink rounded-none bg-transparent text-[15px] text-ed-ink outline-none focus:border-ed-accent cursor-pointer";

/**
 * "Start a session" form: pick one of the professor's courses and a week, then
 * build the attendance QR payload (unchanged format — the mobile app scans it).
 */
export const ProfessorGenerateForm = ({ courses = [], hasSession = false, onGenerated }) => {
  const [courseIdx, setCourseIdx] = useState("0");
  const [generatedWeekNum, setGeneratedWeekNum] = useState("");

  const { location, currentTime, currentLocation, setCurrentLocation } =
    useContext(LocationTimeContext);
  const latitude = location.coordinates.lat;
  const longitude = location.coordinates.lng;

  const idx = Math.min(Number(courseIdx) || 0, Math.max(courses.length - 1, 0));
  const generatedCourse = courses[idx] || {};

  const handleGenerate = () => {
    if (!generatedWeekNum) {
      Swal.fire({
        title: "Select a week",
        text: "Please choose a week number",
        icon: "warning",
      });
      return;
    }
    const generatedCourseName = generatedCourse.coursename;
    const generatedId2 = generatedCourse.courseCode;
    const groupName = generatedCourse.group;
    const groupId = generatedCourse.groupId;
    // Same fields, order and base64 encoding as before — do not change.
    const sendData = `${generatedCourseName} - ${generatedId2} - ${groupName} - ${groupId || "N/A"} - ${Number(generatedWeekNum)} - ${longitude} - ${latitude} - ${currentTime}`;
    onGenerated?.({
      course: generatedCourse,
      week: Number(generatedWeekNum),
      issued: currentTime,
      lat: latitude,
      lng: longitude,
      data: btoa(sendData),
    });
    setCurrentLocation(!currentLocation);
  };

  return (
    <section aria-label="Start a session" className="bg-ed-paper border border-ed-line rounded-[6px] px-[22px] py-[18px]">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted mb-[12px]">
        {hasSession ? "Start another session" : "Start a session"}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_170px_auto] gap-[14px] items-end">
        <label className="text-xs text-ed-muted">
          Course
          <select value={String(idx)} onChange={(e) => setCourseIdx(e.target.value)} className={FIELD}>
            {courses.map((c, i) => (
              <option key={`${c.code}_${c.group}_${i}`} value={i}>
                {c.code} · {c.coursename} · {c.group}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-ed-muted">
          Attendance Week
          <select value={generatedWeekNum} onChange={(e) => setGeneratedWeekNum(e.target.value)} className={FIELD}>
            <option value="">Select week…</option>
            {Array.from({ length: WEEKS }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Week {i + 1}
              </option>
            ))}
          </select>
        </label>
        <PillButton variant="accent" onClick={handleGenerate} disabled={!courses.length}>
          <i className="fa-solid fa-qrcode" aria-hidden="true" />
          Generate QR Code
        </PillButton>
      </div>
      <p className="mt-2.5 text-xs text-ed-muted">
        Your location and the current time are embedded in the code.
        {hasSession && " Generating a new code replaces the one on screen."}
      </p>
    </section>
  );
};
