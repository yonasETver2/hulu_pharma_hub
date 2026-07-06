"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Package,
} from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { formatEthiopianDateMDY } from "@/tools/constants";
import DatePickerInput from "../common-components/DatePickerInput";
import SideMenu from "@/app/components/menu/SideMenu";

/**
 * SELL AUDIT ROW
 */
type SellAuditRow = {
  sale_id: number;
  dispensary_item_id?: number;

  sale_date: string;
  status: string;

  product_name: string;
  trade_name: string;
  batch_number: string;
  expiry_date: string;

  quantity: number;
  unit_price: number;

  total_amount: number;

  cost_price: number;
  profit_per_unit: number;
  total_profit: number;

  refunded_amount: number;
  refunded_quantity?: number;

  payment_type: string;
  payment_date: string;

  category: string;
  days_to_expiry: number;
  drug_type: string;
  dosage_form: string;
  pack_size: string;
  paid_amount: number;
  audit_flag: string;
};

export default function SellAuditPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;
  const [data, setData] = useState<SellAuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);

  const num = (v: any) => Number(v ?? 0);

  const fetchData = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (fromDate) params.append("from", fromDate);
      if (toDate) params.append("to", toDate);
      if (search) params.append("search", search);

      const res = await fetch(`/api/report/sellAudit?${params.toString()}`);
      const json = await res.json();

      setData(json.data || []);
    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /**
   * FILTER
   */
  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();

    return data.filter((item) => {
      const normalMatch = `
        ${item.product_name}
        ${item.trade_name}
        ${item.batch_number}
        ${item.payment_type}
        ${item.audit_flag}
      `
        .toLowerCase()
        .includes(s);

      return normalMatch;
    });
  }, [data, search]);

  /**
   * ⭐ FIXED EXPIRY LOGIC (BASED ON SALE DATE)
   */
  const isExpiredAtSale = (saleDate: string, expiryDate: string) => {
    return new Date(expiryDate).getTime() < new Date(saleDate).getTime();
  };

  const summary = useMemo(() => {
    const totalSales = filtered.reduce((a, i) => a + num(i.paid_amount), 0);
    const totalQty = filtered.reduce((a, i) => a + num(i.quantity), 0);
    const totalProfit = filtered.reduce(
      (a, i) => a + num(i.paid_amount - i.total_amount),
      0,
    );

    const totalRefunded = filtered.reduce(
      (a, i) => a + num(i.refunded_amount),
      0,
    );

    const totalRefundQty = filtered.reduce(
      (a, i) => a + num(i.refunded_quantity),
      0,
    );

    // ✅ IMPORTANT FIX HERE
    const expired = filtered.filter((i) =>
      isExpiredAtSale(i.sale_date, i.expiry_date),
    ).length;

    return {
      totalSales,
      totalQty,
      totalProfit,
      totalRefunded,
      totalRefundQty,
      expired,
      count: filtered.length,
    };
  }, [filtered]);

  const getExpiryColor = (saleDate: string, expiryDate: string) => {
    if (isExpiredAtSale(saleDate, expiryDate)) return "bg-red-100 text-red-700";

    const days =
      (new Date(expiryDate).getTime() - new Date(saleDate).getTime()) /
      (1000 * 60 * 60 * 24);

    if (days <= 30) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  return (
    <div
      className={`min-h-screen  ${theme === "light" ? "bg-gray-50" : "bg-gray-700"} p-6`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      <div
        className={`sticky top-14 z-40 p-4 ${
          theme === "light" ? "bg-white" : "bg-gray-700"
        }`}
      >
        {/* HEADER */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1
              className={`text-3xl font-bold  ${theme === "light" ? "text-gray-900" : "text-gray-200"}`}
            >
              {" "}
              {lang === "en" ? "Audit Report of Sell " : "የሽያጭ ኦዲት ሪፖርት"}
            </h1>
            <p
              className={`mt-1  ${theme === "light" ? "text-gray-500" : "text-gray-300"}`}
            >
              {lang == "en"
                ? "Sales, profit, refund & expiry analysis"
                : "ሽያጭ፣ ትርፍ፣ ተመላሽ ገንዘብ እና ጊዜው የማብቂያ ግዜ ትንታኔ"}
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              className={`w-full rounded-2xl border ${theme === "light" ? "border-gray-300" : "border-gray-400 text-gray-500"} py-2.5 pl-10 pr-4 outline-none`}
              placeholder={
                lang === "en"
                  ? 'Search product, batch, status "refund"...'
                  : 'በምርት፣ ባች፣ ሁኔታ... ይፈልጉ'
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* FILTER */}
        <div className="mb-6 flex justify-end gap-3">
          <div>
            <label
              className={`text-sm font-medium ${
                theme === "light" ? "text-gray-700" : "text-gray-300"
              }`}
            >
              {lang === "en" ? "From" : "ከ"}
            </label>
            <DatePickerInput
              valueEth={fromEth}
              label=""
              valueGregorian={fromDate}
              onSelectEth={setFromEth}
              onSelectGregorian={(value: string) => setFromDate(value)}
              displayEth={true}
            />
          </div>

          <div>
            <label
              className={`text-sm font-medium ${
                theme === "light" ? "text-gray-700" : "text-gray-300"
              }`}
            >
              {lang === "en" ? "To" : "እስከ"}
            </label>
            <DatePickerInput
              valueEth={toEth}
              label=""
              valueGregorian={toDate}
              onSelectEth={setToEth}
              onSelectGregorian={(value: string) => setToDate(value)}
              displayEth={true}
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={fetchData}
              className="bg-blue-600 hover:bg-blue-400 cursor-pointer text-white px-4 py-2 rounded-xl"
            >
              {lang === "en" ? "Apply" : "ያመልክቱ"}
            </button>
          </div>

          {/* RESET BUTTON */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setToDate("");
                setToDate("");

                setFromEth("");
                setToEth("");
                window.location.reload();
              }}
              className={`
      px-4 py-2 rounded-xl   cursor-pointer
      ${
        theme === "light"
          ? "bg-gray-200 hover:bg-gray-100"
          : "bg-gray-600 hover:bg-gray-400"
      }
    `}
            >
              {lang === "en" ? "Reset" : "ያጽዱ"}
            </button>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card
            title={lang === "en" ? "Sales" : "ሽያጭ"}
            value={`${summary.totalSales.toFixed(2)} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<Wallet />}
            theme={theme}
          />
          <Card
            title={`${lang === "en" ? "Profit" : "ትርፍ"}`}
            value={`${summary.totalProfit.toFixed(2)} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<TrendingUp />}
            theme={theme}
          />
          <Card
            title={`${lang === "en" ? "Refunded" : "ተመላሽ"}`}
            value={`${summary.totalRefunded.toFixed(2)} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<AlertTriangle />}
            theme={theme}
          />
          <Card
            title={`${lang === "en" ? "Qty" : "ብዛት"}`}
            value={summary.totalQty}
            icon={<Package />}
            theme={theme}
          />
          <Card
            title={`${lang === "en" ? "Expired (at sale)" : "ጊዜ ያለፈባቸው (በሽያጭ ወቅት)"}`}
            value={summary.expired}
            icon={<AlertTriangle />}
            theme={theme}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border overflow-x-auto">
        <div className="max-h-[70vh] overflow-y-auto">
          <table className="w-full text-sm">
            <thead
              className={`sticky top-0 z-30 ${
                theme === "light" ? "bg-gray-200" : "bg-gray-500"
              } shadow`}
            >
              <tr>
                <Th> {lang === "en" ? "SN" : "ተቁ"}</Th>
                <Th> {lang === "en" ? "Product" : "ምርት"}</Th>
                <Th>{lang === "en" ? "Batch" : "ባች"}</Th>
                <Th>{lang === "en" ? "Qty" : "ብዛት"}</Th>
                
                <Th>{lang === "en" ? "Cost" : "ወጪ"}</Th>
                <Th>{lang === "en" ? "Total" : "አጠቃላይ"}</Th>
                <Th>{lang === "en" ? "Profit" : "ትርፍ"}</Th>
                <Th>{lang === "en" ? "Status" : "ሁኔታ"}</Th>
                <Th>{lang === "en" ? "Refund" : "ተመላሽ"}</Th>
                <Th>{lang === "en" ? "Payment" : "ክፍያ"}</Th>
                <Th>{lang === "en" ? "Date" : "ቀን"}</Th>
                <Th>{lang === "en" ? "Expiry" : "የማብቂያ ጊዜ"}</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11} className="p-6 text-center">
                    {lang === "en" ? "Loading..." : "በመጫን ላይ ..."}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-6 text-center">
                    {lang === "en" ? "No data found" : "ምንም መረጃ አልተገኘም"}
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => {
                  const key = `${item.sale_id}-${item.dispensary_item_id ?? index}-${index}`;

                  return (
                    <tr
                      key={key}
                      className={`border hover:bg-amber-200 ${theme === "light" ? "bg-gray-50 border-gray-150" : "bg-gray-400  border-gray-300"}`}
                    >
                      <Td>{index + 1}</Td>
                      <Td>
                        <div className="font-semibold">{item.product_name}</div>
                        <div
                          className={`text-xs ${theme === "light" ? "text-gray-500" : "text-gray-200"}`}
                        >
                          <span className="font-semibold text-[14px]">
                            {item.trade_name || "-"}{" "}
                          </span>{" "}
                          | {item.drug_type} | {item.category} |{" "}
                          {item.dosage_form} | {item.pack_size}
                        </div>
                      </Td>

                      <Td>{item.batch_number}</Td>
                      <Td>{item.quantity}</Td>
                      
                      <Td>{num(item.cost_price).toFixed(2)}</Td>
                      <Td>{num(item.paid_amount).toFixed(2)}</Td>

                      <Td className="font-bold text-green-600">
                        {num(item.paid_amount - item.total_amount).toFixed(2)}
                      </Td>
                      <Td>{item.audit_flag}</Td>

                      <Td className="font-bold text-red-600">
                        {num(item.refunded_amount).toFixed(2)}{" "}
                        {lang === "en" ? "ETB" : "ብር"}
                      </Td>

                      <Td>{item.payment_type}</Td>
                      <Td>
                        {lang === "en"
                          ? new Date(item.sale_date).toLocaleDateString()
                          : formatEthiopianDateMDY(new Date(item.sale_date))}
                      </Td>

                      <Td>
                        <span
                          className={`px-2 py-1 rounded ${getExpiryColor(item.sale_date, item.expiry_date)}`}
                        >
                          {lang === "en"
                            ? new Date(item.expiry_date).toLocaleDateString()
                            : formatEthiopianDateMDY(
                                new Date(item.expiry_date),
                              )}
                        </span>
                      </Td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* UI COMPONENTS */
function Card({ title, value, icon, theme }: any) {
  return (
    <div
      className={`rounded-3xl border ${theme === "light" ? "bg-white" : "bg-gray-600"} p-5 shadow-sm`}
    >
      <div
        className={`mb-2 ${theme === "light" ? "text-gray-500" : "text-gray-400"}`}
      >
        {icon}
      </div>
      <div className="text-sm">{title}</div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}

function Th({ children }: any) {
  return <th className="p-3 text-left">{children}</th>;
}

function Td({ children }: any) {
  return <td className="p-3">{children}</td>;
}
