"use client";

import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useState } from "react";
import { formatEthDateTimeNoMonthName } from "@/tools/constants";
import DatePickerInput from "../../common-components/DatePickerInput";

type ExpiredItem = {
  id: number;
  product_name: string;
  trade_name: string;
  batch_number: string;
  dosage_form: string;
  specification: string;
  drug_type: string;
  quantity: number;
  loss_value: number;
  reason: string;
  location: string;
  removed_at: string;
  removed_by_name: string;
};

export default function ExpiredPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const [data, setData] = useState<ExpiredItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);
  const [resetKey, setResetKey] = useState(0);

  const fetchData = async () => {
    setLoading(true);

    const params = new URLSearchParams();

    if (fromDate) params.append("from", fromDate);
    if (toDate) params.append("to", toDate);

    const res = await fetch(`/api/logs/expired?${params.toString()}`);

    const text = await res.text();
    const json = text ? JSON.parse(text) : [];

    setData(Array.isArray(json) ? json : []);
    setLoading(false);
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData();
    return () => controller.abort();
  }, []);

  return (
    <div
      className={`p-6 ${
        theme === "light" ? "bg-gray-50" : "bg-black"
      } min-h-screen`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />

      {/* HEADER */}
      <div
        className={`sticky top-14 z-40 p-4 ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-semibold">
              {lang === "en"
                ? "Removed Expired Stock Logs"
                : "ጊዜው ያለፈበት የተወገደ የክምችት መዝገብ ማስታወሻዎች"}
            </h1>
            <p className="text-sm text-gray-500">
              {lang === "en"
                ? "Track expired drugs and losses"
                : "ጊዜ ያለፈባቸውን መድኃኒቶች እና ኪሳራዎች ይከታተሉ"}
            </p>
          </div>

          {/* FILTER */}
          <div
            className={`${
              theme === "light" ? "bg-white" : "bg-gray-700"
            } p-5 rounded-2xl shadow-sm border flex flex-col md:flex-row gap-3 md:items-end`}
          >
            <div className="flex flex-col">
              <label className="text-sm text-gray-500">
                {lang === "en" ? "From" : "ከ"}
              </label>
              <DatePickerInput
                key={`from-${resetKey}`}
                label=""
                valueEth={fromEth}
                valueGregorian={fromDate}
                onSelectEth={setFromEth}
                onSelectGregorian={setFromDate}
                displayEth={true}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm text-gray-500">
                {lang === "en" ? "To" : "እስከ"}
              </label>
              <DatePickerInput
                key={`to-${resetKey}`}
                label=""
                valueEth={toEth}
                valueGregorian={toDate}
                onSelectEth={setToEth}
                onSelectGregorian={setToDate}
                displayEth={true}
              />
            </div>

            <button
              onClick={fetchData}
              className="bg-blue-600 hover:bg-blue-400 text-white px-4 py-2 rounded-lg"
            >
              {lang === "en" ? "Filter" : "ማጣሪያ"}
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="mt-4">
        <div
          className={` ${theme === "light" ? "bg-white" : "bg-gray-700"} rounded-2xl shadow-sm border overflow-x-auto`}
        >
          {loading ? (
            <div className="p-6 text-gray-500">
              {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead
                  className={` sticky top-0 z-30 ${theme === "light" ? "bg-gray-100" : "bg-gray-700"} text-left`}
                >
                  <tr>
                    <th className="p-3"> {lang === "en" ? "SN" : "ተቁ"}</th>
                    <th className="p-3">
                      {" "}
                      {lang === "en" ? "Product" : "ምርት"}
                    </th>
                    <th> {lang === "en" ? "Batch" : "ባች"}</th>
                    <th> {lang === "en" ? "Qty" : "ብዛት"}</th>
                    <th> {lang === "en" ? "Loss" : "ኪሳራ"}</th>
                    <th> {lang === "en" ? "Location" : "መገኛ"}</th>
                    <th> {lang === "en" ? "Removed By" : "የተወገደው በ"}</th>
                    <th> {lang === "en" ? "Date" : "ቀን"}</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((item, i) => (
                    <tr
                      key={item.id}
                      className={`border-t cursor-pointer ${theme === "light" ? "hover:bg-amber-200" : "hover:bg-amber-500"}`}
                    >
                      <td className="p-3 font-medium">{i + 1}</td>
                      <td className="p-3 ">
                        <p className="font-medium">{item.product_name}</p>
                        <p>
                          <span className="font-medium">{item.trade_name}</span>{" "}
                          | {item.drug_type} {item.dosage_form}{" "}
                          {item.specification}
                        </p>
                      </td>

                      <td>{item.batch_number}</td>

                      <td className="font-semibold">{item.quantity}</td>

                      <td className="text-red-600">{item.loss_value}</td>

                      <td>{item.location}</td>

                      <td>{item.removed_by_name || "-"}</td>

                      <td>
                        {lang === "en"
                          ? new Date(item.removed_at).toLocaleString("en-US", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true, // optional (AM/PM)
                            })
                          : formatEthDateTimeNoMonthName(item.removed_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
