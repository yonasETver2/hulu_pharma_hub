"use client";
import React, { useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import MoreInfo from "./MoreInfo";
import { StockRow } from "../page";
import type { StockItem } from "../page";

interface Props {
  rows: StockRow[];
  stockData: StockItem[];
  setStockData: React.Dispatch<React.SetStateAction<StockItem[]>>;
}

export default function StockTable({ rows, stockData, setStockData }: Props) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState({
    DRUG: false,
    NON_DRUG: false,
  });

  //update profit margin
  const updateProfitMargin = (rowId: string, value: string) => {
    const num = Number(value);

    if (isNaN(num)) return;

    const safe = Math.max(0, Math.min(100, num));

    setStockData((prev) =>
      prev.map((s) => (s.rowId === rowId ? { ...s, profitMargin: safe } : s)),
    );
  };

  const drugs = rows.filter((r) => r.group === "DRUG");
  const nonDrugs = rows.filter((r) => r.group === "NON_DRUG");

  const updateStock = (rowId: string) => {
    setStockData((prev) =>
      prev.map((s) => {
        if (s.rowId !== rowId) return s;

        if (s.available <= 0) return s;

        return {
          ...s,
          available: s.available - 1,
          toDispatch: s.toDispatch + 1,
        };
      }),
    );
  };
  const updateStockMinus = (rowId: string) => {
    setStockData((prev) =>
      prev.map((s) => {
        if (s.rowId !== rowId) return s;

        if (s.toDispatch <= 0) return s;

        return {
          ...s,
          available: s.available + 1,
          toDispatch: s.toDispatch - 1,
        };
      }),
    );
  };

  const updateDispatchValue = (rowId: string, value: string) => {
    const num = Number(value);

    setStockData((prev) =>
      prev.map((s) => {
        if (s.rowId !== rowId) return s;

        // invalid
        if (isNaN(num) || num < 0) {
          return {
            ...s,
            toDispatch: 0,
            available: s.available + s.toDispatch,
          };
        }

        // total stock before dispatch
        const total = s.available + s.toDispatch;

        // prevent exceeding stock
        const safeDispatch = Math.min(num, total);

        return {
          ...s,
          toDispatch: safeDispatch,
          available: total - safeDispatch,
        };
      }),
    );
  };

  //helper
  const getStock = (rowId: string) => stockData.find((s) => s.rowId === rowId);

  const renderCategoryChip = (cat: string) => (
    <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
      {cat}
    </span>
  );

  const renderRow = (s: StockRow, i: number) => {
    const stock = getStock(s.rowId);

    return (
      <React.Fragment key={s.rowId}>
        <tr
          className={
            i % 2 === 0
              ? "bg-[#ddddffe8] text-black"
              : "bg-[#bbffbbb6] text-black"
          }
        >
          <td className="border p-2 font-medium text-gray-600">{i + 1}</td>
          <td className="border p-2">{s.name}</td>
          <td className="border p-2">{s.brandName}</td>
          <td className="border p-2">{renderCategoryChip(s.category)}</td>
          <td className="border p-2">{s.specification} {s.dosageForm}</td>
          {/* Profit Margin */}
          <td className="border p-2 text-center">
            <div className="flex items-center justify-center gap-1">
              <input
                className={`
        w-20
        border
        rounded-md
        px-2
        py-1
        text-center
         ${theme == "light" ? "bg-gray-50" : "bg-gray-200"}
        text-black
      `}
                type="number"
                min={0}
                max={100}
                value={stock?.profitMargin ?? ""}
                onChange={(e) => updateProfitMargin(s.rowId, e.target.value)}
              />

              <span className="text-xs text-gray-500">%</span>
            </div>
          </td>

          {/* New Column: Available Stock */}

          <td
            className={`border p-2 text-center font-semibold ${
              (s.available ?? 0) <= 5
                ? "bg-red-100/50 text-red-600"
                : (s.available ?? 0) <= 10
                  ? "bg-orange-100/50 text-orange-600"
                  : "bg-green-50/50 text-green-700"
            }`}
          >
            {stock?.available ?? 0}
          </td>

          {/* Dispatch */}
          <td className="border p-2 text-center">
            <div className="flex items-center justify-center">
              <input
                type="number"
                min={0}
                max={(stock?.available ?? 0) + (stock?.toDispatch ?? 0)}
                value={stock?.toDispatch ?? 0}
                onChange={(e) => updateDispatchValue(s.rowId, e.target.value)}
                className={`
        w-20
        border
        rounded-md
        px-2
        py-1
        text-center
         ${theme == "light" ? "bg-gray-50" : "bg-gray-200"}
        text-black
      `}
              />
            </div>
          </td>

          {/* Info button  and add, reduce*/}
          <td className="border p-1 ">
            <div className="flex justify-end gap-1">
              {/* Info */}
              <button
                aria-label="Toggle Info"
                onClick={() =>
                  setExpandedId(expandedId === s.rowId ? null : s.rowId)
                }
                className={`
      w-8 h-8 cursor-pointer rounded-xl shadow-sm
      flex items-center justify-center
      bg-yellow-400 hover:bg-yellow-500
      transition-all duration-200 active:scale-95
      ${theme === "light" ? "text-gray-900" : "text-gray-200"}
    `}
              >
                <svg
                  className="w-8 h-8"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm.75 15h-1.5v-6h1.5v6zm0-8h-1.5V7h1.5v2z" />
                </svg>
              </button>

              {/* + */}
              <button
                aria-label="Increase Stock"
                onClick={() => updateStock(s.rowId)}
                className="
      w-8 h-8 cursor-pointer rounded-sm shadow-sm
      flex items-center justify-center
      bg-green-500 hover:bg-green-600 text-white
      transition-all duration-200 active:scale-95 hover:shadow-md
    "
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              {/* - */}
              <button
                aria-label="Decrease Stock"
                onClick={() => updateStockMinus(s.rowId)}
                className="
      w-8 h-8 cursor-pointer rounded-sm shadow-sm
      flex items-center justify-center
      bg-red-500/70 hover:bg-red-600 text-white
      transition-all duration-200 active:scale-95 hover:shadow-md
    "
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </td>
        </tr>

        {expandedId === s.rowId && (
          <tr>
            <td colSpan={9} className="p-2">
              <div
                className={`${
                  status.setting?.theme === "light" ? "bg-white" : "bg-gray-700"
                } rounded-lg shadow `}
              >
                <MoreInfo
                  itemName={s.name}
                  tradeName={s.brandName}
                  data={s.moreInfo}
                  onClose={() => setExpandedId(null)}
                />
              </div>
            </td>
          </tr>
        )}
      </React.Fragment>
    );
  };

  return (
    <div className="relative max-h-[70vh] overflow-auto rounded-lg border">
      <table className="w-full border-separate border-spacing-0 text-sm">
        <thead
          className={`${theme === "light" ? "bg-gray-200 text-gray-600" : "bg-gray-500 text-gray-300"} sticky top-0 z-30`}
        >
          <tr>
            <th className="border p-2"> {lang === "en" ? "SN" : "ተቁ"}</th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Item | Gen. Name" : "አይነት | የጋራ ስም"}
            </th>
            <th className="border p-2">
              {lang === "en" ? "Brand" : "የምርት ስም"}
            </th>
            <th className="border p-2">{lang === "en" ? "Category" : "ምድብ"}</th>
            <th className="border p-2">
              {lang === "en" ? "Spec | Dosage" : "ዝርዝር | ቅመም"}
            </th>
            <th className="border p-2">
              {lang === "en" ? "Profit Margin" : "የትርፍ ህዳግ"}
            </th>
            <th className="border p-2">{lang === "en" ? "Available" : "ያለ"}</th>
            <th className="border p-2">
              {lang === "en" ? "Dispatch" : "የተላከ"}
            </th>
            <th className="border p-2">{lang === "en" ? "Action" : "እርምጃ"}</th>
          </tr>
        </thead>

        <tbody className={`${theme === "light" ? "text-white" : "text-black"}`}>
          {/* DRUG HEADER */}
          <tr
            className="bg-blue-200 sticky top-10 z-20 cursor-pointer select-none"
            onClick={() => setCollapsed((p) => ({ ...p, DRUG: !p.DRUG }))}
          >
            <td colSpan={9} className="p-3 bg-[#a3c9ff]">
              <div className="flex items-center justify-between">
                <span className="font-bold">Drugs ({drugs.length})</span>
                <svg
                  className={`w-5 h-5 transition-transform duration-300 ${
                    collapsed.DRUG ? "-rotate-90" : "rotate-0"
                  }`}
                  viewBox="0 0 24 24"
                >
                  <path d="M7 10l5 5 5-5H7z" />
                </svg>
              </div>
            </td>
          </tr>

          {!collapsed.DRUG && drugs.map((s, i) => renderRow(s, i))}

          {/* NON-DRUG HEADER */}
          <tr
            className="bg-green-200 sticky top-20 z-10 cursor-pointer select-none"
            onClick={() =>
              setCollapsed((p) => ({ ...p, NON_DRUG: !p.NON_DRUG }))
            }
          >
            <td colSpan={9} className="p-3  bg-[#bdd9ff]">
              <div className="flex items-center justify-between">
                <span className="font-bold">Non-Drugs ({nonDrugs.length})</span>
                <svg
                  className={`w-5 h-5 transition-transform duration-300 ${
                    collapsed.NON_DRUG ? "-rotate-90" : "rotate-0"
                  }`}
                  viewBox="0 0 24 24"
                >
                  <path d="M7 10l5 5 5-5H7z" />
                </svg>
              </div>
            </td>
          </tr>

          {!collapsed.NON_DRUG && nonDrugs.map((s, i) => renderRow(s, i))}
        </tbody>
      </table>
    </div>
  );
}
