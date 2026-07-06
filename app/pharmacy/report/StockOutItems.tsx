"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { formatEthiopianDate } from "@/tools/constants";

type StockOutItem = {
  product_name: string;
  trade_name: string;
  dosage_form: string;
  drug_type: string;
  specification?: string;
  stock_out_date?: string;
};

export default function StockOutItems() {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const [data, setData] = useState<StockOutItem[]>([]);

  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/stockout/store")
      .then((res) => res.json())
      .then((res) => {
        const safeData = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : [];

        setData(safeData);
      });
    return () => controller.abort();
  }, []);

  if (data.length === 0) return null;

  return (
    <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-4 rounded-xl shadow-sm">
      {/* Header */}
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="text-red-500" size={20} />
          <h3 className="font-semibold text-red-700 dark:text-red-300">
            {lang === "en" ? "Out of Stock (Store)" : "ከመደብድ ያልቁ አይነቶች"}
          </h3>
        </div>

        <span className="text-sm text-gray-500">
          {" "}
          {lang === "en" ? `${data.length} items` : `አይነት ${data.length}`}
        </span>
      </div>

      {/* List */}
      {expanded && (
        <div className="mt-4 space-y-2">
          {data.map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center p-3 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div>
                <p className="font-medium text-gray-800 dark:text-gray-100">
                  {item.product_name}
                </p>

                <p className="text-sm text-gray-500">
                  {item.trade_name} • {item.dosage_form} • {item.drug_type}
                </p>

                {item.specification && (
                  <p className="text-xs text-gray-400">{item.specification}</p>
                )}
              </div>
              <div className="text-end">
                <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                  {lang === "en" ? "Out of Stock" : "ከመደብር ያለቀ"}
                </span>
                <p>
                  {item.stock_out_date
                    ? lang === "en"
                      ? new Date(item.stock_out_date).toLocaleDateString(
                          "en-GB",
                          {
                            year: "numeric",
                            month: "short",
                            day: "2-digit",
                          },
                        )
                      : formatEthiopianDate(new Date(item.stock_out_date))
                    : "-"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
