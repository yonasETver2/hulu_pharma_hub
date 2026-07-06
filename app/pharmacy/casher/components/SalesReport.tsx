"use client";

import { useEffect, useMemo, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DatePickerInput from "../../common-components/DatePickerInput";
import { formatEthDateTime } from "@/tools/constants";

export default function SalesReport() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [fromDate, setFromDate] = useState("");
  const [fromEth, setFromEth] = useState<any>(null);

  const [toDate, setToDate] = useState("");
  const [toEth, setToEth] = useState<any>(null);

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // SINGLE SEARCH
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    setLoading(true);

    try {
      const res = await fetch(`/api/sale/report?from=${fromDate}&to=${toDate}`);

      const data = await res.json();

      if (data.success) {
        setRows(data.data || []);
      }
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefund = async (row: any) => {
    const confirmRefund = confirm(
      lang === "en"
        ? "Are you sure you want to refund this sale?"
        : "ይህን ሽያጭ መመለስ ይፈልጋሉ?",
    );

    if (!confirmRefund) return;

    try {
      const res = await fetch("/api/sale/refund", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sale_id: row.sale_id,
        }),
      });

      const data = await res.json();

      if (data.success) {
        alert(lang === "en" ? "Refund successful" : "በተሳካ ሁኔታ ተመልሷል");

        setRows((prev) => prev.filter((r) => r.sale_id !== row.sale_id));
      } else {
        alert(data.message || "Refund failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error processing refund");
    }
  };

  // FILTERED DATA
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const value = search.toLowerCase();

      return (
        (r.product_name || "").toLowerCase().includes(value) ||
        (r.trade_name || "").toLowerCase().includes(value) ||
        (r.dosage_form || "").toLowerCase().includes(value) ||
        (r.specification || "").toLowerCase().includes(value) ||
        (r.type || "").toLowerCase().includes(value)
      );
    });
  }, [rows, search]);

  // GRAND TOTAL
  const grandTotal = useMemo(() => {
    return filteredRows.reduce(
      (sum, row) => sum + Number(row.total_amount || 0),
      0,
    );
  }, [filteredRows]);

  return (
    <div
      className={`p-4 rounded-xl shadow ${
        theme === "light" ? "bg-white" : "bg-gray-700"
      }`}
    >
      <h2 className="text-xl font-semibold mb-4">
        {lang === "en" ? "Sales Report" : "የሽያጭ ሪፖርት"}
      </h2>

      {/* DATE FILTER */}
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <DatePickerInput
          label="From"
          valueEth={fromEth}
          valueGregorian={fromDate}
          onSelectEth={setFromEth}
          onSelectGregorian={setFromDate}
          displayEth
        />

        <DatePickerInput
          label="To"
          valueEth={toEth}
          valueGregorian={toDate}
          onSelectEth={setToEth}
          onSelectGregorian={setToDate}
          displayEth
        />

        <button
          onClick={fetchData}
          className="bg-blue-500 hover:bg-blue-300 cursor-pointer text-white px-4 py-2 rounded"
        >
          {lang === "en" ? "Filter" : "ማጣሪያ"}
        </button>
      </div>

      {/* SEARCH + GRAND TOTAL */}
      <div className="flex flex-col md:flex-row items-stretch gap-3 mb-4">
        {/* SEARCH */}
        <div className="flex-1">
          <input
            type="text"
            placeholder={
              lang === "en"
                ? "Search product, trade, dosage..."
                : "ይፈልጉ በምርት፣ በገበያ ስም፣ በቅመም..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`border rounded-xl px-4 py-3 w-full outline-none ${
              theme === "light"
                ? "bg-white border-gray-300"
                : "bg-gray-800 text-white border-gray-600"
            }`}
          />
        </div>

        {/* GRAND TOTAL */}
        <div
          className={` px-5 py-2 rounded-xl border flex flex-col justify-center ${
            theme === "light"
              ? "bg-green-50 border-green-200"
              : "bg-green-900/20 border-green-700"
          }`}
        >
          <span className="text-sm">
            {lang === "en" ? "Grand Total" : "አጠቃላይ ዋጋ"}
          </span>

          <span className="text-xl font-bold text-green-600">
            {Number(grandTotal).toLocaleString()} {lang === "en" ? "ETB" : "ብር"}
          </span>
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-auto">
        <table className="w-full border text-sm">
          <thead
            className={`sticky top-0 z-10 ${
              theme === "light" ? "bg-gray-200" : "bg-gray-800 text-white"
            }`}
          >
            <tr>
              <th className="border p-2">{lang === "en" ? "SN" : "ተቁ"}</th>
              <th className="border p-2">
                {lang === "en" ? "Product" : "ምርት"}
              </th>
              <th className="border p-2">{lang === "en" ? "Qty" : "ብዛት"}</th>
              <th className="border p-2">
                {lang === "en" ? "Total price" : "ጠቅላላ ዋጋ"}
              </th>
              <th className="border p-2">
                {lang === "en" ? "Payment" : "ክፍያ"}
              </th>
              <th className="border p-2">
                {lang === "en" ? "Cashier" : "ካሸር"}
              </th>
              <th className="border p-2">{lang === "en" ? "Date" : "ቀን"}</th>
              <th className="border p-2">
                {lang === "en" ? "Refund" : "መመለስ"}
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredRows.map((r, i) => (
              <tr
                key={i}
                className={`text-center ${
                  theme === "light" ? "hover:bg-gray-50" : "hover:bg-gray-600"
                }`}
              >
                <td className="border p-2">{i + 1}</td>

                <td className="border p-2 text-left">
                  <div className="font-medium">{r.product_name}</div>

                  <div className="text-xs text-gray-400">
                    {r.trade_name} | {r.type} {r.dosage_form} {r.specification}
                  </div>
                </td>

                <td className="border p-2">{r.quantity}</td>

                <td className="border p-2 font-semibold">
                  {Number(r.total_amount || 0).toFixed(2)}
                </td>

                <td className="border p-2">{r.payment_type}</td>

                <td className="border p-2">{r.cashier}</td>

                <td className="border p-2">
                  {lang === "en"
                    ? new Date(r.sale_date).toLocaleString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })
                    : formatEthDateTime(r.sale_date)}
                </td>

                <td className="border p-2">
                  <button
                    onClick={() => handleRefund(r)}
                    className="bg-red-500 hover:bg-red-400 cursor-pointer text-white px-3 py-1 rounded text-xs"
                  >
                    {lang === "en" ? "Refund" : "መመለስ"}
                  </button>
                </td>
              </tr>
            ))}

            {!loading && filteredRows.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-gray-400">
                  {lang === "en" ? "No sales found" : "ምንም ሽያጭ አልተገኘም"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {loading && (
        <p className="mt-3 text-sm text-gray-400">
          {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
        </p>
      )}
    </div>
  );
}
