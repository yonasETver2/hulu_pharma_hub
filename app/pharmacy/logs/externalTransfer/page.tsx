"use client";

import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useState } from "react";
import { formatEthDateTimeNoMonthName } from "@/tools/constants";
import DatePickerInput from "../../common-components/DatePickerInput";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

type TransferItem = {
  transfer_id: number;
  product_name: string;
  batch_number: string;
  dosage_form: string;
  drug_type: string;
  quantity: number;
  unit_price: number;
  reason: string;
  source: string;
  specification: string;
  from_location: string;
  to_pharmacy: string;
  created_at: string;
  created_by_name: string;
  real_trade_name: string;
};

export default function TransferPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [data, setData] = useState<TransferItem[]>([]);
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

    const res = await fetch(`/api/logs/transfer?${params.toString()}`);
    const text = await res.text();
    const json = text ? JSON.parse(text) : [];

    setData(Array.isArray(json) ? json : []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getHeaders = () => {
    if (lang === "en") {
      return {
        SN: "SN",
        Product: "Product",
        Batch: "Batch",
        From: "From",
        To: "To",
        Quantity: "Quantity",
        UnitPrice: "Unit Price",
        Reason: "Reason",
        CreatedBy: "Created By",
        Date: "Date",
      };
    }

    return {
      SN: "ተቁ",
      Product: "ምርት",
      Batch: "ባች",
      From: "ከ",
      To: "ወደ",
      Quantity: "ብዛት",
      UnitPrice: "ነጠላ ዋጋ",
      Reason: "ምክንያት",
      CreatedBy: "በ",
      Date: "ቀን",
    };
  };

  const exportToExcel = () => {
    const H = getHeaders();

    const exportData = data.map((item, i) => ({
      [H.SN]: i + 1,
      [H.Product]: [
        item.product_name,
        item.real_trade_name,
        item.drug_type,
        item.dosage_form,
        item.specification,
      ]
        .filter(Boolean)
        .join(" | "),
      [H.Batch]: item.batch_number,
      [H.From]: item.source,
      [H.To]: item.to_pharmacy,
      [H.Quantity]: item.quantity,
      [H.UnitPrice]: item.unit_price,
      [H.Reason]: item.reason || "-",
      [H.CreatedBy]: item.created_by_name || "-",
      [H.Date]:
        lang === "en"
          ? new Date(item.created_at).toLocaleString("en-US")
          : formatEthDateTimeNoMonthName(item.created_at),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Transfers");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });

    saveAs(file, `transfer-log-${new Date().toISOString()}.xlsx`);
  };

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

      {/* 🔥 STICKY HEADER (FILTER AREA) */}
      <div
        className={`sticky top-14 z-40 p-4 ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">
                {lang === "en" ? "Stock Transfer Log" : "የክምችት ዝውውር መዝገብ ማስታወሻ"}
              </h1>
              <p className="text-sm text-gray-500">
                {lang === "en"
                  ? "Track all stock movements between locations"
                  : "በቦታዎች መካከል ያሉትን ሁሉንም የክምችት እንቅስቃሴዎች ይከታተሉ"}
              </p>
            </div>
            <button
              onClick={exportToExcel}
              className="bg-green-600 hover:bg-green-500 cursor-pointer text-white px-4 py-1 rounded-lg"
            >
              {lang === "en" ? "Export Excel" : "ወደ Excel ላክ"}
            </button>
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

      {/* 🔥 TABLE */}
      <div className="mt-4">
        <div
          className={`${
            theme === "light" ? "bg-white" : "bg-gray-700"
          } rounded-2xl shadow-sm border overflow-hidden`}
        >
          {loading ? (
            <div className="p-6 text-gray-500">
              {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                {/* ✅ FIXED HEADER */}
                <thead
                  className={`sticky top-0 z-30 ${
                    theme === "light" ? "bg-gray-100" : "bg-gray-800"
                  } shadow`}
                >
                  <tr>
                    <th className="p-3"> {lang === "en" ? "SN" : "ተቁ"}</th>
                    <th className="p-3">{lang === "en" ? "Product" : "ምርት"}</th>
                    <th>{lang === "en" ? "Batch" : "ባች"}</th>
                    <th>{lang === "en" ? "From" : "ከ"}</th>
                    <th>{lang === "en" ? "To" : "ወደ"}</th>
                    <th>{lang === "en" ? "Qty" : "ብዛት"}</th>
                    <th>{lang === "en" ? "Unit Price" : "ነጠላ ዋጋ"}</th>
                    <th>{lang === "en" ? "Reason" : "ምክንያት"}</th>
                    <th>{lang === "en" ? "By" : "በ"}</th>
                    <th>{lang === "en" ? "Date" : "ቀን"}</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((item, i) => (
                    <tr
                      key={item.transfer_id}
                      className={`border-t ${
                        theme === "light"
                          ? "hover:bg-amber-200"
                          : "hover:bg-amber-500"
                      }`}
                    >
                      <td className="p-3">{i + 1}</td>
                      <td className="p-3">
                        <p className="font-medium">{item.product_name} </p>
                        <p>
                          <span className="font-semibold">
                            {item.real_trade_name}
                          </span>{" "}
                          | {item.drug_type} {item.dosage_form}{" "}
                          {item.specification}{" "}
                        </p>
                      </td>
                      <td>{item.batch_number}</td>

                      <td className="px-1">
                        <span className="block w-full px-2 py-1 bg-yellow-100 text-yellow-700 rounded">
                          {item.source}
                        </span>
                      </td>

                      <td className="px-1">
                        <span className="block w-full px-2 py-1 bg-green-100 text-green-700 rounded">
                          {item.to_pharmacy}
                        </span>
                      </td>

                      <td>{item.quantity}</td>
                      <td>{item.unit_price}</td>
                      <td className="text-gray-500">{item.reason || "-"}</td>
                      <td>{item.created_by_name || "-"}</td>

                      <td>
                        {lang === "en"
                          ? new Date(item.created_at).toLocaleString("en-US")
                          : formatEthDateTimeNoMonthName(item.created_at)}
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
