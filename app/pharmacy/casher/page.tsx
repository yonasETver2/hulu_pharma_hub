"use client";
import CasherCart from "./components/CasherCart";
import PaymentPanel from "./components/PaymentPanel";
import DailyReport from "./components/DailyReport";
import CashSubmit from "./components/CashSubmit";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "@/app/components/menu/SideMenu";
import SalesReport from "./components/SalesReport";

export default function CasherPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  return (
    <div className="p-6 space-y-6  mx-auto">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={6}
      />
      <h1
        className={`text-3xl font-bold sticky top-14 z-40 py-2 ${
          theme === "light"
            ? "bg-white text-gray-800"
            : "bg-black text-gray-500"
        } shadow-md `}
      >
        {" "}
        {lang === "en" ? "Casher" : "ገንዘብ ተቀባይ"}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CasherCart />
        <PaymentPanel />
      </div>

      <DailyReport />
      <CashSubmit />
      <SalesReport />
    </div>
  );
}
