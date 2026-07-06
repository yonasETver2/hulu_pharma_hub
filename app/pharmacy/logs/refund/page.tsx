"use client";

import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useState } from "react";
import { formatEthDateTime } from "@/tools/constants";

type RefundItem = {
  refund_id: number;
  sale_id: number;
  amount: number;
  profit_percent: number;
  reason: string;
  refund_date: string;
  refunded_by_name: string;

  product_name: string;
  trade_name: string;
  dosage_form: string;
  product_type: string;
  specification: string;
  refunded_quantity: number;
};

export default function RefundPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [data, setData] = useState<RefundItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);

    try {
      const res = await fetch("/api/logs/refund");
      const json = await res.json();

      setData(json.data || []);
    } catch (err) {
      console.error("Refund fetch error:", err);
      setData([]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div
      className={`p-6 min-h-screen ${
        theme === "light" ? "bg-gray-50" : "bg-black"
      }`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />

      {/* HEADER */}
      <div
        className={`sticky top-14 z-40 p-4 shadow-md ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        <h1
          className={`text-2xl font-bold ${
            theme === "light" ? "text-gray-800" : "text-gray-200"
          }`}
        >
          {lang === "en" ? "Refund Logs" : "የተመለሱ ሽያጮች መዝግብ"}
        </h1>

        <p className="text-sm text-gray-500">
          {lang === "en"
            ? "All refunded sales and stock returns"
            : "ሁሉንም የተመለሱ ሽያጮች እና የተመለሱ ክምችቶች"}
        </p>
      </div>

      {/* TABLE */}
      <div
        className={`rounded-xl shadow border overflow-hidden ${
          theme === "light" ? "bg-white" : "bg-gray-800"
        }`}
      >
        {loading ? (
          <div className="p-4 text-gray-500">
            {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
          </div>
        ) : (
          <div className="max-h-[70vh] overflow-y-auto">
            <table className="w-full text-sm">
              {/* HEADER */}
              <thead
                className={`sticky top-0 z-20 ${
                  theme === "light" ? "bg-gray-100" : "bg-gray-900"
                }`}
              >
                <tr className="text-xs font-semibold uppercase tracking-wide">
                  <th className="p-3 text-left">#</th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Product" : "ምርት"}
                  </th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Amount" : "መጠን ዋጋ"}
                  </th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Qty" : "ብዛት"}
                  </th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Reason" : "ምክንያት"}
                  </th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Refunded By" : "ያመለሰ"}
                  </th>

                  <th className="p-3 text-left">
                    {lang === "en" ? "Date" : "ቀን"}
                  </th>
                </tr>
              </thead>

              {/* BODY */}
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center p-6 text-gray-500">
                      {lang === "en" ? "No refund records" : "ምንም መዝገብ የለም"}
                    </td>
                  </tr>
                ) : (
                  data.map((r, i) => (
                    <tr
                      key={r.refund_id}
                      className={`border-t text-sm ${
                        theme === "light"
                          ? "hover:bg-gray-50"
                          : "hover:bg-gray-700"
                      }`}
                    >
                      <td className="p-3 font-medium">{i + 1}</td>

                      {/* PRODUCT INFO */}
                      <td className="p-3">
                        <div className="font-medium">{r.product_name}</div>

                        <div className="text-xs text-gray-400">
                          {r.trade_name} | {r.product_type} {r.dosage_form}{" "}
                          {r.specification}
                        </div>
                      </td>

                      <td className="p-3 text-red-500 font-semibold">
                        {(
                          Number(r.amount) +
                          Number(r.amount) * (Number(r.profit_percent) / 100)
                        ).toFixed(2)}
                      </td>

                      <td className="p-3">{r.refunded_quantity}</td>

                      <td className="p-3">{r.reason || "N/A"}</td>

                      <td className="p-3">{r.refunded_by_name || "-"}</td>

                      <td className="p-3 text-xs">
                        {lang === "en"
                          ? new Date(r.refund_date).toLocaleString()
                          : formatEthDateTime(r.refund_date)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
