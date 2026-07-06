"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  Wallet,
  Search,
  CalendarDays,
} from "lucide-react";
import { use } from "framer-motion/client";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DatePickerInput from "../common-components/DatePickerInput";
import { formatEthiopianDateMDY } from "@/tools/constants";
import SideMenu from "@/app/components/menu/SideMenu";

type AuditRow = {
  report_id: number;
  request_id: string;

  created_at: string;
  verified_at: string;

  status: string;
  location: string;

  dispatch_item_id: number;
  dispatched_quantity: number;

  product_id: number;
  product_name: string;
  category: string;
  item_type: string;
  non_drug_type: string;

  variant_id: number;
  drug_type: string;
  dosage_form: string;
  pack_size: string;
  other_note: string;

  trade_name: string;

  batch_id: number;
  batch_number: string;
  expiry_date: string;

  price_per_pack: number;
  packing: string;
  stocked_date: string;

  profit_percent: number;

  estimated_selling_price: number;
  total_cost_value: number;
  estimated_total_revenue: number;
  estimated_profit: number;

  days_in_store_before_dispatch: number;

  storeman_name: string;
  worker_name: string;
  verified_by_name: string;
  created_by_name: string;

  supplier_name: string;

  days_to_expiry: number;
  expiry_status: "SAFE" | "NEAR_EXPIRY" | "EXPIRED";

  audit_flag:
    | "NORMAL"
    | "HIGH_QUANTITY"
    | "EXPIRED_DISPATCH"
    | "LONG_STORE_DURATION";
};

