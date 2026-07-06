"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";
import { formatEthDateTime, gregorianToEthiopianDateTime } from "@/tools/constants";
import { ChevronDown } from "lucide-react";

export default function BackupSection({
  lang,
  theme,
  setStatus,
  backupSettings,
  updateBackup,
  loadBackups,
  handleSaveBackupSettings,
  handleTestBackup,
  backups,
  selectedFile,
  setSelectedFile,
  openDropdown,
  setOpenDropdown,
  dropdownRef,
  handleRestore,
  loadingRestore,
}: any) {
  return (
    <SectionBlock
      title={lang === "en" ? "Backup Settings" : "ቅጂ"}
      desc={lang === "en" ? "Auto backup system." : "ራስ-ሰር ቅጂ ስርዓት"}
    >
      {/* toggles */}
      <div className="space-y-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={backupSettings.daily}
            onChange={() => updateBackup("daily")}
          />
          {lang === "en" ? "Daily Backup" : "ዕለታዊ ቅጂ"}
        </label>

        {backupSettings.daily && (
          <div className="flex items-center gap-2 ml-6">
            <label>{lang === "en" ? "Time" : "ሰአት"}:</label>
            <input
              type="time"
              value={backupSettings.dailyTime}
              onChange={(e) =>
                setStatus((prev: any) => ({
                  ...prev,
                  setting: {
                    ...prev.setting,
                    backup: {
                      ...prev.setting.backup,
                      dailyTime: e.target.value,
                    },
                  },
                }))
              }
              className="border p-1 rounded"
            />
          </div>
        )}

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={backupSettings.weekly}
            onChange={() => updateBackup("weekly")}
          />
          {lang === "en" ? "Weekly Backup" : "ሳምንታዊ ቅጂ"}
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={backupSettings.monthly}
            onChange={() => updateBackup("monthly")}
          />
          {lang === "en" ? "Monthly Backup" : "ወራዊ ቅጂ"}
        </label>

        <div className="flex gap-2">
          <button
            onClick={handleSaveBackupSettings}
            className="bg-blue-500 hover:bg-blue-700 cursor-pointer text-white px-3 py-1 rounded"
          >
            {lang === "en" ? "Save" : "ያስቀምጡ"}
          </button>

          <button
            onClick={handleTestBackup}
            className="bg-green-500 hover:bg-green-700 cursor-pointer text-white px-3 py-1 rounded"
          >
            {lang === "en" ? "Backup Now" : "ቅጂ አሁን ይያዙ"}
          </button>
        </div>

        <p>
          <span className="font-medium">
            {lang === "en" ? "Backup location" : "የቅጂ መገኛ"}:
          </span>{" "}
          <code className="text-sm bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
            C:\PharmacyBackup
          </code>
        </p>

        {/* restore */}
        <div className="mt-4 border-t pt-3">
          <div ref={dropdownRef} className="relative">
            <div
              className="border p-2 flex justify-between cursor-pointer"
              onClick={() => setOpenDropdown(!openDropdown)}
            >
              <input value={selectedFile} readOnly />
              <ChevronDown />
            </div>

            {/* Floating Dropdown */}
            {openDropdown && (
              <div
                className={`absolute z-50 mt-2 w-full border rounded shadow-lg ${
                  theme === "light" ? "bg-white " : "bg-gray-900 "
                } max-h-40 overflow-y-auto`}
              >
                {Object.entries(backups || {}).flatMap(([type, files]: any) =>
                  (files || []).map(
                    (file: { name: string; created: string }) => (
                      <div
                        key={`${type}-${file.name}`}
                        onClick={() => {
                          setSelectedFile(file.name);
                          setOpenDropdown(false);
                        }}
                        className={`p-2 cursor-pointer transition ${
                          selectedFile === file.name
                            ? "bg-blue-500 text-white"
                            : "hover:bg-gray-200 dark:hover:bg-gray-700"
                        }`}
                      >
                        <div className="flex justify-between w-full gap-2">
                          <span>
                            {type} → {file.name}
                          </span>

                          <span className="text-xs opacity-70">
                            {file.created
                              ? lang === "en"
                                ? new Date(file.created).toLocaleString()
                                : `${formatEthDateTime(file.created)}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    ),
                  ),
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleRestore}
            className="bg-red-500 hover:bg-red-700 cursor-pointer rounded-md text-white w-full mt-2 p-2"
          >
            {loadingRestore
              ? lang === "en"
                ? "Restoring..."
                : "በመመለስ ላይ..."
              : lang === "en"
                ? "Restore Selected Backup"
                : "የተመረጠውን ቅጂ መመለስ"}
          </button>
        </div>
      </div>
    </SectionBlock>
  );
}
