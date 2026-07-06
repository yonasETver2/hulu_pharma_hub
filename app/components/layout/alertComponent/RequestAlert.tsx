"use client";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Bell } from "lucide-react";

type Props = {
  count: number;
  onClick?: () => void;
};

export default function RequestBell({ count, onClick }: Props) {
  const {status} = useGlobalState()
  const lang = status.setting?.lang
  return (
    <button
      onClick={onClick}
      className="relative py-1 px-3 rounded-md text-gray-500 bg-yellow-100  hover:bg-yellow-200 transition cursor-pointer flex items-center gap-2"
    >
      <Bell size={18} />
     {lang === "en" ? " Request " : "ጥያቄ"}
      {count > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs px-1.5 rounded-full">
          {count}
        </span>
      )}
    </button>
  );
}