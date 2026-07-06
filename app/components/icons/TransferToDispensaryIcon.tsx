import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Package, ArrowRight, ClipboardCheck, Pill } from "lucide-react";

export function TransferToDispensaryIcon({ size = 22 }: { size?: number }) {
  const container = size * 2.4;
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  return (
    <div
      className={`relative flex items-center justify-center gap-1 rounded-xl ${theme === "light" ? "bg-green-50" : "bg-gray-700"}   shadow-sm px-2`}
      style={{ height: container }}
    >
      {/* Store */}
      <div className="relative flex items-center justify-center">
        <Package size={size} className="text-blue-700" />

        {/* Pill badge on store */}
        <div
          className={`absolute -bottom-1 -right-1 rounded-full ${theme === "light" ? "bg-white" : "bg-gray-800"} shadow-sm p-[2px]`}
        >
          <Pill size={size * 0.55} className="text-green-600" />
        </div>
      </div>

      {/* Arrow */}
      <ArrowRight size={size * 0.6} className="text-gray-500" />

      {/* Dispensary */}
      <div
        className={`flex items-center justify-center rounded-lg ${theme === "light" ? "bg-white" : "bg-gray-800"} shadow-sm p-1`}
      >
        <ClipboardCheck size={size} className="text-teal-700" />
      </div>
    </div>
  );
}
