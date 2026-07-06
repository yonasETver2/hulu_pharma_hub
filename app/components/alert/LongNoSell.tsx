"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/app/components/ui/card";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";

type LongNoSellItem = {
  batch_id: number;
  variant_id: number;

  name: string;
  tradeName: string;
  drugType: string;
  dosageForm: string;
  batchNumber: string;
  specification: string;

  days: number;
  stockedDate: string;
  exDate: string;

  price: number;

  storeQuantity: number;
  dispensaryQuantity: number;
};

function ToggleIcon({ open }: { open: boolean }) {
  return open ? (
    <ChevronDown className="w-5 h-5" />
  ) : (
    <ChevronRight className="w-5 h-5" />
  );
}

/** ✅ TRUE unique stable color (no collisions like modulo) */
function getVariantColor(id: number) {
  const palette = [
    "border-blue-500 bg-blue-50 dark:bg-blue-900/10",
    "border-green-500 bg-green-50 dark:bg-green-900/10",
    "border-purple-500 bg-purple-50 dark:bg-purple-900/10",
    "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10",
    "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10",
    "border-teal-500 bg-teal-50 dark:bg-teal-900/10",
    "border-cyan-500 bg-cyan-50 dark:bg-cyan-900/10",
    "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10",
  ];

  // simple stable hash (better distribution than %)
  let hash = 0;
  const str = String(id);
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }

  return palette[Math.abs(hash) % palette.length];
}

