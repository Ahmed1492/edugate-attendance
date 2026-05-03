/**
 * Data Manager Component
 * Provides UI for backup, restore, export, import, and reset operations
 */

import React, { useState } from "react";
import localStorageService from "../../services/localStorageService";

const DataManager = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState("backup");
  const [importData, setImportData] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // 'success' or 'error'

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3000);
  };

  const handleBackup = () => {
    try {
      localStorageService.createBackup();
      showMessage("System backup synchronized successfully!");
    } catch (error) {
      showMessage("Synchronization failed: " + error.message, "error");
    }
  };

  const handleRestore = () => {
    try {
      const restored = localStorageService.restoreFromBackup();
      if (restored) {
        showMessage("Data restored from cloud backup!");
        setTimeout(() => window.location.reload(), 1000);
      } else {
        showMessage("No valid backup found in local storage", "error");
      }
    } catch (error) {
      showMessage("Restoration failed: " + error.message, "error");
    }
  };

  const handleExport = () => {
    try {
      const exportedData = localStorageService.exportData();
      if (exportedData) {
        const blob = new Blob([exportedData], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `edugate-system-dump-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showMessage("Database dump exported successfully!");
      }
    } catch (error) {
      showMessage("Export failed: " + error.message, "error");
    }
  };

  const handleImport = () => {
    try {
      if (!importData.trim()) {
        showMessage("Payload buffer is empty", "error");
        return;
      }

      const success = localStorageService.importData(importData);
      if (success) {
        showMessage("Database synchronized successfully!");
        setImportData("");
        setTimeout(() => window.location.reload(), 1000);
      } else {
        showMessage("Invalid JSON payload detected", "error");
      }
    } catch (error) {
      showMessage("Import failed: " + error.message, "error");
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        "CRITICAL: Reset database to factory defaults? All manual entries will be PURGED.",
      )
    ) {
      try {
        const success = localStorageService.reset();
        if (success) {
          showMessage("System reset to factory defaults.");
          setTimeout(() => window.location.reload(), 1000);
        }
      } catch (error) {
        showMessage("Reset operation failed: " + error.message, "error");
      }
    }
  };

  const handleClear = () => {
    if (
      window.confirm(
        "DANGER: Wipe all local data? This will result in total data loss.",
      )
    ) {
      try {
        const success = localStorageService.clear();
        if (success) {
          showMessage("Local data storage purged.");
          setTimeout(() => window.location.reload(), 1000);
        }
      } catch (error) {
        showMessage("Purge operation failed: " + error.message, "error");
      }
    }
  };

  const handleFileImport = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImportData(e.target.result);
      };
      reader.readAsText(file);
    }
  };

  const storageInfo = localStorageService.getStorageInfo();

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4">
      <div className="w-[42rem] max-h-[90vh] bg-glass-modal backdrop-blur-[32px] rounded-[32px] border border-white/10 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg t-card bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <i className="fa-solid fa-database text-xl"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                System Data Control
              </h2>
              <p className="text-white/40 text-xs font-medium">
                Manage database persistence and synchronization
              </p>
            </div>
          </div>
          <button
            className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/10 transition-all text-white/20 hover:text-red-400 text-3xl"
            onClick={onClose}
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        {/* Message Banner */}
        {message && (
          <div
            className={`p-4 text-center font-bold text-xs uppercase tracking-widest animate-in slide-in-from-top duration-300 ${
              messageType === "error"
                ? "bg-red-500/20 text-red-400"
                : "bg-green-500/20 text-green-400"
            }`}
          >
            {message}
          </div>
        )}

        {/* Tabs Navigation */}
        <div className="flex p-2 bg-black/20 gap-1 border-b border-white/5">
          {[
            { id: "backup", icon: "fa-cloud-arrow-up", label: "Persistence" },
            { id: "import-export", icon: "fa-file-export", label: "IO" },
            { id: "manage", icon: "fa-shield-halved", label: "Security" },
            { id: "info", icon: "fa-circle-info", label: "Telemetry" },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`flex-1 py-4 px-4 rounded-lg t-card text-[10px] font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 ${
                activeTab === tab.id
                  ? "bg-violet-600/20 text-violet-400 border border-violet-500/20 shadow-lg"
                  : "text-white/30 hover:text-white/60 hover:bg-white/5"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <i className={`fa-solid ${tab.icon} text-sm`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-10 overflow-y-auto custom-scrollbar flex-1 bg-slate-950/20">
          {activeTab === "backup" && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white/5 rounded-[24px] p-8 border border-white/10 group hover:border-violet-500/30 transition-all">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">
                      Local Synchronization
                    </h3>
                    <p className="text-white/40 text-sm italic">
                      Create a snapshot of current system state
                    </p>
                  </div>
                  <button
                    className="px-6 py-4 bg-violet-600/80 hover:bg-violet-600 text-white rounded-lg t-card font-bold shadow-xl shadow-violet-900/20 transition-all active:scale-95"
                    onClick={handleBackup}
                  >
                    Sync Snapshot
                  </button>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-500 w-[70%] opacity-50"></div>
                </div>
              </div>

              <div className="bg-white/5 rounded-[24px] p-8 border border-white/10 group hover:border-blue-500/30 transition-all">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">
                      Restore Protocol
                    </h3>
                    <p className="text-white/40 text-sm italic">
                      Roll back to the last verified backup
                    </p>
                  </div>
                  <button
                    className="px-6 py-4 bg-slate-700/80 hover:bg-slate-700 text-white rounded-lg t-card font-bold shadow-xl shadow-slate-900/20 transition-all active:scale-95"
                    onClick={handleRestore}
                  >
                    Deploy Restore
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "import-export" && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white/5 rounded-[24px] p-8 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-6">
                  Database Export
                </h3>
                <button
                  className="w-full py-5 bg-gradient-to-r from-violet-600/80 to-blue-600/80 hover:from-violet-600 hover:to-blue-600 text-white rounded-lg t-card font-bold shadow-2xl shadow-violet-900/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  onClick={handleExport}
                >
                  <i className="fa-solid fa-download"></i>
                  Download JSON Payload
                </button>
              </div>

              <div className="bg-white/5 rounded-[24px] p-8 border border-white/10">
                <h3 className="text-lg font-bold text-white mb-6">
                  Database Import
                </h3>
                <div className="flex flex-col gap-4">
                  <div className="relative group">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileImport}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full py-8 border-2 border-dashed border-white/10 rounded-lg t-card flex flex-col items-center justify-center gap-3 bg-white/5 group-hover:border-violet-500/50 transition-all group-hover:bg-violet-500/5">
                      <i className="fa-solid fa-cloud-arrow-up text-3xl text-white/20 group-hover:text-violet-500 transition-colors"></i>
                      <p className="text-xs font-bold text-white/40 uppercase tracking-widest">
                        Drop payload file or click to browse
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 py-2">
                    <div className="h-px flex-1 bg-white/5"></div>
                    <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                      Manual Buffer
                    </span>
                    <div className="h-px flex-1 bg-white/5"></div>
                  </div>

                  <textarea
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    placeholder="Paste encrypted JSON string here..."
                    rows={5}
                    className="w-full bg-slate-900/50 border border-white/10 rounded-lg t-card p-5 text-white font-mono text-[10px] outline-none focus:border-violet-500/50 transition-all placeholder:text-white/10 resize-none"
                  />

                  <button
                    className="w-full py-4.5 bg-violet-600/80 hover:bg-violet-600 disabled:opacity-30 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-violet-900/20 flex items-center justify-center gap-2 mt-2"
                    onClick={handleImport}
                    disabled={!importData.trim()}
                  >
                    <i className="fa-solid fa-upload"></i>
                    Synchronize Buffer
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "manage" && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-amber-500/5 rounded-[24px] p-8 border border-amber-500/20">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-lg t-card bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0">
                    <i className="fa-solid fa-rotate-left text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-amber-500 mb-1">
                      Factory Reset
                    </h3>
                    <p className="text-white/40 text-sm mb-6 leading-relaxed">
                      Returns all database entities to their initial predefined
                      values. All custom modifications will be discarded.
                    </p>
                    <button
                      className="px-8 py-4 bg-amber-600/80 hover:bg-amber-600 text-white rounded-lg t-card font-bold shadow-xl shadow-amber-900/20 transition-all active:scale-95"
                      onClick={handleReset}
                    >
                      Initialize Protocol
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-red-500/5 rounded-[24px] p-8 border border-red-500/20">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-lg t-card bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 flex-shrink-0">
                    <i className="fa-solid fa-skull-crossbones text-2xl"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-red-500 mb-1">
                      Total Purge
                    </h3>
                    <p className="text-white/40 text-sm mb-6 leading-relaxed">
                      Permanently eradicates all local database entries. The
                      application will require a fresh re-initialization.
                    </p>
                    <button
                      className="px-8 py-4 bg-red-600/80 hover:bg-red-600 text-white rounded-lg t-card font-bold shadow-xl shadow-red-900/20 transition-all active:scale-95"
                      onClick={handleClear}
                    >
                      Execute Purge
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "info" && (
            <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    label: "Cluster Size",
                    value: `${storageInfo.sizeInKB} KB`,
                    icon: "fa-weight-hanging",
                    color: "text-blue-400",
                  },
                  {
                    label: "Schema Version",
                    value: storageInfo.version,
                    icon: "fa-code-branch",
                    color: "text-violet-400",
                  },
                  {
                    label: "Last Checksum",
                    value: new Date(
                      storageInfo.lastModified,
                    ).toLocaleTimeString(),
                    icon: "fa-clock",
                    color: "text-green-400",
                  },
                  {
                    label: "Persistence Status",
                    value: "OPTIMAL",
                    icon: "fa-heart-pulse",
                    color: "text-emerald-400",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="bg-white/5 rounded-lg t-card p-5 border border-white/10 flex items-center gap-4"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${item.color}`}
                    >
                      <i className={`fa-solid ${item.icon}`}></i>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">
                        {item.label}
                      </p>
                      <p className="text-sm font-bold text-white/80">
                        {item.value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 rounded-[24px] p-8 border border-white/10">
                <h4 className="text-sm font-bold text-white/60 mb-6 uppercase tracking-widest">
                  Entity Statistics
                </h4>
                <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                  {[
                    {
                      label: "Access Control Nodes",
                      val:
                        localStorageService.getData()?.admin_prof_accounts
                          ?.length || 0,
                    },
                    {
                      label: "Identity Clusters",
                      val:
                        localStorageService.getData()?.student_accounts
                          ?.length || 0,
                    },
                    {
                      label: "Faculty Entities",
                      val: localStorageService.getData()?.prof?.length || 0,
                    },
                    {
                      label: "Academic Registries",
                      val: localStorageService.getData()?.courses?.length || 0,
                    },
                    {
                      label: "Enrolled Subjects",
                      val: localStorageService.getData()?.student?.length || 0,
                    },
                    {
                      label: "Group Hierarchies",
                      val: localStorageService.getData()?.groups?.length || 0,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex justify-between items-center border-b border-white/5 pb-2"
                    >
                      <span className="text-xs font-medium text-white/30">
                        {stat.label}
                      </span>
                      <span className="text-sm font-mono font-bold text-violet-400">
                        {stat.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataManager;
