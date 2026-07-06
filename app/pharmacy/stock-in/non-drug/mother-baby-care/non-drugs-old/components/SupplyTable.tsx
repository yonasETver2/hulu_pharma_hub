"use client";

import { useState } from "react";
import StockInForm from "./StockForm";
import React from "react";
import { useRouter } from "next/navigation";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Supply } from "../../../types";



interface Props {
  supplies: Supply[];
}

export default function SupplyTable({ supplies }: Props) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const router = useRouter();
  const [expandedDrugId, setExpandedDrugId] = useState<string | null>(null);
  const [availableMap, setAvailableMap] = useState<Record<string, number>>({});

  const goToEditPage = (supply: any) => {
    if (!supply.batch_number) return;
    router.push(
      `./mother-baby-care/non-drugs-edit?batch=${supply.batch_number}`,
    );
  };

  return (
    <div className="relative overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-gray-200 text-gray-700">
          <tr>
            <th className="border p-2 text-left ">#</th>
            <th className="border p-2 text-left">
              {" "}
              {lang === "en" ? "Item Name" : "የአይነት ስም"}
            </th>
            <th className="border p-2 text-left">
              {" "}
              {lang === "en" ? "Brand" : "የምርት ስም"}
            </th>
            <th className="border p-2 text-left">
              {" "}
              {lang === "en" ? "Category" : "ምድብ"}
            </th>
            <th className="border p-2 text-left">
              {lang === "en" ? "Specification" : "ዝርዝር"}
            </th>
            <th className="border p-2 text-center">
              {" "}
              {lang === "en" ? "Actions" : "እርምጃ"}
            </th>
          </tr>
        </thead>

        <tbody>
          {supplies.map((s, i) => (
            <React.Fragment key={s.id + "-" + i}>
              <tr className={i % 2 === 0 ? "bg-[#ddddffe8]" : "bg-[#bbffbbb6]"}>
                <td className="border p-2 font-medium text-gray-600">
                  {i + 1}
                </td>
                <td className="border p-2">{s.itemName}</td>
                <td className="border p-2">{s.brandName}</td>
                <td className="border p-2">{s.category}</td>
                <td className="border p-2">{s.specification}</td>

                <td className="border p-0">
                  <div className="grid grid-cols-2">
                    <button
                      className="cursor-pointer w-full border-r bg-yellow-500 py-2 text-white hover:bg-yellow-600 transition"
                      onClick={() => goToEditPage(s)}
                    >
                      <div className="flex justify-center items-center space-x-1">
                        <span className="text-[10px] sm:text-base leading-none">
                          <svg
                            className="w-3 h-5 sm:w-5 sm:h-5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path
                              d="M16.862 3.487a1.875 1.875 0 012.651 2.651L8.25 17.401l-4.5 1.125
                 1.125-4.5L16.862 3.487z"
                            />
                          </svg>
                        </span>

                        <span className="hidden sm:inline">
                          {" "}
                          {lang === "en" ? "Edit" : "አርተዕ"}
                        </span>
                      </div>
                    </button>
                    <button
                      className="cursor-pointer w-full bg-green-600 py-2 text-white hover:bg-green-700 transition"
                      onClick={async () => {
                        const key = `${s.batch_id}-${i}`;

                        if (expandedDrugId === key) {
                          setExpandedDrugId(null);
                          return;
                        }

                        setExpandedDrugId(key);

                        // ✅ fetch available stock
                        try {
                          const res = await fetch("/api/getAvailableStock", {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                               variantId: s.variant_id,
                            }),
                          });

                          const data = await res.json();

                          setAvailableMap((prev) => ({
                            ...prev,
                            [key]: data.available || 0,
                          }));
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                    >
                      <div className="flex justify-center items-center">
                        <span className="text-[10px] sm:text-base leading-none">
                          <svg
                            className="w-3 h-5 sm:w-5 sm:h-5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path
                              d="M12 5v14m7-7H5"
                              stroke="currentColor"
                              strokeWidth="2"
                            />
                          </svg>
                        </span>
                        <span className="hidden sm:inline">
                          {" "}
                          {lang === "en" ? "Stock" : "መደብር"}
                        </span>
                      </div>
                    </button>
                  </div>
                </td>
              </tr>

              {/* Inline StockForm row with slide animation */}
              <tr>
                <td colSpan={7} className="p-0 border-0">
                  <div
                    className={`transition-all duration-300 overflow-hidden ${
                      expandedDrugId === `${s.batch_id}-${i}`
                        ? "max-h-[2000px] p-4"
                        : "max-h-0 p-0"
                    }`}
                  >
                    {expandedDrugId === `${s.batch_id}-${i}` && (
                      <div
                        className={`${status.setting?.theme === "light" ? "bg-white" : "bg-gray-700"} shadow rounded-lg`}
                      >
                        {/* Make StockForm header sticky inside its container */}
                        <div className="max-h-[500px] overflow-y-auto">
                          <div
                            className={`sticky top-0 ${status.setting?.theme === "light" ? "bg-white" : "bg-gray-700"} z-10 px-6 py-2 border-b`}
                          >
                            {/* StockForm Header */}
                            <div className="flex justify-between items-center">
                              <div>
                                <h2 className="text-lg font-semibold">
                                  {lang === "en" ? "Add Stock" : "ወደ መደብር ይጨምሩ"}
                                </h2>
                                <p className="italic font-semibold">
                                  {`${
                                    lang === "en" ? "Available:" : "በመደብር ያለ፡ "
                                  } ${availableMap[`${s.batch_id}-${i}`] ?? "..."}`}
                                  
                                </p>
                              </div>
                              <div className="text-center">
                                <h2 className="text-md font-semibold">
                                  {s.brandName}
                                </h2>
                                <p className="italic font-semibold">
                                  {s.category}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* StockForm fields */}
                          <StockInForm
                            itemName={s.itemName}
                            drugTrade={s.brandName}
                            onClose={() => setExpandedDrugId(null)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
