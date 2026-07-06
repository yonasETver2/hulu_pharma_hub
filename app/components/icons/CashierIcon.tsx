import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Wallet, DollarSign } from "lucide-react";

export function CashierIcon({ size = 22 }: { size?: number }) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;

  return (
    <div
      className={`relative flex items-center justify-center rounded-xl ${
        theme === "light" ? "bg-blue-50" : "bg-gray-700"
      } shadow-sm`}
      style={{ width: size * 1.9, height: size * 1.9 }}
    >
      {/* Main icon */}
      <Wallet size={size} className="text-blue-700" />

      {/* Dollar badge */}
      <div
        className={`absolute -bottom-1 -right-1 flex items-center justify-center rounded-full ${
          theme === "light" ? "bg-white" : "bg-gray-800"
        } shadow-md p-[2px]`}
      >
        <DollarSign size={size * 0.6} className="text-blue-600" />
      </div>
    </div>
  );
}
