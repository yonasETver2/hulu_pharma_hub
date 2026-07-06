"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";

const dummyLowStock = [
  { name: "Paracetamol", qty: 3 },
  { name: "Vitamin C", qty: 2 },
  { name: "Cough Syrup", qty: 1 },
];

export default function LowStockWatcher() {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;
  const [lowStock] = useState(dummyLowStock);
  const [expanded, setExpanded] = useState(false);

  /* ✅ ordered state per row */
  const [orderedRows, setOrderedRows] = useState<Record<number, boolean>>({});

  const toggleOrder = (rowId: number) => {
    setOrderedRows((prev) => ({
      ...prev,
      [rowId]: !prev[rowId],
    }));
  };

  useEffect(() => {
    if (lowStock.length > 0) {
      toast.error(`⚠️ ${lowStock.length} ${lang === "en" ? "items are low in stock" : "እቃዎች በክምችት ዝቅተኛ ናቸው"}`);
    }
  }, [lowStock]);

  if (lowStock.length === 0) return null;

  return (
    <div className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 p-4 rounded-lg shadow-md transition-all duration-300">
      {/* Header */}
      <div
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="font-bold text-lg">
          {" "}
          {lang === "en" ? "Low Stock Alert" : "ዝቅተኛ ክምችት ማንቂያ"}
        </h3>

        <svg
          className={`w-6 h-6 transform transition-transform duration-300 ${
            expanded ? "rotate-180" : "rotate-0"
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>

      {/* Content */}
      {expanded && (
        <ul className="list-disc pl-5  space-y-1">
          {lowStock.map((item, idx) => (
            <li key={idx} className="flex justify-between items-center">
              <p>
                {item.name} – {lang === "en" ? "Only" : "ብቻ"} {item.qty}{" "}
                {lang === "en" ? "left" : "ቀሪ"}
              </p>

             
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
