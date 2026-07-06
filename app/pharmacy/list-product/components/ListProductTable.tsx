"use client";
import React, { useState } from "react";
import { Check } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { StockRow } from "../page";
import { formatEthiopianDate } from "@/tools/constants";

interface Props {
  rows: StockRow[];
  onOrderSelect: (item: StockRow) => void; // ✅ ADD
}

export default function StockTable({ rows, onOrderSelect }: Props) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<StockRow[]>([]);

  const [collapsed, setCollapsed] = useState({
    DRUG: false,
    NON_DRUG: false,
  });

  /* ✅ ordered state per row (FIX) */
  const [orderedRows, setOrderedRows] = useState<Record<string, boolean>>({});

  /* stock state */
  const [stockData] = useState(() =>
    rows.map((r) => ({
      rowId: r.rowId,
      toDispatch: 0,
      profitMargin: 0,
    })),
  );

  const drugs = rows.filter((r) => r.group === "DRUG");
  const nonDrugs = rows.filter((r) => r.group === "NON_DRUG");

  const getStock = (rowId: string) => stockData.find((s) => s.rowId === rowId);

  const toggleOrder = (rowId: string) => {
    setOrderedRows((prev) => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };

  const renderCategoryChip = (cat: string) => (
    <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
      {cat}
    </span>
  );

  const renderRow = (s: StockRow, i: number) => {
    const stock = getStock(s.rowId);
    const ordered = orderedRows[s.rowId] || false;

    // console.log("ROW DATA:", s.expiries, s.batches);

    const minExDate = s.minExpiry ? new Date(s.minExpiry) : null;
    const maxExDate = s.maxExpiry ? new Date(s.maxExpiry) : null;

    const minBatch = s.minBatch ?? "-";
    const maxBatch = s.maxBatch ?? "-";
    return (
      <React.Fragment key={`${s.rowId}-${i}`}>
        <tr
          className={
            i % 2 === 0
              ? "bg-[#ddddffe8] text-black"
              : "bg-[#bbffbbb6] text-black"
          }
        >
          <td className="border p-2 font-medium text-gray-600">{i + 1}</td>

          <td className="border p-2  text-gray-600 font-semibold text-center">
            <span className="bg-amber-300 px-2 py-1">{s.variantId}</span>{" "}
          </td>
          <td className="border p-2">{s.name}</td>
          <td className="border p-2">{s.brandName}</td>
          <td className="border p-2">{renderCategoryChip(s.category)}</td>
          <td className="border p-2">{s.specification ?? s.dosageForm}</td>
          <td className="border p-2">
            <div className="flex space-x-3">
              <div className="">
                <p className="font-semibold">
                  {lang === "en" ? "Min Ex. Date" : "ትንሹ የመበላሻ ቀን"}
                </p>{" "}
                <p>
                  {minExDate
                    ? lang === "en"
                      ? minExDate.toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : formatEthiopianDate(minExDate)
                    : "-"}
                </p>
                <p>{minBatch}</p>
              </div>
              <div className="">
                <p className="font-semibold">
                  {" "}
                  {lang === "en" ? "Max Ex. Date" : "ትልቁ የመበላሻ ቀን"}
                </p>
                <p>
                  {" "}
                  {maxExDate
                    ? lang === "en"
                      ? maxExDate.toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : formatEthiopianDate(maxExDate)
                    : "-"}
                </p>
                <p>{maxBatch}</p>
              </div>
            </div>
          </td>
          {/* Available */}
          <td className="border p-2 text-center">
            <div className="flex space-x-3">
              <div>
                <p className="font-semibold">
                  {lang === "en" ? "Store" : "መደብር"}
                </p>
                <p
                  className={`border p-2 text-center font-semibold ${
                    (s.storeAvailable ?? 0) <= 5
                      ? "bg-red-100/50 text-red-600"
                      : (s.storeAvailable ?? 0) <= 10
                        ? "bg-orange-100/50 text-orange-600"
                        : "bg-green-50/50 text-green-700"
                  }`}
                >
                  {s.storeAvailable ?? 0}
                </p>
              </div>

              <div>
                <p className="font-semibold">
                  {lang === "en" ? "Dispensary" : "መዳኒት ቤት"}
                </p>
                <p className={`border p-2 text-center font-semibold ${
                    (s.dispensaryAvailable ?? 0) <= 5
                      ? "bg-red-100/50 text-red-600"
                      : (s.dispensaryAvailable ?? 0) <= 10
                        ? "bg-orange-100/50 text-orange-600"
                        : "bg-green-50/50 text-green-700"
                  }`}>{s.dispensaryAvailable ?? 0}</p>
              </div>
            </div>
          </td>

          {/* Action */}
          <td className="border p-0">
            <button
              onClick={() => {
                toggleOrder(s.rowId);
                onOrderSelect(s); //
              }}
              className="relative w-full cursor-pointer bg-green-600 py-2 px-3 rounded-md hover:bg-green-700 transition text-white"
            >
              {lang === "en" ? "Order" : "ትዛዝ"}
              {ordered && (
                <span className="absolute -top-2 -right-2 bg-white text-green-600 rounded-full p-1 shadow">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}
            </button>
          </td>
        </tr>
      </React.Fragment>
    );
  };

  return (
    <div className="relative max-h-[70vh] overflow-auto rounded-lg border">
      <table className="w-full border-separate border-spacing-0 text-sm">
        <thead
          className={`${
            theme === "light"
              ? "bg-gray-200 text-gray-600"
              : "bg-gray-500 text-gray-300"
          } sticky top-0 z-30`}
        >
          <tr>
            <th className="border p-2">{lang === "en" ? "SN" : "ተቁ"}</th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Unique ID" : "ልዩ መለያ"}
            </th>
            <th className="border p-2">
              {lang === "en" ? "Item | Gen. Name" : "አይነት | የጋራ ስም"}
            </th>

            <th className="border p-2">
              {lang === "en" ? "Brand" : "የምርት ስም"}
            </th>
            <th className="border p-2">{lang === "en" ? "Category" : "ምድብ"}</th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Spec | Dosage" : "ዝርዝር | ቅመም"}
            </th>
            <th className="border p-2">
              {lang === "en" ? "Expire Date" : "የመበላሻ ቀን"}
            </th>
            <th className="border p-2">{lang === "en" ? "Available" : "ያለ"}</th>

            <th className="border p-2">{lang === "en" ? "Action" : "እርምጃ"}</th>
          </tr>
        </thead>

        <tbody className={theme === "light" ? "text-white" : "text-black"}>
          {/* DRUG HEADER */}
          <tr
            className="bg-blue-200 sticky top-10 z-20 cursor-pointer select-none"
            onClick={() => setCollapsed((p) => ({ ...p, DRUG: !p.DRUG }))}
          >
            <td colSpan={9} className="p-3 bg-[#a3c9ff]">
              <div className="flex items-center justify-between">
                <span className="font-bold">
                  {" "}
                  {lang === "en" ? "Drugs" : "መዳኒቶች"} ({drugs.length})
                </span>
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

          {!collapsed.DRUG && drugs.map(renderRow)}

          {/* NON-DRUG HEADER */}
          <tr
            className="bg-green-200 sticky top-20 z-10 cursor-pointer select-none"
            onClick={() =>
              setCollapsed((p) => ({ ...p, NON_DRUG: !p.NON_DRUG }))
            }
          >
            <td colSpan={9} className="p-3 bg-[#bdd9ff]">
              <div className="flex items-center justify-between">
                <span className="font-bold">
                  {lang === "en" ? "Non-Drugs" : "መዳኒት-ያልሆኑ"} ({nonDrugs.length}
                  )
                </span>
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

          {!collapsed.NON_DRUG && nonDrugs.map(renderRow)}
        </tbody>
      </table>
    </div>
  );
}
