import React from "react";
import { useNavigate } from "react-router-dom";
import InstructionNote from "./shared/InstructionNote";

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center relative overflow-hidden text-[#f8fafc] p-8">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col items-center text-center">
        <h1 className="text-[12rem] md:text-[16rem] font-black bg-gradient-to-b from-white/[0.08] to-transparent bg-clip-text text-transparent leading-none select-none">
          404
        </h1>
        
        <div className="-mt-12 md:-mt-20">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Dimensional Drift</h2>
          <p className="text-white/40 text-lg max-w-md mx-auto mb-12">
            The coordinates you've provided do not correspond to any known academic sector. You have drifted into the void.
          </p>
          
          <button 
            onClick={() => navigate('/')}
            className="group flex items-center gap-3 px-10 py-4.5 bg-white/5 border border-white/10 rounded-[24px] font-bold hover:bg-white/10 transition-all hover:-translate-y-1 active:scale-95 shadow-2xl"
          >
            <i className="fa-solid fa-arrow-left text-xs group-hover:-translate-x-1 transition-transform"></i>
            Restore Connection
          </button>
        </div>
      </div>

      {/* Decorative lines */}
      <div className="absolute bottom-12 left-12 flex flex-col gap-2 opacity-10 font-mono text-[10px] tracking-widest uppercase">
        <span>Sector: Unknown</span>
        <span>Status: Disconnected</span>
        {/* Instructions */}
        <InstructionNote
          title="Page Not Found"
          instructions={[
            "The page you're looking for doesn't exist",
            "Check the URL for any typing errors",
            "Use the navigation menu to find your destination",
            "Click 'Restore Connection' to return to the homepage"
          ]}
          icon="fas fa-compass"
        />
      </div>
    </div>
  );
};
