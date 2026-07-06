"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useState } from "react";
import { formatEthiopianDate } from "@/tools/constants";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import DatePickerInput from "../common-components/DatePickerInput";

/* ✅ format helper */
function formatDate(dateStr: string) {
  const date = new Date(dateStr);

  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default function SalesChart() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);

  /* 🔥 used to fully reset DatePicker inputs */
  const [resetKey, setResetKey] = useState(0);

  const fetchData = async () => {
    try {
      setLoading(true);

      const query = `?from=${fromDate || ""}&to=${toDate || ""}`;
      const res = await fetch(`/api/report/sales${query}`);
      const json = await res.json();

      setData(json || []);
    } catch (err) {
      console.error(
        lang === "en" ? "Sales fetch error:" : "የሽያጭ ማምጣት ስህተት፡",
        err,
      );
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData();
    return () => controller.abort();
  }, [fromDate, toDate]);

  return (
    <div className="space-y-4">
      {/* 🔹 Filters */}
      <div className="flex flex-wrap gap-3 justify-end items-end">
        <div className="flex items-center space-x-2">
          <label>{lang === "en" ? "From" : "ከ"}</label>

          <DatePickerInput
            key={`from-${resetKey}`} // 🔥 important
            label=""
            valueEth={fromEth}
            valueGregorian={fromDate}
            onSelectEth={setFromEth}
            onSelectGregorian={setFromDate}
            displayEth={true}
          />
        </div>

        <div className="flex items-center space-x-2">
          <label>{lang === "en" ? "To" : "እስከ"}</label>

          <DatePickerInput
            key={`to-${resetKey}`} // 🔥 important
            label=""
            valueEth={toEth}
            valueGregorian={toDate}
            onSelectEth={setToEth}
            onSelectGregorian={setToDate}
            displayEth={true}
          />
        </div>

        {/* 🔹 RESET BUTTON */}
        <button
          onClick={() => {
            setFromDate("");
            setToDate("");

            setFromEth(null);
            setToEth(null);

            setData([]); // optional: instant UI clear

            setResetKey((prev) => prev + 1); // 🔥 forces full reset
          }}
          className={`px-3 py-2 rounded cursor-pointer ${
            theme === "light"
              ? "bg-gray-200 hover:bg-gray-300"
              : "bg-gray-500 text-white hover:bg-gray-500"
          }`}
        >
          {lang === "en" ? "Reset" : "እንደገና"}
        </button>
      </div>

      {/* 🔹 Loading */}
      {loading && (
        <p className="text-sm text-gray-500">
          {lang === "en" ? "Loading sales..." : "ሽያጭ በመጫን ላይ..."}
        </p>
      )}

      {/* 🔹 Chart */}
      {!loading && (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="date"
              tickFormatter={(value) =>
                lang === "en" ? formatDate(value) : formatEthiopianDate(value)
              }
            />

            <YAxis />

            <Tooltip
              labelFormatter={(value) =>
                value
                  ? lang === "en"
                    ? formatDate(value)
                    : formatEthiopianDate(value)
                  : ""
              }
            />

            <Line
              type="monotone"
              dataKey="selling_amount"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {/* 🔹 Empty state */}
      {!loading && data.length === 0 && (
        <p className="text-red-500 text-sm">
          {lang === "en" ? "No sales data found" : "ምንም የሽያጭ ውጤት የለም"}
        </p>
      )}
    </div>
  );
}
