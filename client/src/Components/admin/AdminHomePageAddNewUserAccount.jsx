import React, { useState } from "react";
import { AdminAddNewUserAccount } from "../AdminAddNewUserAccount/AdminAddNewUserAccount";

export const AdminHomePageAddNewUserAccount = ({ baseUrl }) => {
  const [isAddNewUserAccountMode, setIsAddNewUserAccountMode] = useState(false);

  const handleCreateNewUserAccount = () => {
    setIsAddNewUserAccountMode(true);
  };

  return (
    <div>
      {isAddNewUserAccountMode === true && (
        <AdminAddNewUserAccount
          setIsAddNewUserAccountMode={setIsAddNewUserAccountMode}
          baseUrl={baseUrl}
        />
      )}
      <button 
        onClick={handleCreateNewUserAccount} 
        className="w-full h-[28rem] border border-dashed border-white/10 rounded-[40px] p-8 flex flex-col justify-center items-center bg-glass-dark backdrop-blur-xl shadow-lg transition-all duration-500 hover:border-violet-500/30 hover:bg-white/5 hover:shadow-2xl hover:shadow-violet-500/10 group"
      >
        <div className="flex flex-col justify-center items-center pointer-events-none">
          <div className="w-16 h-16 rounded-3xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 group-hover:bg-violet-500 group-hover:text-white transition-all duration-500">
            <i className="fa-solid fa-user-plus text-2xl"></i>
          </div>
          <h5 className="text-lg font-bold text-[#f8fafc] text-center mb-1">Create Account</h5>
          <p className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em]">Add Identity Record</p>
        </div>
      </button>
    </div>
  );
};
