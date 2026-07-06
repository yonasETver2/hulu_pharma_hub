"use client";
import React, { useState } from "react";
import { Check } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { formatEthiopianDate, formatEthDateTime } from "@/tools/constants";
import { StockRow } from "../page";

interface Props {
  rows: StockRow[];
  requestData: Record<string, number>;
  setRequestData: React.Dispatch<React.SetStateAction<Record<string, number>>>;
}

export default function StockTable({
  rows,
  requestData,
  setRequestData,
}: Props) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [collapsed, setCollapsed] = useState({
    DRUG: false,
    NON_DRUG: false,
  });

  const [orderedRows, setOrderedRows] = useState<Record<string, boolean>>({});

  const drugs = rows.filter((r) => r.group === "DRUG");
  const nonDrugs = rows.filter((r) => r.group === "NON_DRUG");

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

  const isExpired = (date?: string) => {
    if (!date) return false;

    const today = new Date();
    const exp = new Date(date);

    const todayUTC = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    const expUTC = Date.UTC(exp.getFullYear(), exp.getMonth(), exp.getDate());

    return expUTC < todayUTC;
  };

  const renderRow = (s: StockRow, i: number) => {
    const ordered = orderedRows[s.rowId] || false;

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
          <td className="border p-2  text-gray-600 font-semibold text-center">
            <span className="bg-amber-300 px-2 py-1">{s.variant_id}</span>
          </td>
          <td className="border p-2">{s.name}</td>
          <td className="border p-2">{s.brandName}</td>

          <td className="border text-center p-2">
            {renderCategoryChip(s.category)}
          </td>

          <td className="border p-2">
            {s.dosageForm} {s.specification}
          </td>

          {/* EXPIRY */}
          <td className="border p-2">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">
                  {lang === "en" ? "Min Ex. Date" : "ትንሹ የመበላሻ ቀን"}
                </p>
                <p
                  className={
                    isExpired(s.minExDate) ? "text-red-600 font-bold" : ""
                  }
                >
                  {s.minExDate
                    ? lang === "en"
                      ? new Date(s.minExDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : formatEthiopianDate(new Date(s.minExDate))
                    : "-"}
                </p>
              </div>

              <div>
                <p className="font-semibold">
                  {lang === "en" ? "Max Ex. Date" : "ትልቁ የመበላሻ ቀን"}
                </p>
                <p>
                  {" "}
                  {s.maxExDate
                    ? lang === "en"
                      ? new Date(s.maxExDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : formatEthiopianDate(new Date(s.maxExDate))
                    : "-"}
                </p>
              </div>
            </div>

            {/* EXPIRED BATCHES */}
            {Array.from(
              new Map(
                s.batches
                  ?.filter((b) => isExpired(b.expiry_date))
                  .map((b) => [`${b.batch_id}-${b.expiry_date}`, b]) || [],
              ).values(),
            ).map((b) => (
              <div
                key={`${s.rowId}-${b.batch_id}-${b.expiry_date}`}
                className="text-red-500 mt-2 border-t pt-1"
              >
                <div className="flex justify-end space-x-2 text-xs">
                  <span> {lang === "en" ? "EXP." : "የተበላሸ."}</span>
                  <span>{b.batch_number}</span>
                  <span>
                    {lang === "en"
                      ? new Date(b.expiry_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : formatEthiopianDate(new Date(b.expiry_date))}
                  </span>
                  <span className="font-bold">
                    {lang === "en" ? "Qty" : "ብዛት"}: {b.quantity}
                  </span>
                </div>
              </div>
            ))}
          </td>

          {/* AVAILABLE */}
          <td
            className={`border p-2 text-center font-semibold ${
              (s.available ?? 0) <= 5
                ? "bg-red-100/50 text-red-600"
                : (s.available ?? 0) <= 10
                  ? "bg-orange-100/50 text-orange-600"
                  : "bg-green-50/50 text-green-700"
            }`}
          >
            {s.available ?? 0}
          </td>

          {/* ACTION */}
          <td className="border w-20 p-2 text-center space-y-1">
            <input
              type="number"
              min={1}
              placeholder={lang === "en" ? "Qty" : "ብዛት"}
              className="w-full border rounded px-1 py-0.5 text-sm"
              value={requestData[s.rowId] || ""}
              onChange={(e) =>
                setRequestData((prev) => ({
                  ...prev,
                  [s.rowId]: Number(e.target.value),
                }))
              }
            />

            <button
              onClick={() => toggleOrder(s.rowId)}
              className="relative w-full cursor-pointer bg-green-600 py-1 px-2 rounded-md hover:bg-green-700 transition text-white"
            >
              {lang === "en" ? "Request" : "ጥያቄ"}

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
            <th className="border p-2"> {lang === "en" ? "SN" : "ተቁ"}</th>
            <th className="border p-2">
              {" "}
              {lang === "en" ? "Unique ID" : "ልዩ መለያ"}
            </th>
            <th className="border p-2">{lang === "en" ? "Item" : "አይነት"}</th>
            <th className="border p-2">
              {lang === "en" ? "Trad Name" : "የንግድ ስም"}
            </th>
            <th className="border p-2">{lang === "en" ? "Category" : "ምድብ"}</th>
            <th className="border p-2">
              {lang === "en" ? "Spec | Dosage" : "መስፈርት | ቅመም"}
            </th>

            <th className="border p-2">
              {lang === "en" ? "Expire Date" : "የመበላሻ ቀን"}
            </th>
            <th className="border p-2">{lang === "en" ? "Available" : "ያለ"}</th>
            <th className="border p-2">{lang === "en" ? "Action" : "እርምጃ"}</th>
          </tr>
        </thead>

        <tbody className={theme === "light" ? "text-white" : "text-black"}>
          {/* DRUG */}
          <tr
            className="bg-blue-200 cursor-pointer"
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

          {!collapsed.DRUG && drugs.map((r, i) => renderRow(r, i))}

          {/* NON DRUG */}
          <tr
            className="bg-green-200 cursor-pointer"
            onClick={() =>
              setCollapsed((p) => ({ ...p, NON_DRUG: !p.NON_DRUG }))
            }
          >
            <td colSpan={9} className="p-3 bg-[#bdd9ff]">
              <div className="flex items-center justify-between">
                <span className="font-bold">
                  {" "}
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

          {!collapsed.NON_DRUG && nonDrugs.map((r, i) => renderRow(r, i))}
        </tbody>
      </table>
    </div>
  );
}
