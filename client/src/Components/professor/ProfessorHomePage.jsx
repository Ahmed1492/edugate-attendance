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

  const handleLogOut = () => { authService.logout(); navigate("/login"); };

  const getProfData = async () => {
    const loggedInUser = authService.getCurrentUser();
    if (!loggedInUser) { navigate("/login"); return; }
    try {
      const response = await professorAPI.getAll();
      if (response.success) {
        const prof = response.data.find((p) => p.accountId?._id === loggedInUser.id || p.accountId === loggedInUser.id);
        setCurrentProfessor(prof || { name: loggedInUser.name, courses: [] });
      }
    } catch (error) {
      console.error("Error fetching professor data:", error);
      const loggedInUser = authService.getCurrentUser();
      setCurrentProfessor({ name: loggedInUser?.name, courses: [] });
    }
  };

  useEffect(() => { getProfData(); }, []);

  return (
    <div className="min-h-screen t-page overflow-x-hidden">
      <div className="max-w-[1400px] mx-auto px-6 py-6">

        {/* Header */}
        <header className="t-card rounded-2xl mb-6">
          <div className="flex items-center justify-between py-5 px-8">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-500">
                <i className="fa-solid fa-chalkboard-user text-lg"></i>
              </div>
              <div>
                <p className="text-xs font-semibold t-text-muted uppercase tracking-widest leading-none mb-0.5">Professor</p>
                <p className="text-xl font-bold t-text-primary">Dr. {currentProfessor?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src={EduGateLogo} alt="EduGate" className="h-8 object-contain opacity-80" />
              <button onClick={toggle}
                className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all cursor-pointer"
                title={dark ? "Switch to light mode" : "Switch to dark mode"}>
                <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"} text-sm`} />
              </button>
              <button onClick={handleLogOut}
                className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-100 transition-all cursor-pointer">
                <i className="fa-solid fa-right-from-bracket text-sm"></i>
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* QR Code Modal */}
        {generate && (
          <div className="fixed inset-0 z-[1000000] bg-black/50 backdrop-blur-sm flex flex-col justify-center items-center p-6">
            <button onClick={() => serGenerate(false)}
              className="absolute top-8 right-8 w-11 h-11 t-card rounded-xl flex items-center justify-center t-text-muted hover:t-text-primary hover:t-muted transition-all t-border shadow-sm cursor-pointer">
              <i className="fa-solid fa-xmark text-xl"></i>
            </button>
            <div className="t-card p-12 rounded-2xl shadow-2xl flex flex-col items-center gap-6">
              <QRCode value={newData} size={360} level="H" renderAs="svg" />
              <div className="flex flex-col items-center gap-1 text-center">
                <span className="t-text-primary text-2xl font-bold">{generatedCourse.coursename}</span>
                <span className="t-text-muted font-medium text-sm uppercase tracking-widest">Attendance QR Active</span>
              </div>
            </div>
            <p className="mt-8 t-text-muted text-xs tracking-widest uppercase">Scan with EduGate Mobile to mark attendance</p>
          </div>
        )}

        {isGeneratingQrCode && (
          <ProfessorGenerateForm
            setNewData={setNewData}
            serGenerate={serGenerate}
            generatedCourse={generatedCourse}
            setIsGeneratingQrCode={setIsGeneratingQrCode}
            baseUrl={baseUrl}
          />
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          <div className="lg:col-span-8">
            <div className="t-card rounded-2xl overflow-hidden">
              <ProfessorsubjectAttendance
                setStudentAttendanceCourse={setStudentAttendanceCourse}
                setCurrentProfessor={setCurrentProfessor}
                currentProfessor={currentProfessor}
              />
            </div>
          </div>
          <div className="lg:col-span-4 hidden lg:block">
            <div className="h-full t-card rounded-2xl flex flex-col items-center justify-center p-10">
              <img src={Image} alt="Academic Illustration" className="w-full h-auto object-contain hover:scale-105 transition-transform duration-500 opacity-90" />
              <div className="mt-6 text-center">
                <h5 className="text-base font-bold t-text-primary mb-1">Academic Portal</h5>
                <p className="t-text-muted text-sm leading-relaxed px-4">Manage lecture attendance and generate session QR codes for your courses.</p>
              </div>
            </div>
          </div>
        </div>

        {/* QR Generator */}
        <div className="t-card rounded-2xl p-2">
          <ProfessorGenerateQrCode
            serGenerate={serGenerate}
            setGeneratedCourse={setGeneratedCourse}
            setIsGeneratingQrCode={setIsGeneratingQrCode}
            setCurrentProfessor={setCurrentProfessor}
            currentProfessor={currentProfessor}
          />
        </div>
      </div>
    </div>
  );
};
