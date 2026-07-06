"use client";

import { useEffect, useState } from "react";
import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";


export default function DailyReport() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
 

  const [dailySales, setDailySales] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/sale/dailyReport");
      const data = await res.json();

      if (data.success) {
        setDailySales(data.data);
      }
    };

    fetchData();
  }, []);

  const total = dailySales.reduce((sum, s) => sum + Number(s.total), 0);

  const cash = dailySales
    .filter((s) => s.method === "CASH")
    .reduce((sum, s) => sum + Number(s.total), 0);

  const cbe = dailySales
    .filter((s) => s.method === "CBE")
    .reduce((sum, s) => sum + Number(s.total), 0);

  const tele = dailySales
    .filter((s) => s.method === "TELEBIRR")
    .reduce((sum, s) => sum + Number(s.total), 0);

  const other = dailySales
    .filter((s) => s.method === "OTHERBANK")
    .reduce((sum, s) => sum + Number(s.total), 0);

  return (
    <div
      className={`p-6 rounded-2xl shadow-xl ${
        theme === "light" ? "bg-white" : "bg-gray-800"
      }`}
    >
      <h2 className="text-2xl font-bold mb-6">
        {lang === "en" ? "Daily Sales Report" : "የእለት ሽያጭ ሪፖርት"}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total */}
        <div className="p-4 rounded-xl bg-indigo-600 text-white shadow">
          <div className="flex justify-between">
            <p>{lang === "en" ? "Total Sales" : "አጠቃላይ"}</p>
            <Wallet size={20} />
          </div>
          <p className="text-xl font-bold mt-2">{total} ETB</p>
        </div>

        {/* Cash */}
        <div className="p-4 rounded-xl bg-green-100 text-green-700 shadow">
          <div className="flex justify-between">
            <p>CASH</p>
            <Banknote size={20} />
          </div>
          <p className="text-xl font-bold mt-2">{cash} ETB</p>
        </div>

        {/* CBE */}
        <div className="p-4 rounded-xl bg-blue-100 text-blue-700 shadow">
          <div className="flex justify-between">
            <p>CBE</p>
            <CreditCard size={20} />
          </div>
          <p className="text-xl font-bold mt-2">{cbe} ETB</p>
        </div>

        {/* Telebirr */}
        <div className="p-4 rounded-xl bg-yellow-100 text-yellow-700 shadow">
          <div className="flex justify-between">
            <p>TELEBIRR</p>
            <Smartphone size={20} />
          </div>
          <p className="text-xl font-bold mt-2">{tele} ETB</p>
        </div>

        {/* OTHER */}
        <div className="p-4 rounded-xl bg-gray-200 text-gray-700 shadow">
          <div className="flex justify-between">
            <p>OTHER</p>
            <Wallet size={20} />
          </div>
          <p className="text-xl font-bold mt-2">{other} ETB</p>
        </div>
      </div>
    </div>
  );
}
