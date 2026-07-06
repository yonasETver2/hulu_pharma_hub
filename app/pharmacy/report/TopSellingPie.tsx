"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import DatePickerInput from "../common-components/DatePickerInput";

const COLORS = ["#4f46e5", "#3b82f6", "#22c55e", "#facc15", "#ef4444"];

export default function SalesCharts() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [data, setData] = useState<any[]>([]);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);

  // ✅ FETCH
  const fetchData = async () => {
    const query = `?from=${fromDate || ""}&to=${toDate || ""}`;
    const res = await fetch(`/api/report/topSelling${query}`);
    const json = await res.json();
    setData(json || []);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData();
    return () => controller.abort();
  }, [fromDate, toDate]);

  // ✅ GROUP
  const grouped = useMemo(() => {
    const map: any = {};

    data.forEach((item) => {
      const key = item.name;

      if (!map[key]) {
        map[key] = { name: key, total_sold: 0 };
      }

      map[key].total_sold += Number(item.total_sold || 0);
    });

    return Object.values(map);
  }, [data]);

  // total for %
  const totalSold = useMemo(() => {
    return grouped.reduce((sum: number, i: any) => sum + i.total_sold, 0);
  }, [grouped]);

  // add percentage
  const top5 = useMemo(() => {
    return grouped
      .sort((a: any, b: any) => b.total_sold - a.total_sold)
      .slice(0, 5)
      .map((item: any) => ({
        ...item,
        percent: totalSold
          ? ((item.total_sold / totalSold) * 100).toFixed(1)
          : 0,
      }));
  }, [grouped, totalSold]);

  const top10 = useMemo(() => {
    return grouped
      .sort((a: any, b: any) => b.total_sold - a.total_sold)
      .slice(0, 10);
  }, [grouped]);

  return (
    <div>
      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 justify-end items-end py-3">
        <div className="flex items-center space-x-2">
          <label>{lang === "en" ? "From" : "ከ"}</label>
          <DatePickerInput
            valueEth={fromEth}
            label=""
            valueGregorian={fromDate}
            onSelectEth={setFromEth}
            onSelectGregorian={setFromDate}
            displayEth={true}
          />
        </div>

        <div className="flex items-center space-x-2">
          <label>{lang === "en" ? "To" : "እስከ"}</label>
          <DatePickerInput
            valueEth={toEth}
            label=""
            valueGregorian={toDate}
            onSelectEth={setToEth}
            onSelectGregorian={setToDate}
            displayEth={true}
          />
        </div>

        <button
          onClick={() => {
            setFromDate("");
            setToDate("");
            setFromEth(null);
            setToEth(null);
          }}
          className={`px-3 py-2 rounded-md text-sm ${
            theme === "light"
              ? "bg-gray-200 hover:bg-gray-300"
              : "bg-gray-500 text-white"
          }`}
        >
          {lang === "en" ? "Reset" : "እንደገና"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PIE CHART */}
        <div
          className={`p-5 rounded-xl shadow-md ${
            theme === "light" ? "bg-white" : "bg-gray-700"
          }`}
        >
          <h2 className="text-lg font-semibold mb-4">
            {lang === "en" ? "Top 5 Selling Products" : "ምርጥ 5 የሚሸጡ ምርቶች"}
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={top5}
                dataKey="total_sold"
                nameKey="name"
                outerRadius={100}
                label={({ name, percent }) => `${name} (${percent}%)`}
              >
                {top5.map((entry: any, index: number) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>

              <Tooltip
                formatter={(value: any, name: any, props: any) => {
                  return [`${value} (${props.payload.percent}%)`, name];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* BAR CHART */}
        <div
          className={`p-5 rounded-xl shadow-md ${
            theme === "light" ? "bg-white" : "bg-gray-700"
          }`}
        >
          <h2 className="text-lg font-semibold mb-4">
            {lang === "en" ? "Top 10 Selling Products" : "ምርጥ 10 የሚሸጡ ምርቶች"}
          </h2>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={top10}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total_sold" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