export default function DispatchAuditPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;
  const [data, setData] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);

  // ✅ DATE RANGE
  const [dateRange, setDateRange] = useState({
    from: "",
    to: "",
  });

  useEffect(() => {
    fetchAudit();
  }, []);

  const fetchAudit = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/report/dispatchAudit");
      const json = await res.json();

      setData(json.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const searchText = `
        ${item.product_name}
        ${item.trade_name}
        ${item.batch_number}
        ${item.supplier_name}
        ${item.expiry_status}
        ${item.audit_flag}
        ${item.days_to_expiry}
      `
        .toLowerCase()
        .trim();

      const matchesSearch = searchText.includes(search.toLowerCase());

      // ✅ DATE RANGE LOGIC (dispatch OR verified)
      const matchesDate =
        !dateRange.from && !dateRange.to
          ? true
          : (() => {
              const from = dateRange.from ? new Date(dateRange.from) : null;

              const to = dateRange.to ? new Date(dateRange.to) : null;

              const dispatchDate = new Date(item.created_at);
              const verifiedDate = item.verified_at
                ? new Date(item.verified_at)
                : null;

              const inRange = (date: Date | null) => {
                if (!date) return false;

                if (from && date < from) return false;

                if (to) {
                  const end = new Date(to);
                  end.setHours(23, 59, 59, 999);
                  if (date > end) return false;
                }

                return true;
              };

              return inRange(dispatchDate) || inRange(verifiedDate);
            })();

      return matchesSearch && matchesDate;
    });
  }, [data, search, dateRange]);

  const summary = useMemo(() => {
    const totalCost = filteredData.reduce(
      (acc, item) => acc + Number(item.total_cost_value || 0),
      0,
    );

    const totalRevenue = filteredData.reduce(
      (acc, item) => acc + Number(item.estimated_total_revenue || 0),
      0,
    );

    const totalProfit = filteredData.reduce(
      (acc, item) => acc + Number(item.estimated_profit || 0),
      0,
    );

    const nearExpiry = filteredData.filter(
      (item) => item.expiry_status === "NEAR_EXPIRY",
    ).length;

    return {
      totalDispatch: filteredData.length,
      totalCost,
      totalRevenue,
      totalProfit,
      nearExpiry,
    };
  }, [filteredData]);

  const getExpiryColor = (status: string) => {
    switch (status) {
      case "SAFE":
        return "bg-green-100 text-green-700";
      case "NEAR_EXPIRY":
        return "bg-yellow-100 text-yellow-700";
      case "EXPIRED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getAuditColor = (flag: string) => {
    switch (flag) {
      case "HIGH_QUANTITY":
        return "bg-orange-100 text-orange-700";
      case "LONG_STORE_DURATION":
        return "bg-purple-100 text-purple-700";
      case "EXPIRED_DISPATCH":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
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
        <div className="mb-2 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1
              className={`text-3xl font-bold  ${theme === "light" ? "text-gray-900" : "text-gray-200"}`}
            >
              {lang === "en" ? "Dispatch Audit Report" : "የመላኪያ ኦዲት ሪፖርት"}
            </h1>

            <p
              className={`mt-1  ${theme === "light" ? "text-gray-500" : "text-gray-300"}`}
            >
              {lang === "en"
                ? "Inventory audit, profitability, expiry, and stock movement"
                : "የእቃ ዝርዝር ኦዲት፣ ትርፋማነት፣ የአገልግሎት ጊዜው የሚያበቃበት እና የክምችት እንቅስቃሴ"}
            </p>
          </div>

          {/* DATE RANGE */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            {/* DATE RANGE */}
            <div className="flex gap-2 items-end flex-wrap">
              <div className="flex flex-wrap gap-4">
                {/* FROM DATE */}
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
                    valueGregorian={dateRange.from}
                    onSelectEth={setFromEth}
                    onSelectGregorian={(value: string) =>
                      setDateRange((p) => ({
                        ...p,
                        from: value,
                      }))
                    }
                    displayEth={true}
                  />
                </div>

                {/* TO DATE */}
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
                    valueGregorian={dateRange.to}
                    onSelectEth={setToEth}
                    onSelectGregorian={(value: string) =>
                      setDateRange((p) => ({
                        ...p,
                        to: value,
                      }))
                    }
                    displayEth={true}
                  />
                </div>
              </div>

              {/* RESET BUTTON */}
              <button
                onClick={() => {
                  setDateRange({
                    from: "",
                    to: "",
                  });

                  setFromEth("");
                  setToEth("");
                }}
                className={`
      px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer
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
        </div>

        {/* SEARCH */}
        <div className="flex justify-end">
          <div className="relative w-full md:w-80 mb-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder={
                lang === "en"
                  ? "Search product, batch, supplier..."
                  : "በምርት፣ ባች፣ አቅራቢ... ይፈልጉ"
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full rounded-2xl border ${theme === "light" ? "border-gray-300" : "border-gray-400 text-gray-500"} py-2.5 pl-10 pr-4 outline-none`}
            />
          </div>
        </div>

        {/* SUMMARY */}
        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            title={lang === "en" ? "Total Dispatch" : "ጠቅላላ የተላከ"}
            value={summary.totalDispatch}
            icon={<Package />}
            theme={theme}
          />
          <SummaryCard
            title={lang === "en" ? "Cost" : "ወጪ"}
            value={`${summary.totalCost.toLocaleString()} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<Wallet />}
            theme={theme}
          />
          <SummaryCard
            title={lang === "en" ? "Revenue" : "ገቢ"}
            value={`${summary.totalRevenue.toLocaleString()} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<TrendingUp />}
            theme={theme}
          />
          <SummaryCard
            title={lang === "en" ? "Profit" : "ትርፍ"}
            value={`${summary.totalProfit.toLocaleString()} ${lang === "en" ? "ETB" : "ብር"}`}
            icon={<TrendingUp />}
            theme={theme}
          />
          <SummaryCard
            title={lang === "en" ? "Near Expiry" : "የሚያበቃበት ጊዜ የተቃረበ"}
            value={summary.nearExpiry}
            icon={<AlertTriangle />}
            theme={theme}
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-3xl border bg-white shadow-sm">
        <div className="max-h-[70vh] overflow-y-auto">
          <table className="min-w-full text-sm">
            <thead
              className={`sticky top-0 z-30 ${
                theme === "light" ? "bg-gray-200" : "bg-gray-500"
              } shadow`}
            >
              <tr>
                <Th>{lang === "en" ? "SN" : "ተቁ"}</Th>
                <Th>{lang === "en" ? "Product" : "ምርት"}</Th>
                <Th>{lang === "en" ? "Batch" : "ባች"}</Th>
                <Th>{lang === "en" ? "Qty" : "ብዛት"}</Th>
                <Th>{lang === "en" ? "Expiry" : "የማብቂያ ጊዜ"}</Th>
                <Th>{lang === "en" ? "Audit" : "ኦዲት"}</Th>
                <Th>{lang === "en" ? "Supplier" : "አቅራቢ"}</Th>
                <Th>{lang === "en" ? "Dispatch" : "የተላከበት"}</Th>
                <Th>{lang === "en" ? "Verified" : "የተረጋገጠበት"}</Th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    {lang === "en" ? "Loading..." : "በመጫን ላይ ..."}
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    {lang === "en" ? "No data found" : "ምንም መረጃ አልተገኘም"}
                  </td>
                </tr>
              ) : (
                filteredData.map((item, i) => (
                  <tr
                    key={item.dispatch_item_id}
                    className={`border hover:bg-amber-200 ${theme === "light" ? "bg-gray-50 border-gray-150" : "bg-gray-400  border-gray-300"}`}
                  >
                    <Td>{i+1}</Td>
                    <Td>
                      <div>
                       
                        <div className="font-semibold text-gray-900">
                          {item.product_name}
                        </div>

                        <div
                          className={`text-xs ${theme === "light" ? "text-gray-500" : "text-gray-200"}`}
                        >
                          <span className="font-semibold text-[14px]">
                            {item.trade_name || "-"}{" "}
                          </span>{" "}
                          | {item.drug_type} | {item.category} |{" "}
                          {item.dosage_form} | {item.pack_size}
                        </div>
                      </div>
                    </Td>
                    <Td>{item.batch_number}</Td>
                    <Td>{item.dispatched_quantity}</Td>

                    <Td>
                      <div className="flex flex-col">
                        <span
                          className={`px-2 py-1 rounded text-xs ${getExpiryColor(
                            item.expiry_status,
                          )}`}
                        >
                          {item.expiry_status}
                        </span>
                        <p className="flex justify-end ">
                          <span
                            className={`text-xs   ${theme === "light" ? "text-gray-500" : "text-gray-200"}`}
                          >
                            {item.days_to_expiry}{" "}
                            {lang === "en" ? "days" : "ቀናት"}
                          </span>
                        </p>
                      </div>
                    </Td>

                    <Td>
                      <span
                        className={`px-2 py-1 rounded text-xs ${getAuditColor(
                          item.audit_flag,
                        )}`}
                      >
                        {item.audit_flag}
                      </span>
                    </Td>

                    <Td>{item.supplier_name}</Td>

                    <Td>
                      {lang === "en"
                        ? new Date(item.created_at).toLocaleDateString()
                        : formatEthiopianDateMDY(new Date(item.created_at))}
                    </Td>

                    <Td>
                      {lang === "en"
                        ? item.verified_at
                          ? new Date(item.verified_at).toLocaleDateString()
                          : "-"
                        : formatEthiopianDateMDY(new Date(item.verified_at))}
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ===== UI COMPONENTS ===== */

function SummaryCard({ title, value, icon, theme }: any) {
  return (
    <div
      className={`rounded-3xl border ${theme === "light" ? "bg-white" : "bg-gray-600"} p-5 shadow-sm`}
    >
      <div
        className={`mb-2 ${theme === "light" ? "text-gray-500" : "text-gray-400"}`}
      >
        {icon}
      </div>
      <h3 className="text-sm">{title}</h3>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}

function Th({ children }: any) {
  return <th className="px-4 py-3 text-left font-semibold">{children}</th>;
}

function Td({ children }: any) {
  return <td className="px-4 py-3">{children}</td>;
}
