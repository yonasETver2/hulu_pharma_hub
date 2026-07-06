"use client";

import React, { useEffect, useState } from "react";

import SalesChart from "./SalesChart";
import TopSellingPie from "./TopSellingPie";
import ExpiredChart from "./ExpiredChart";
import ExpiredItems from "./ExpiredItems";
import StockOutItems from "./StockOutItems";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DispensaryOutItems from "./DispensaryOutItems";
import { useRouter } from "next/navigation";
import { FileSpreadsheet } from "lucide-react";
import * as XLSX from "xlsx";

export default function ListProduct() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const router = useRouter();

  const [expiredData, setExpiredData] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [topSellingData, setTopSellingData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handleListLink = () => {
    router.push("../pharmacy/list-product");
  };

  // =========================
  // FETCH DATA (ALL CHARTS)
  // =========================
  useEffect(() => {
    const controller = new AbortController();
    const fetchAll = async () => {
      setLoading(true);

      const query = `?from=${fromDate || ""}&to=${toDate || ""}`;

      try {
        const [expiredRes, salesRes, topRes] = await Promise.all([
          fetch(`/api/expired/chart${query}`),
          fetch(`/api/report/sales${query}`),
          fetch(`/api/report/topSelling${query}`),
        ]);

        const expired = await expiredRes.json();
        const sales = await salesRes.json();
        const top = await topRes.json();

        setExpiredData(Array.isArray(expired) ? expired : []);
        setSalesData(Array.isArray(sales) ? sales : []);
        setTopSellingData(Array.isArray(top) ? top : []);
      } catch (err) {
        console.error(lang === "en" ? "Fetch error:" : "የማምጣት ስህተት፡", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
    return () => controller.abort();
  }, [fromDate, toDate]);

  // =========================
  // EXPORT EXCEL
  // =========================
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    // ---------- EXPIRED ----------
    const expiredSheet = expiredData.map((i: any) => ({
      Location: i.location,
      Product: i.product_name,
      Trade: i.trade_name,
      DrugType: i.drug_type,
      DosageForm: i.dosage_form,
      Specification: i.specification,

      Qty: i.total_quantity,
      Loss: i.loss_value,
    }));

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(expiredSheet),
      "Expired Stock",
    );

    // ---------- SALES ----------
    const salesSheet = salesData.map((i: any) => ({
      Date: i.date ?? "-",
      Total: i.total ?? 0,
    }));

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(salesSheet),
      "Sales",
    );

    // ---------- TOP SELLING ----------
    const topSellingSheet = topSellingData.map((i: any) => ({
      Product: i.name ?? "-",
      TotalSold: i.total_sold ?? 0,
    }));

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(topSellingSheet),
      "Top Selling",
    );

    XLSX.writeFile(wb, "pharmacy-report.xlsx");
  };

  return (
    <div className="p-6 space-y-4 mx-auto">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      {/* HEADER */}
      <div
        className={`flex justify-between sticky top-14 z-40 shadow ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        <h1
          className={`text-2xl font-semibold py-4 ${
            theme === "light" ? "text-black" : "text-gray-400"
          }`}
        >
          {lang === "en" ? "Report" : "ረፖርት"}
        </h1>

        <div className="flex items-center">
          <button
            onClick={handleListLink}
            className={`cursor-pointer ${
              theme === "light"
                ? "text-blue-500 hover:text-blue-300"
                : "text-blue-400 hover:text-blue-300"
            } pr-2`}
          >
            {lang === "en" ? "List Product" : "አቅርቦቶች"}
          </button>

          <button
            className="cursor-pointer"
            onClick={() => {
              router.push("/pharmacy/logs/logsMenu");
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-7 h-7 text-gray-700 hover:text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 12h4l3 8 4-16 3 8h4"
              />
            </svg>
          </button>
          <div className="flex justify-end"></div>
        </div>
      </div>

      <StockOutItems />
      <DispensaryOutItems />
      <ExpiredItems />

      {/* ================= EXPORT BUTTON ================= */}
      <div className="flex justify-end py-3">
        <button
          onClick={exportToExcel}
          disabled={loading}
          className="flex items-center gap-2 px-3 cursor-pointer py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50"
        >
          <FileSpreadsheet size={18} />
          {lang === "en" ? "Export Excel" : "ወደ Excel ያውጡ"}
        </button>
      </div>

      {/* ================= CHARTS ================= */}
      <div className="p-3 rounded-md bg-gray-50 dark:bg-gray-700 space-y-2">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">
            {lang === "en"
              ? "Expired Stock & Removed Products"
              : "የመደብር የተበላሸ እና የተወገደ ምርት"}
          </h2>
          <ExpiredChart />
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">
            {lang === "en" ? "Sales Overview" : "የሽያጭ መግለጫ"}
          </h2>
          <SalesChart />
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">
            {lang === "en" ? "Top Selling Products" : "ከፍተኛ የሚሸጡ ምርቶች"}
          </h2>
          <TopSellingPie />
        </div>
      </div>
    </div>
  );
}
