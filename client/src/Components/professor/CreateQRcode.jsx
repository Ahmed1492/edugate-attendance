import React from "react";

export const CreateQRcode = () => {
  const subjects = [
    {
      name: "Data Structure",
      groups: ["G1", "G2"],
      desc: "Generate secure attendance tokens for Data Structure sessions.",
    },
    {
      name: "Algorithms",
      groups: ["G1", "G3"],
      desc: "Manage session check-ins for Algorithm analysis lectures.",
    },
    {
      name: "Database Systems",
      groups: ["G2", "G4"],
      desc: "Create dynamic QR codes for SQL laboratory sessions.",
    },
    {
      name: "Software Engineering",
      groups: ["G1", "G5"],
      desc: "Track participation for agile development workshops.",
    },
  ];

  return (
    <div className="p-8 pt-24 min-h-screen bg-[radial-gradient(circle_at_top_right,_#1e293b_0%,_#0f172a_50%,_#020617_100%)] text-[#f8fafc]">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col gap-2 mb-12 text-center md:text-left">
          <h2 className="text-4xl font-bold text-white tracking-tight">
            QR Generation Center
          </h2>
          <p className="text-white/40 text-sm font-medium">
            Select a subject to initialize a secure attendance session
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {subjects.map((subject, idx) => (
            <div
              key={idx}
              className="bg-glass-dark backdrop-blur-xl p-8 rounded-[40px] border border-white/5 shadow-2xl hover:border-blue-500/30 transition-all group relative overflow-hidden flex flex-col"
            >
              {/* Decorative background element */}
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-blue-500/5 blur-3xl group-hover:bg-blue-500/10 transition-all"></div>

              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 bg-blue-500/10 rounded-lg t-card flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-500/20 transition-all">
                  <i className="fa-solid fa-qrcode text-blue-400 text-xl group-hover:scale-110 transition-transform"></i>
                </div>
                <div className="flex gap-2">
                  {subject.groups.map((g) => (
                    <span
                      key={g}
                      className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg t-card text-[10px] font-bold text-white/30 uppercase tracking-widest group-hover:text-blue-300 group-hover:border-blue-500/30 transition-all"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              </div>

              <h3 className="text-2xl font-bold text-white/90 mb-3 group-hover:text-white transition-colors">
                {subject.name}
              </h3>
              <p className="text-white/30 text-sm leading-relaxed mb-8 flex-1">
                {subject.desc}
              </p>

              <button className="w-full py-4.5 bg-gradient-to-r from-blue-600/80 to-indigo-600/80 hover:from-blue-600 hover:to-indigo-600 text-white rounded-[20px] font-bold shadow-xl shadow-blue-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
                <i className="fa-solid fa-bolt text-xs"></i>
                Generate Active QR
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