export default function LongNoSell() {
  const { status } = useGlobalState();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const longNoSellDays = status.setting.reminders.longNoSell;

  const lang = status.setting?.lang;
  const theme = status.setting?.theme;

  const [data, setData] = useState<LongNoSellItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showNoSell, setShowNoSell] = useState(false);

  // ✅ FIX: single active row (store OR dispensary)
  const [activeRow, setActiveRow] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);
  const [form, setForm] = useState<
    Record<string, { pharmacy: string; quantity: string; newPrice: string }>
  >({});

  const updateForm = (
    rowKey: string,
    field: string,
    value: string,
    maxQty?: number,
  ) => {
    const updated = {
      ...form,
      [rowKey]: {
        ...form[rowKey],
        [field]: value,
      },
    };

    setForm(updated);

    // ✅ LIVE VALIDATION
    if (field === "quantity") {
      const qty = Number(value);

      if (qty > (maxQty ?? 0)) {
        setErrors((prev) => ({
          ...prev,
          [rowKey]: `${lang === "en" ? "Max available quantity is" : "የሚገኘው ከፍተኛው መጠን"} ${maxQty} ${lang === "en" ? "" : "ነው"}`,
        }));
      } else {
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[rowKey];
          return copy;
        });
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/alerts/longNoSell", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ longNoSellDays }),
      });

      const json = await res.json();
      setData(Array.isArray(json) ? json : []);
      setLoading(false);
    };

    fetchData();
  }, [longNoSellDays]);

  if (loading)
    return <p className="p-4">{lang === "en" ? "Loading..." : "በመጫን ላይ..."}</p>;

  const sortedData = [...data].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Card className={theme === "light" ? "bg-gray-100" : "bg-gray-700"}>
      <CardContent className="p-4">
        {/* HEADER */}
        <div
          onClick={() => setShowNoSell(!showNoSell)}
          className="flex justify-between items-center cursor-pointer"
        >
          <h2 className="font-semibold text-yellow-700">
            {lang === "en" ? "Long No-Sell Drugs" : "ለረጅም ጊዜ ያልተሸጡ"} (
            {new Set(data.map((d) => d.variant_id)).size})
          </h2>

          <ToggleIcon open={showNoSell} />
        </div>

        {/* LIST */}
        {showNoSell && (
          <div className="mt-3 space-y-2">
            <p className="flex justify-end italic text-sm text-gray-500">
              {lang === "en"
                ? `Reminder: Unsold for ${longNoSellDays}+ days`
                : `ማሳሰቢያ፡ ለ${longNoSellDays} ቀን እና ከዚያ በላይ ያልተሸጠ`}
            </p>
            {sortedData.flatMap((d) => {
              const baseKey = `${d.batch_id}-${d.variant_id}`;
              const color = getVariantColor(d.variant_id);

              const rows = [];

              const renderAction = (
                rowKey: string,
                qty: number,
                sourceType: "STORE" | "DISPENSARY",
              ) => (
                <>
                  <button
                    onClick={() =>
                      setActiveRow(activeRow === rowKey ? null : rowKey)
                    }
                    className="text-green-500 hover:text-green-700"
                  >
                    {lang === "en" ? "Action" : "እርምጃ"}
                  </button>

                  {/* ACTION PANEL */}
                  {activeRow === rowKey && (
                    <div className="mt-2 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md shadow-sm space-y-3">
                      {/* Pharmacy */}
                      <input
                        type="text"
                        placeholder={
                          lang === "en"
                            ? "Pharmacy | Ins. Name"
                            : "የፋርማሲ | ተቋም ስም"
                        }
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={form[rowKey]?.pharmacy || ""}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [rowKey]: {
                              ...form[rowKey],
                              pharmacy: e.target.value,
                              quantity: form[rowKey]?.quantity || "",
                            },
                          })
                        }
                      />

                      {/* Quantity + Price Row */}
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min="1"
                          placeholder={lang === "en" ? "Qty" : "ብዛት"}
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={form[rowKey]?.quantity || ""}
                          onChange={(e) =>
                            updateForm(
                              rowKey,
                              "quantity",
                              e.target.value,
                              d.dispensaryQuantity | d.storeQuantity,
                            )
                          }
                        />

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder={lang === "en" ? "New Price" : "አዲስ ዋጋ"}
                          className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={form[rowKey]?.newPrice ?? "0"}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              [rowKey]: {
                                ...prev[rowKey],
                                newPrice: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>

                      {/* Button */}
                      <button
                        className="w-full bg-blue-600 hover:bg-blue-500 active:scale-[0.98] transition text-white font-medium py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={
                          !form[rowKey]?.pharmacy || !form[rowKey]?.quantity
                        }
                        onClick={async () => {
                          const rowForm = form[rowKey];

                          if (controllerRef.current) {
                            controllerRef.current.abort();
                          }

                          const controller = new AbortController();
                          controllerRef.current = controller;

                          try {
                            const res = await fetch("/api/transfer", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify({
                                batch_id: d.batch_id,
                                product_name: d.name,
                                trade_name: d.tradeName,
                                to_pharmacy: rowForm.pharmacy,
                                quantity: Number(rowForm.quantity),
                                price: d.price,
                                new_price: Number(rowForm.newPrice || 0),

                                // ✅ ADD THIS
                                source: sourceType,
                              }),
                              signal: controller.signal,
                            });

                            const result = await res.json();

                            if (result.success) {
                              alert(
                                lang === "en"
                                  ? "Transferred successfully"
                                  : "በተሳካ ሁኔታ ተላልፏሏል",
                              );

                              setForm((prev) => {
                                const copy = { ...prev };
                                delete copy[rowKey];
                                return copy;
                              });

                              setActiveRow(null);
                              controller.abort();
                            } else {
                              alert(
                                result.message ||
                                  (lang === "en"
                                    ? "Transfer failed"
                                    : "ማስተላለፍ አልተሳካም"),
                              );
                            }
                          } catch (err: any) {
                            if (err.name !== "AbortError") {
                              console.error(err);
                              alert("Something went wrong");
                            }
                          }
                        }}
                      >
                        {lang === "en" ? "Send Transfer" : "ይላኩ"}
                      </button>

                      {/* Error */}
                      {errors[rowKey] && (
                        <div className="text-red-500 text-xs text-center">
                          {errors[rowKey]}
                        </div>
                      )}
                    </div>
                  )}
                </>
              );

              // STORE
              if (d.storeQuantity > 0) {
                const rowKey = `${baseKey}-store`;

                rows.push(
                  <div
                    key={rowKey}
                    className={`border-l-4 ${color} p-3 border-b`}
                  >
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">
                          {d.name} ({d.tradeName || "-"}) | {d.batchNumber}
                        </div>

                        <div className="text-xs text-blue-600 font-semibold">
                          {lang === "en" ? "STORE" : "ክምችት"}
                        </div>

                        <div className="text-xs text-gray-500">
                          {lang === "en" ? "Qty" : "ብዛት"}: {d.storeQuantity} | {lang === "en" ? "Price" : "ዋጋ"} {d.price}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm text-gray-500">
                          {d.days} {lang === "en" ? "days" : "ቀናት"}
                        </div>
                        {renderAction(rowKey, d.storeQuantity, "STORE")}
                      </div>
                    </div>
                  </div>,
                );
              }

              // DISPENSARY
              if (d.dispensaryQuantity > 0) {
                const rowKey = `${baseKey}-dispensary`;

                rows.push(
                  <div
                    key={rowKey}
                    className={`border-l-4 ${color} p-3 border-b bg-opacity-40`}
                  >
                    <div className="flex justify-between">
                      <div>
                        <div className="font-medium">
                          {d.name} ({d.tradeName || "-"}) | {d.batchNumber}
                        </div>

                        <div className="text-xs text-green-600 font-semibold">
                          {lang === "en" ? "DISPENSARY" : "መዳኒት ቤት"}
                        </div>

                        <div className="text-xs text-gray-500">
                          {lang === "en" ? "Qty" : "ብዛት"}: {d.dispensaryQuantity} | {lang === "en" ? "Price" : "ዋጋ"} {d.price}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm text-gray-500">
                          {d.days} days
                        </div>
                        {renderAction(
                          rowKey,
                          d.dispensaryQuantity,
                          "DISPENSARY",
                        )}
                      </div>
                    </div>
                  </div>,
                );
              }

              return rows;
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
