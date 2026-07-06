import { useGlobalState } from "@/app/globalContext/GlobalState";
import { ClipboardCheck, Banknote, Pill } from "lucide-react";

export function DispensarySellIcon({ size = 22 }: { size?: number }) {
  const container = size * 2.2;
  const { status } = useGlobalState();
  const theme = status.setting?.theme;

  return (
    <div
      className={`relative flex items-center justify-center gap-1 rounded-xl ${theme === "light" ? "bg-green-50" : "bg-gray-700"}  shadow-sm px-2`}
      style={{ height: container }}
    >
      {/* Dispensary */}
      <div
        className={`flex items-center justify-center rounded-lg  ${theme === "light" ? "bg-white" : "bg-gray-800"} shadow-sm p-1`}
      >
        <ClipboardCheck size={size} className="text-emerald-700" />
      </div>

      {/* Money */}
      <Banknote size={size * 0.9} className="text-emerald-600" />

      {/* Pill badge */}
      <div
        className={`absolute -bottom-1 -left-1 rounded-full  ${theme === "light" ? "bg-white" : "bg-gray-800"} shadow-sm p-[2px]`}
      >
        <Pill size={size * 0.55} className="text-green-600" />
      </div>
    </div>
  );
}
