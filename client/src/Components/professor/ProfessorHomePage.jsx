import React, { useEffect, useState } from "react";
import { ProfessorsubjectAttendance } from "./ProfessorsubjectAttendance";
import Image from "../../images/Rectangle 100.png";
import { ProfessorGenerateQrCode } from "../professor/ProfessorGenerateQrCode";
import { ProfessorGenerateForm } from "../professor/ProfessorGenerateForm";
import QRCode from "qrcode.react";
import EduGateLogo from "../../images/EduGateLogo.png";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import { professorAPI } from "../../services/api";
import { useTheme } from "../../context/ThemeContext";

export const ProfessorHomePage = ({ baseUrl, setStudentAttendanceCourse }) => {
  const [isGeneratingQrCode, setIsGeneratingQrCode] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState({});
  const [generate, serGenerate] = useState(false);
  const [newData, setNewData] = useState();
  const [currentProfessor, setCurrentProfessor] = useState(null);
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();

  const handleLogOut = () => {
    authService.logout();
    navigate("/login");
  };

  const getProfData = async () => {
    const loggedInUser = authService.getCurrentUser();
    if (!loggedInUser) {
      navigate("/login");
      return;
    }
    try {
      const response = await professorAPI.getAll();
      if (response.success) {
        const prof = response.data.find(
          (p) =>
            p.accountId?._id === loggedInUser.id ||
            p.accountId === loggedInUser.id,
        );
        setCurrentProfessor(prof || { name: loggedInUser.name, courses: [] });
      }
    } catch (error) {
      console.error("Error fetching professor data:", error);
      const loggedInUser = authService.getCurrentUser();
      setCurrentProfessor({ name: loggedInUser?.name, courses: [] });
    }
  };

  useEffect(() => {
    getProfData();
  }, []);

  return (
    <div className="min-h-screen t-page overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-4 md:py-6 flex flex-col gap-4 md:gap-6">
        {/* ── Header ── */}
        <header className=" rounded-lg t-card px-5 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:gap-4 min-w-0">
            {/* Avatar */}
            <div
              className="w-10 h-10 md:w-12 md:h-12 rounded-lg t-card flex-shrink-0 flex items-center justify-center text-white text-base md:text-lg font-bold"
              style={{
                background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                boxShadow: "0 4px 14px rgba(37,99,235,0.35)",
              }}
            >
              {currentProfessor?.name?.charAt(0)?.toUpperCase() || "P"}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] md:text-xs font-semibold t-text-muted uppercase tracking-widest leading-none mb-0.5">
                Professor
              </p>
              <p className="text-base md:text-xl font-bold  truncate">
                Dr. {currentProfessor?.name || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            <img
              src={EduGateLogo}
              alt="EduGate"
              className="h-7 md:h-8 object-contain opacity-70 hidden sm:block"
            />
            <button
              onClick={toggle}
              className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all cursor-pointer"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              <i
                className={`fa-solid ${dark ? "fa-sun" : "fa-moon"} text-sm`}
              />
            </button>
            <button
              onClick={handleLogOut}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-red-50 border border-red-200 text-red-500 rounded-xl text-xs md:text-sm font-semibold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer"
            >
              <i className="fa-solid fa-right-from-bracket text-xs md:text-sm" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
          {/* Attendance table */}
          <div className="lg:col-span-8  rounded-lg t-card overflow-hidden">
            <ProfessorsubjectAttendance
              setStudentAttendanceCourse={setStudentAttendanceCourse}
              setCurrentProfessor={setCurrentProfessor}
              currentProfessor={currentProfessor}
            />
          </div>

          {/* Illustration card */}
          <div className="lg:col-span-4 hidden lg:flex  rounded-lg t-card flex-col items-center justify-center p-8 gap-6 relative overflow-hidden">
            {/* Subtle bg glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 30%, rgba(37,99,235,0.06) 0%, transparent 70%)",
              }}
            />

            <img
              src={Image}
              alt="Academic Illustration"
              className="w-full max-w-[220px] h-auto object-contain hover:scale-105 transition-transform duration-500 relative z-10"
            />

            <div className="text-center relative z-10">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3"
                style={{
                  background: "rgba(37,99,235,0.08)",
                  border: "1px solid rgba(37,99,235,0.15)",
                }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-semibold text-blue-500 uppercase tracking-widest">
                  Portal Active
                </span>
              </div>
              <h5 className="text-base font-bold  mb-1.5">Academic Portal</h5>
              <p className="t-text-muted text-xs leading-relaxed">
                Manage lecture attendance and generate session QR codes for your
                courses.
              </p>
            </div>

            {/* Bottom stat strip */}
            <div className="w-full grid grid-cols-2 gap-2 relative z-10">
              {[
                {
                  label: "Courses",
                  value: currentProfessor?.courses?.length ?? "—",
                  icon: "fa-book",
                  color: "text-blue-500",
                },
                {
                  label: "Sessions",
                  value: "QR",
                  icon: "fa-qrcode",
                  color: "text-violet-500",
                },
              ].map(({ label, value, icon, color }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-1 py-3 px-2 rounded-xl t-muted"
                >
                  <i className={`fa-solid ${icon} text-sm ${color}`} />
                  <span className="text-base font-bold ">{value}</span>
                  <span className="text-[10px] t-text-muted uppercase tracking-wide">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── QR Generator ── */}
        <div className=" rounded-lg t-card p-2">
          <ProfessorGenerateQrCode
            serGenerate={serGenerate}
            setGeneratedCourse={setGeneratedCourse}
            setIsGeneratingQrCode={setIsGeneratingQrCode}
            setCurrentProfessor={setCurrentProfessor}
            currentProfessor={currentProfessor}
          />
        </div>
      </div>

      {/* ── QR Code Modal ── */}
      {generate && (
        <div className="fixed inset-0 z-[1000000] bg-black/60 backdrop-blur-md flex flex-col justify-center items-center p-6">
          <div className=" rounded-3xl shadow-2xl flex flex-col items-center gap-6 p-8 md:p-12 w-full max-w-sm relative">
            {/* Close */}
            <button
              onClick={() => serGenerate(false)}
              className="absolute top-4 right-4 w-9 h-9  rounded-xl flex items-center justify-center t-text-muted hover: transition-all t-border shadow-sm cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-base" />
            </button>

            {/* Header */}
            <div className="text-center">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3"
                style={{
                  background: "rgba(37,99,235,0.08)",
                  border: "1px solid rgba(37,99,235,0.15)",
                }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[10px] font-semibold text-blue-500 uppercase tracking-widest">
                  Attendance Active
                </span>
              </div>
              <h3 className="text-lg font-bold ">
                {generatedCourse.coursename}
              </h3>
            </div>

            {/* QR */}
            <div className="p-4 rounded-lg t-card t-muted">
              <QRCode value={newData} size={280} level="H" renderAs="svg" />
            </div>

            <p className="t-text-muted text-xs tracking-widest uppercase text-center">
              Scan with EduGate Mobile to mark attendance
            </p>
          </div>
        </div>
      )}

      {/* ── Generate Form ── */}
      {isGeneratingQrCode && (
        <ProfessorGenerateForm
          setNewData={setNewData}
          serGenerate={serGenerate}
          generatedCourse={generatedCourse}
          setIsGeneratingQrCode={setIsGeneratingQrCode}
          baseUrl={baseUrl}
        />
      )}
    </div>
  );
};
