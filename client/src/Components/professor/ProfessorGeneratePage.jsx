import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ProfessorGenerateQrCode } from "./ProfessorGenerateQrCode";
import { ProfessorGenerateForm } from "./ProfessorGenerateForm";
import QRCode from "qrcode.react";
import InstructionNote from "../shared/InstructionNote";

export const ProfessorGeneratePage = () => {
  const { prof, setProfessor } = useOutletContext();
  const [isGeneratingQrCode, setIsGeneratingQrCode] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState({});
  const [generate, setGenerate] = useState(false);
  const [newData, setNewData] = useState();

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6">

      
     <div className="p-6 rounded-2xl 
  bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 
  shadow-[0_10px_30px_rgba(0,0,0,0.1)] text-white">

  <h1 className="text-2xl font-bold tracking-tight">
    Generate QR Code
  </h1>

  <p className="text-sm text-white/80 mt-1">
    Select a subject to start an attendance session
  </p>

</div>

      {/* Instructions */}
      <InstructionNote
        title="QR Code Generation Guide"
        instructions={[
          "Select a course from the dropdown to generate QR code",
          "Set location and time parameters for attendance session",
          "Share the QR code with students for check-in",
          "Monitor attendance in real-time during active sessions"
        ]}
        icon="fas fa-qrcode"
      />

         {generate && (
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold w-max"
            style={{
              background: "#d1fae5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
            }}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Session Active
          </div>
        )}
  {/* Active QR display */}
      {generate && newData && (
        <>
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "#ffffff",
              border: "1px solid #dde3ed",
              boxShadow: "0 1px 4px rgba(15,23,42,0.07)",
            }}
          >
            <div
              className="px-6 py-4 flex items-center justify-between"
              style={{
                background: "linear-gradient(135deg,#f0fdf4,#ecfdf5)",
                borderBottom: "1px solid #dde3ed",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg,#059669,#0ea5e9)",
                  }}
                >
                  <i className="fa-solid fa-qrcode text-white text-sm" />
                </div>
                <div>
                  <h3
                    className="text-sm font-bold"
                    style={{ color: "#0f172a" }}
                  >
                    {generatedCourse.coursename}
                  </h3>
                  <p className="text-xs" style={{ color: "#8a99b0" }}>
                    Group: {generatedCourse.group} · Session Active
                  </p>
                </div>
              </div>
              <button
                onClick={() => setGenerate(false)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border-none transition-all"
                style={{ background: "#fee2e2", color: "#ef4444" }}
              >
                <i className="fa-solid fa-stop text-xs" /> End Session
              </button>
            </div>
            <div className="flex flex-col items-center gap-4 p-8">
              <div
                className="p-4 rounded-2xl"
                style={{ background: "#eef2f7" }}
              >
                <QRCode value={newData} size={280} level="H" renderAs="svg" />
              </div>
              <p
                className="text-[10px] tracking-widest uppercase text-center"
                style={{ color: "#8a99b0" }}
              >
                Scan with EduGate Mobile to mark attendance
              </p>
            </div>
          </div>
        </>
      )}

        
      {/* Page header */}
      <div className="flex items-center justify-between">
        
       


        
      </div>

      {/* QR cards */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: "#ffffff",
          border: "1px solid #dde3ed",
          boxShadow: "0 1px 4px rgba(15,23,42,0.07)",
        }}
      >
       
        <ProfessorGenerateQrCode
          serGenerate={setGenerate}
          setGeneratedCourse={setGeneratedCourse}
          setIsGeneratingQrCode={setIsGeneratingQrCode}
          setCurrentProfessor={setProfessor}
          currentProfessor={prof}
        />
      </div>

    
      {/* Generate form modal */}
      {isGeneratingQrCode && (
        <ProfessorGenerateForm
          setNewData={setNewData}
          serGenerate={setGenerate}
          generatedCourse={generatedCourse}
          setIsGeneratingQrCode={setIsGeneratingQrCode}
        />
      )}
    </div>
  );
};
