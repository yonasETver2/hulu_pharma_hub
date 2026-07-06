"use client";

import { useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import SettingsSidebar from "./SettingsSidebar";
import SettingsContent from "./SettingsContent";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function SettingsPanel({ open, setOpen }: Props) {
  const [active, setActive] = useState("appearance");
  const { status } = useGlobalState();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-70 h-150 flex justify-center "
      onClick={() => setOpen(false)} // click outside to close
    >
      <div
        className={`mt-16 flex w-full max-w-5xl rounded-xl   ${status.setting?.theme === "light" ? "bg-white" : "bg-gray-900"} shadow-lg md:mt-20`}
        onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside
      >
        {/* Sidebar */}
        <SettingsSidebar active={active} setActive={setActive} />

        {/* Content */}
        <div className="relative flex-1">
          {/* Close Button */}
          <button
            onClick={() => setOpen(false)}
            className={`cursor-pointer absolute right-3 top-3 rounded-full p-1 ${status.setting?.theme === "light" ? "bg-gray-200 p-1 text-gray-700 hover:bg-gray-300" : "bg-gray-800 text-gray-300 hover:bg-gray-700"}`}
          >
            ✕
          </button>

          <SettingsContent active={active} />
        </div>
      </div>
    </div>
  );
}
