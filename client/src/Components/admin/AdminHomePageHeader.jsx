import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import EduGateLogo from "../../images/EduGateLogo.png";
import authService from "../../services/authService";

const NAV_ITEMS = [
  {
    to: "/admin/profAccount",
    title: "Faculty Access",
    sub: "Control Center",
    icon: "fa-user-shield",
  },
  {
    to: "/admin/profStatus",
    title: "Professor",
    sub: "Operational Status",
    icon: "fa-signal",
  },
  {
    to: "/admin/stdAccount",
    title: "Identity Manager",
    sub: "Student Accounts",
    icon: "fa-id-card",
  },
  {
    to: "/admin/stdList",
    title: "Enrollment",
    sub: "Master List",
    icon: "fa-list-check",
  },
  {
    to: "/admin/stdCourse",
    title: "Curriculum",
    sub: "Subject Mapping",
    icon: "fa-book-atlas",
  },
];

const ITEM_GRADIENTS = [
  "from-blue-600/10 to-violet-600/10 border-blue-500/20",
  "from-indigo-600/10 to-blue-600/10 border-indigo-500/20",
  "from-violet-600/10 to-purple-600/10 border-violet-500/20",
  "from-cyan-600/10 to-blue-600/10 border-cyan-500/20",
  "from-slate-600/10 to-slate-800/10 border-slate-500/20",
];

const GAP = 20; // px
const VISIBLE = 4.2; // cards visible at once

export const AdminHomePageHeader = ({ decodedToken }) => {
  const [step, setStep] = useState(0);
  const [cardW, setCardW] = useState(0);
  const [showArrows, setShowArrows] = useState(false);
  const trackRef = useRef(null);

  const adminName = decodedToken?.name || "Administrator";
  const navigate = useNavigate();

  const measure = () => {
    if (!trackRef.current) return;
    const tw = trackRef.current.offsetWidth;
    const cw = (tw - GAP * (VISIBLE - 1)) / VISIBLE;
    setCardW(cw);
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const totalCards = NAV_ITEMS.length;
  const totalStripW = totalCards * cardW + (totalCards - 1) * GAP;
  const trackW = trackRef.current?.offsetWidth || 0;
  const maxOffset = Math.max(totalStripW - trackW, 0);
  const maxStep = Math.ceil(maxOffset / (cardW + GAP));

  const offset = Math.min(step * (cardW + GAP), maxOffset);

  const goPrev = () => setStep((s) => Math.max(s - 1, 0));
  const goNext = () => setStep((s) => Math.min(s + 1, maxStep));

  const handleLogOut = () => {
    authService.logout();
    navigate("/login");
  };

  return (
    <div
      className="bg-glass-modal backdrop-blur-[40px] rounded-[32px] shadow-2xl mb-8 border border-white/10 overflow-hidden transition-all duration-500"
      onMouseEnter={() => setShowArrows(true)}
      onMouseLeave={() => setShowArrows(false)}
    >
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between py-5 px-10 border-b border-white/5 bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center text-violet-400 border border-violet-500/30">
            <i className="fa-solid fa-shield-halved text-sm"></i>
          </div>
          <div className="flex flex-col">
            <h4 className="text-sm font-bold text-white/40 uppercase tracking-[0.2em] leading-none mb-1">
              System Core
            </h4>
            <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
              {adminName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <img
            src={EduGateLogo}
            alt="EduGate"
            className="h-10 opacity-80 hover:opacity-100 transition-opacity"
          />
          <button
            className="group flex items-center gap-3 px-6 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg t-card text-xs font-bold hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-950/20 active:scale-95"
            onClick={handleLogOut}
          >
            <i className="fa-solid fa-power-off text-[10px] group-hover:rotate-90 transition-transform duration-300"></i>
            Sign Out
          </button>
        </div>
      </div>

      {/* Control Surface Slider */}
      <div className="relative flex items-center p-8 gap-4 overflow-hidden group/slider">
        {/* Navigation Arrows */}
        <button
          className={`absolute left-4 z-20 w-12 h-12 rounded-lg t-card bg-white/5 backdrop-blur-xl border border-white/10 text-white flex items-center justify-center shadow-2xl transition-all duration-300 hover:bg-white/10 hover:border-violet-500/50 active:scale-90 ${showArrows && step > 0 ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none"}`}
          onClick={goPrev}
        >
          <i className="fa-solid fa-chevron-left"></i>
        </button>

        <div className="flex-1 overflow-hidden" ref={trackRef}>
          <ul
            className="flex items-stretch p-0 m-0 list-none transition-transform duration-700 cubic-bezier(0.4, 0, 0.2, 1)"
            style={{
              transform: `translateX(${-offset}px)`,
              gap: `${GAP}px`,
            }}
          >
            {NAV_ITEMS.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                draggable="false"
                className={`flex-shrink-0 relative min-h-[160px] rounded-[28px] p-6 flex flex-col justify-between no-underline transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl border backdrop-blur-xl bg-gradient-to-br group/card ${ITEM_GRADIENTS[i % ITEM_GRADIENTS.length]}`}
                style={{ width: `${cardW}px` }}
              >
                <div className="absolute top-0 left-0 w-full h-full bg-white/[0.02] opacity-0 group-hover/card:opacity-100 transition-opacity rounded-[28px]"></div>

                <div className="relative z-10 flex flex-col gap-1">
                  <h4 className="text-lg font-bold text-white group-hover/card:text-violet-300 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[11px] font-bold text-white/30 uppercase tracking-widest">
                    {item.sub}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between mt-4">
                  <div className="w-12 h-12 bg-slate-900/80 rounded-lg t-card border border-white/10 flex items-center justify-center text-white/20 group-hover/card:text-violet-400 group-hover/card:border-violet-500/30 transition-all shadow-inner">
                    <i className={`fa-solid ${item.icon} text-lg`}></i>
                  </div>
                  <div className="w-10 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-white/20 group-hover/card:bg-violet-500/50 transition-all"></div>
                  </div>
                </div>
              </Link>
            ))}
          </ul>
        </div>

        <button
          className={`absolute right-4 z-20 w-12 h-12 rounded-lg t-card bg-white/5 backdrop-blur-xl border border-white/10 text-white flex items-center justify-center shadow-2xl transition-all duration-300 hover:bg-white/10 hover:border-violet-500/50 active:scale-90 ${showArrows && step < maxStep ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4 pointer-events-none"}`}
          onClick={goNext}
        >
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    </div>
  );
};
