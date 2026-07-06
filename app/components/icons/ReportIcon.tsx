import { useGlobalState } from "@/app/globalContext/GlobalState";
import { BarChart3, FileText, Pill } from "lucide-react";

export function ReportIcon({ size = 22 }: { size?: number }) {
  const container = size * 2;
  const { status } = useGlobalState();
  const theme = status.setting?.theme;

  return (
    <div
      className={`relative flex items-center justify-center rounded-xl ${theme === "light" ? "bg-green-50" : "bg-gray-700"} shadow-sm`}
      style={{ width: container, height: container }}
    >
      {/* Chart */}
      <BarChart3 size={size} className="text-purple-700" />

      {/* File overlay */}
      <FileText
        size={size * 0.7}
        className="absolute text-purple-500"
        style={{ top: "8%", right: "8%" }}
      />

      {/* Pill badge */}
      <div className={`absolute -bottom-1 -right-1 rounded-full ${theme === "light" ? "bg-white" : "bg-gray-800"} shadow-sm p-[2px]`}>
        <Pill size={size * 0.55} className="text-green-600" />
      </div>
    </div>
  );
}
