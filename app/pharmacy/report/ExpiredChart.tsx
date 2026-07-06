"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import DatePickerInput from "../common-components/DatePickerInput";
import { useGlobalState } from "@/app/globalContext/GlobalState";

export default function ExpiredChart() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [data, setData] = useState<any[]>([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      const query = `?from=${fromDate || ""}&to=${toDate || ""}`;

      const res = await fetch(`/api/expired/chart${query}`);
      const json = await res.json();

      setData(Array.isArray(json) ? json : []);
    };

    fetchData();
    return () => controller.abort();
  }, [fromDate, toDate]);

  // =========================
  // GROUP DATA (FIXED)
  // =========================
  const chartData = useMemo(() => {
    const map: Record<string, { name: string; total_loss: number }> = {};

    data.forEach((item) => {
      const key = `${item.product_name || "Unknown"} (${item.location || "-"})`;

      if (!map[key]) {
        map[key] = {
          name: key,
          total_loss: 0,
        };
      }

      map[key].total_loss += Number(item.loss_value || 0);
    });

    return Object.values(map);
  }, [data]);

  // =========================
  // TOTAL LOSS (FIXED)
  // =========================
  const totalLoss = useMemo(() => {
    return data.reduce((sum, i) => sum + Number(i.loss_value || 0), 0);
  }, [data]);

  // =========================
  // RESET FILTER
  // =========================
  const handleReset = () => {
    setFromDate("");
    setToDate("");
    setFromEth(null);
    setToEth(null);
  };

  return (
    <div className="space-y-3">
      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 justify-end items-end">
        <div className="flex items-center gap-2">
          <label>{lang === "en" ? "From" : "ከ"}</label>
          <DatePickerInput
            label=""
            valueEth={fromEth}
            valueGregorian={fromDate}
            onSelectEth={setFromEth}
            onSelectGregorian={setFromDate}
            displayEth={true}
          />
        </div>

        <div className="flex items-center gap-2">
          <label>{lang === "en" ? "To" : "እስከ"}</label>
          <DatePickerInput
            label=""
            valueEth={toEth}
            valueGregorian={toDate}
            onSelectEth={setToEth}
            onSelectGregorian={setToDate}
            displayEth={true}
          />
        </div>

        <button
          onClick={handleReset}
         className={`px-3 py-2 rounded cursor-pointer ${
            theme === "light"
              ? "bg-gray-200 hover:bg-gray-300"
              : "bg-gray-500 text-white hover:bg-gray-500"
          }`}
        >
          {lang === "en" ? "Reset" : "እንደገና"}
        </button>
      </div>

      {/* TOTAL LOSS */}
      <div className="flex justify-end">
        <p className="bg-red-100 px-3 py-1 rounded text-red-700 font-medium">
          {lang === "en" ? "Total Loss:" : "ጠቅላላ ኪሳራ"}{" "}
          {totalLoss.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          {lang === "en" ? "ETB" : "ብር"}
        </p>
      </div>

      {/* CHART */}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="total_loss" fill="#ef4444" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* EMPTY STATE */}
      {chartData.length === 0 && (
        <p className="text-sm text-red-500">
          {lang === "en"
            ? "No expired data in selected range"
            : "በተመረጠው የቀን ክልል ምንም መረጃ የለም"}
        </p>
      )}
    </div>
  );
}
