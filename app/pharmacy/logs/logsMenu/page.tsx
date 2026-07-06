"use client";

import { useRouter } from "next/navigation";
import {
  PackageCheck,
  AlertTriangle,
  Truck,
  BarChart3,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { Receipt } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "@/app/components/menu/SideMenu";

type MenuItem = {
  label: string;
  icon: any;
  path: string;
  color: string;
  description: string;
};

export default function MenuPage() {
  const router = useRouter();
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const menuItems: MenuItem[] = [
    {
      label: lang === "en" ? "Orders" : "ትዛዞች",
      icon: PackageCheck,
      path: "/pharmacy/logs/orderdItem",
      color: "bg-green-500",
      description:
        lang === "en" ? "View all ordered items" : "ሁሉንም የትዛዝ አይነቶች ይመልከቱ",
    },
    {
      label: lang === "en" ? "Expired Items" : "ግዜው ያለፈባቸው አይነቶች",
      icon: AlertTriangle,
      path: "/pharmacy/logs/expired",
      color: "bg-red-500",
      description:
        lang === "en"
          ? "Check expired removed stock"
          : "ግዜው ያለፈባቸው የተወገዱ ክምችቶችን ይመልከተ",
    },
    {
      label: lang === "en" ? "External Transfers" : "ወደ ሌላ የተዘዋወሩ",
      icon: Truck,
      path: "/pharmacy/logs/externalTransfer",
      color: "bg-blue-500",
      description:
        lang === "en" ? "Transferred drugs log" : "ወደ ሌላ የተዘዋወሩ ማስታወሻዎች",
    },
    {
      label: lang === "en" ? "Daily Sales" : "ዕለታዊ ሽያጭ",
      icon: BarChart3,
      path: "/pharmacy/logs/dailySale",
      color: "bg-purple-500",
      description:
        lang === "en" ? "View daily sales report" : "ዕለታዊ የሽያጭ ሪፖርት ይመልከቱ",
    },
    {
      label: lang === "en" ? "Refund Logs" : "የተመለሱ ሽያጮች",
      icon: RotateCcw, // or use RotateCcw icon if you want
      path: "/pharmacy/logs/refund",
      color: "bg-orange-300",
      description:
        lang === "en"
          ? "View refunded sales and stock returns"
          : "የተመለሱ ሽያጮችን እና የተመለሰ ክምችትን ይመልከቱ",
    },
    {
      label: lang === "en" ? "Dispatch Audit" : "የስርጭት ኦዲት",

      icon: ShieldCheck,

      path: "/pharmacy/dispatch_audit",
      color: "bg-indigo-500",

      description:
        lang === "en"
          ? "Track dispatch cost, profit, expiry and audit logs"
          : "የስርጭት ወጪ፣ ትርፍ፣ ጊዜ ማብቂያ እና ኦዲት መረጃዎችን ይመልከቱ",
    },
    {
      label: lang === "en" ? "Sell Audit" : "የሽያጭ ኦዲት",

      icon: Receipt,

      path: "/pharmacy/sell_audit",
      color: "bg-indigo-500",

      description:
        lang === "en"
          ? "Track sell, profit, expiry and audit logs"
          : "የሽያጭ፣ ትርፍ፣ ጊዜ ማብቂያ እና ኦዲት መረጃዎችን ይመልከቱ",
    },
    {
      label: lang === "en" ? "Suppliers" : "አቅራቢዎች",
      icon: Truck,
      path: "/pharmacy/logs/suppliers",
      color: "bg-cyan-500",
      description:
        lang === "en" ? "View and manage suppliers" : "አቅራቢዎችን ይመልከቱ እና ያስተዳድሩ",
    },
  ];

  return (
    <div
      className={`min-h-screen flex ${theme === "light" ? "bg-gray-50 " : "bg-gray-800"}  justify-center p-4 sm:p-6`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      <div className="w-full">
        {/* HEADER */}
        <div
          className={`sticky top-15  z-40  text-center p-2 mb-2 shadow-md ${status.setting?.theme === "light" ? "bg-gray-50 " : "bg-gray-800"}`}
        >
          <h1
            className={`text-xl sm:text-2xl md:text-3xl font-bold  ${theme === "light" ? "text-gray-800" : "text-gray-300"}`}
          >
            {lang === "en" ? "Pharmacy Logs" : "የፋርማሲ መዝገብ ማስታወሻዎች"}
          </h1>
          <p className="text-gray-500 text-sm sm:text-base mt-1">
            {lang === "en"
              ? "Manage orders, expired stock, transfers, dispatch and sale audit, and supplier"
              : "ትዕዛዞችን፣ ጊዜው ያለፈበት ክምችት፣ ማስተላለፎችን፣ መላኪያ እና ሽያጭ ኦዲት, እና አቅራቢ ያስተዳድሩ"}
          </p>
        </div>

        {/* MENU GRID */}
        <div
          className="
          grid 
          grid-cols-1 
          sm:grid-cols-2 
          md:grid-cols-3 
          gap-4 sm:gap-6
        "
        >
          {menuItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                onClick={() => router.push(item.path)}
                className={`
                  cursor-pointer 
                   ${theme === "light" ? "bg-white" : "bg-gray-600"}
                  rounded-2xl 
                  border 
                  shadow-sm 
                  p-5 sm:p-6 
                  hover:shadow-xl 
                  hover:-translate-y-1 
                  transition-all 
                  duration-200 
                  group
                  active:scale-[0.98]
                `}
              >
                {/* ICON */}
                <div
                  className={`
                    w-12 h-12 sm:w-14 sm:h-14 
                    flex items-center justify-center 
                    rounded-2xl text-white 
                    ${item.color} 
                    group-hover:scale-110 transition
                  `}
                >
                  <Icon size={22} className="sm:size-7" />
                </div>

                {/* TEXT */}
                <div className="mt-4 sm:mt-5">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800 group-hover:text-black">
                    {item.label}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-400 mt-1">
                    {item.description}
                  </p>
                </div>

                {/* ARROW */}
                <div className="mt-4 text-right text-gray-300 group-hover:text-gray-500 text-sm sm:text-base">
                  →
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
