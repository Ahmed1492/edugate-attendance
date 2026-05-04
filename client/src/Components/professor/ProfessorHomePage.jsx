import React, { useEffect, useState } from "react";
import { ProfessorsubjectAttendance } from "./ProfessorsubjectAttendance";
import { ProfessorGenerateQrCode } from "./ProfessorGenerateQrCode";
import { ProfessorGenerateForm } from "./ProfessorGenerateForm";
import QRCode from "qrcode.react";
import EduGateLogo from "../../images/EduGateLogo.png";
import CoverImage from "../../images/LoginBackGround.png";
import { useNavigate } from "react-router-dom";
import authService from "../../services/authService";
import { professorAPI, courseAPI } from "../../services/api";
import Swal from "sweetalert2";

export const ProfessorHomePage = ({ baseUrl, setStudentAttendanceCourse }) => {
  const [isGeneratingQrCode, setIsGeneratingQrCode] = useState(false);
  const [generatedCourse, setGeneratedCourse]       = useState({});
  const [generate, setGenerate]                     = useState(false);
  const [newData, setNewData]                       = useState();
  const [currentProfessor, setCurrentProfessor]     = useState(null);
  const [allCourses, setAllCourses]                 = useState([]);
  const [allGroups, setAllGroups]                   = useState([]);
  const [addLoading, setAddLoading]                 = useState(false);
  const [removeLoading, setRemoveLoading]           = useState(null);
  const [selected, setSelected]                     = useState({ coursename: "", code: "", group: "" });

  const navigate = useNavigate();

  const handleLogOut = () => { authService.logout(); navigate("/login"); };

  const getProfData = async () => {
    const me = authService.getCurrentUser();
    if (!me) { navigate("/login"); return; }
    try {
      const res = await professorAPI.getAll();
      if (res.success) {
        const prof = res.data.find(p => p.accountId?._id === me.id || p.accountId === me.id);
        setCurrentProfessor(prof || { name: me.name, courses: [] });
      }
    } catch {
      const me2 = authService.getCurrentUser();
      setCurrentProfessor({ name: me2?.name, courses: [] });
    }
  };

  useEffect(() => { getProfData(); }, []);

  useEffect(() => {
    courseAPI.getAll().then(r => { if (r.success) setAllCourses(r.data); }).catch(() => {});
  }, []);

  const handleCourseSelect = (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    const code = opt.getAttribute("data-code") || "";
    const coursename = e.target.value;
    setSelected({ coursename, code, group: "" });
    const course = allCourses.find(c => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleAddCourse = async () => {
    if (!selected.coursename || !selected.group) {
      Swal.fire({ title: "Select course and group", icon: "warning" }); return;
    }
    try {
      setAddLoading(true);
      await professorAPI.addCourse(currentProfessor._id, selected);
      await getProfData();
      setSelected({ coursename: "", code: "", group: "" });
      setAllGroups([]);
      Swal.fire({ icon: "success", title: "Course added!", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message || "Could not add course" });
    } finally { setAddLoading(false); }
  };

  const handleRemoveCourse = async (courseCode) => {
    const r = await Swal.fire({
      title: "Remove course?", icon: "warning", showCancelButton: true,
      confirmButtonColor: "#ef4444", confirmButtonText: "Remove",
    });
    if (!r.isConfirmed) return;
    try {
      setRemoveLoading(courseCode);
      await professorAPI.removeCourse(currentProfessor._id, courseCode);
      await getProfData();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally { setRemoveLoading(null); }
  };

  const courseCount = currentProfessor?.courses?.length || 0;

  return (
    <div className="min-h-screen" style={{ background: "#eef2f7" }}>

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between"
        style={{ background: "#ffffff", borderBottom: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
            {currentProfessor?.name?.[0]?.toUpperCase() || "P"}
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest leading-none" style={{ color: "#8a99b0" }}>Professor</p>
            <p className="text-sm font-bold leading-tight" style={{ color: "#0f172a" }}>Dr. {currentProfessor?.name || "—"}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <img src={EduGateLogo} alt="EduGate" className="h-7 object-contain hidden sm:block" style={{ opacity: 0.7 }} />
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest"
            style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.2)", color: "#2563eb" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            {courseCount} Course{courseCount !== 1 ? "s" : ""}
          </div>
          <button onClick={handleLogOut}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border-none"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#ef4444"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; e.currentTarget.style.color = "#ef4444"; }}>
            <i className="fa-solid fa-right-from-bracket text-xs" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">

        {/* ── Welcome / Stats banner ── */}
        <section className="rounded-2xl overflow-hidden relative"
          style={{ background: "linear-gradient(135deg,#2563eb 0%,#4f46e5 60%,#7c3aed 100%)", minHeight: "160px" }}>
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <img src={CoverImage} alt="" className="absolute right-0 top-0 h-full w-auto object-cover object-left"
              style={{ opacity: 0.12, mixBlendMode: "luminosity",
                maskImage: "linear-gradient(to left, rgba(0,0,0,0.8) 0%, transparent 60%)",
                WebkitMaskImage: "linear-gradient(to left, rgba(0,0,0,0.8) 0%, transparent 60%)" }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(90deg,rgba(37,99,235,0.95) 40%,rgba(37,99,235,0.4) 100%)" }} />
          </div>
          <div className="relative z-10 px-8 py-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-blue-200 text-sm font-medium mb-1">Good day,</p>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">Dr. {currentProfessor?.name || "—"}</h1>
              <p className="text-blue-200 text-sm mt-2">
                You have <span className="text-white font-bold">{courseCount}</span> course{courseCount !== 1 ? "s" : ""} assigned this semester.
              </p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { icon: "fa-book",   label: "Courses", value: courseCount, color: "rgba(255,255,255,0.15)" },
                { icon: "fa-users",  label: "Groups",  value: currentProfessor?.courses?.length || 0, color: "rgba(255,255,255,0.15)" },
                { icon: "fa-qrcode", label: "QR Ready",value: "✓", color: "rgba(16,185,129,0.3)" },
              ].map(({ icon, label, value, color }) => (
                <div key={label} className="flex flex-col items-center gap-1 px-5 py-4 rounded-2xl min-w-[90px]"
                  style={{ background: color, border: "1px solid rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}>
                  <i className={`fa-solid ${icon} text-white/70 text-sm`} />
                  <span className="text-xl font-extrabold text-white leading-none">{value}</span>
                  <span className="text-[10px] text-blue-200 uppercase tracking-widest font-semibold">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 h-1 w-full" style={{ background: "rgba(255,255,255,0.1)" }}>
            <div className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${Math.min((courseCount / 10) * 100, 100)}%`, background: "rgba(255,255,255,0.5)" }} />
          </div>
        </section>

        {/* ── Your Subjects ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Your Subjects</h2>
              <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>Click a subject to manage attendance</p>
            </div>
            {courseCount > 0 && (
              <div className="px-4 py-2 rounded-xl text-xs font-bold"
                style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.2)", color: "#2563eb" }}>
                {courseCount} assigned
              </div>
            )}
          </div>
          <div className="rounded-2xl p-6" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
            <ProfessorsubjectAttendance
              setStudentAttendanceCourse={setStudentAttendanceCourse}
              setCurrentProfessor={setCurrentProfessor}
              currentProfessor={currentProfessor}
            />
          </div>
        </section>

        {/* ── Manage My Subjects ── */}
        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Manage My Subjects</h2>
            <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>Add or remove courses from your teaching schedule</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Add course */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
              <div className="px-6 py-4 flex items-center gap-3" style={{ background: "linear-gradient(135deg,#eff6ff,#f5f3ff)", borderBottom: "1px solid #dde3ed" }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                  <i className="fa-solid fa-plus text-white text-sm" />
                </div>
                <div>
                  <h3 className="text-sm font-bold" style={{ color: "#0f172a" }}>Add a Course</h3>
                  <p className="text-xs" style={{ color: "#8a99b0" }}>Select from available courses</p>
                </div>
              </div>
              <div className="p-6 flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#8a99b0" }}>Course</label>
                  <select onChange={handleCourseSelect} value={selected.coursename}
                    className="w-full py-2.5 px-4 rounded-xl text-sm outline-none cursor-pointer"
                    style={{ background: "#f7f9fc", border: "1px solid #dde3ed", color: "#0f172a" }}>
                    <option value="">Choose a course...</option>
                    {allCourses.map((c, i) => (
                      <option key={i} value={c.courseName} data-code={c.code}>{c.courseName} ({c.code})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#8a99b0" }}>Group</label>
                  <select onChange={e => setSelected(p => ({ ...p, group: e.target.value }))} value={selected.group}
                    disabled={!selected.code}
                    className="w-full py-2.5 px-4 rounded-xl text-sm outline-none cursor-pointer disabled:opacity-40"
                    style={{ background: "#f7f9fc", border: "1px solid #dde3ed", color: "#0f172a" }}>
                    <option value="">{!selected.code ? "Select a course first" : "Choose a group..."}</option>
                    {allGroups.map((g, i) => <option key={i} value={g}>Group: {g}</option>)}
                  </select>
                </div>
                <button onClick={handleAddCourse} disabled={addLoading || !selected.group}
                  className="w-full py-3 text-white text-sm font-bold rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90"
                  style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)", boxShadow: "0 4px 16px rgba(37,99,235,0.25)" }}>
                  {addLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <i className="fa-solid fa-plus text-xs" />}
                  {addLoading ? "Adding..." : "Add Course"}
                </button>
              </div>
            </div>

            {/* Current courses */}
            <div className="rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
              <div className="px-6 py-4 flex items-center justify-between" style={{ background: "linear-gradient(135deg,#f0fdf4,#ecfdf5)", borderBottom: "1px solid #dde3ed" }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "linear-gradient(135deg,#059669,#0ea5e9)" }}>
                    <i className="fa-solid fa-list-check text-white text-sm" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold" style={{ color: "#0f172a" }}>My Current Courses</h3>
                    <p className="text-xs" style={{ color: "#8a99b0" }}>{courseCount} course{courseCount !== 1 ? "s" : ""} assigned</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "#d1fae5", color: "#065f46" }}>
                  {courseCount} active
                </span>
              </div>
              <div className="p-4 flex flex-col gap-2 max-h-[220px] overflow-y-auto">
                {courseCount === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                      <i className="fa-solid fa-book-open text-xl" style={{ color: "#8a99b0" }} />
                    </div>
                    <p className="text-sm font-medium" style={{ color: "#8a99b0" }}>No courses yet</p>
                  </div>
                ) : (
                  currentProfessor.courses.map((c, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-3 rounded-xl group transition-all"
                      style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                          <i className="fa-solid fa-book text-white text-xs" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-none" style={{ color: "#0f172a" }}>{c.coursename}</p>
                          <p className="text-[10px] mt-0.5 font-mono" style={{ color: "#8a99b0" }}>{c.code} · Group {c.group}</p>
                        </div>
                      </div>
                      <button onClick={() => handleRemoveCourse(c.code)} disabled={removeLoading === c.code}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer border-none opacity-0 group-hover:opacity-100 disabled:opacity-40"
                        style={{ background: "#fee2e2", color: "#ef4444" }}>
                        {removeLoading === c.code
                          ? <div className="w-3 h-3 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                          : <i className="fa-solid fa-trash-can text-xs" />}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </section>

        {/* ── Generate QR ── */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Generate QR Code</h2>
              <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>Select a subject to start an attendance session</p>
            </div>
          </div>
          <div className="rounded-2xl p-6" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
            <ProfessorGenerateQrCode
              serGenerate={setGenerate}
              setGeneratedCourse={setGeneratedCourse}
              setIsGeneratingQrCode={setIsGeneratingQrCode}
              setCurrentProfessor={setCurrentProfessor}
              currentProfessor={currentProfessor}
            />
          </div>
        </section>

      </div>

      {/* ── QR Display Modal ── */}
      {generate && (
        <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4"
          style={{ background: "rgba(15,23,42,0.6)", backdropFilter: "blur(12px)" }}>
          <div className="w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
            style={{ background: "#ffffff", border: "1px solid #dde3ed" }}>
            <div className="px-6 pt-6 pb-4 flex items-center justify-between" style={{ borderBottom: "1px solid #eef2f7" }}>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Session Active</span>
                </div>
                <h3 className="text-base font-bold" style={{ color: "#0f172a" }}>{generatedCourse.coursename}</h3>
                <p className="text-xs mt-0.5" style={{ color: "#8a99b0" }}>Group: {generatedCourse.group}</p>
              </div>
              <button onClick={() => setGenerate(false)}
                className="w-9 h-9 flex items-center justify-center rounded-xl cursor-pointer border-none"
                style={{ background: "#eef2f7", color: "#8a99b0" }}>
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div className="flex flex-col items-center gap-4 p-8">
              <div className="p-3 rounded-2xl" style={{ background: "#eef2f7" }}>
                <QRCode value={newData} size={260} level="H" renderAs="svg" />
              </div>
              <p className="text-[10px] tracking-widest uppercase text-center" style={{ color: "#8a99b0" }}>
                Scan with EduGate Mobile to mark attendance
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Generate Form ── */}
      {isGeneratingQrCode && (
        <ProfessorGenerateForm
          setNewData={setNewData}
          serGenerate={setGenerate}
          generatedCourse={generatedCourse}
          setIsGeneratingQrCode={setIsGeneratingQrCode}
          baseUrl={baseUrl}
        />
      )}
    </div>
  );
};
