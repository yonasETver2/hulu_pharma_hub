"use client";

import { useEffect, useState } from "react";
import { Trash2, ChevronDown } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { formatEthiopianDate } from "@/tools/constants";

type ExpiredItem = {
  location: string;
  product_name: string;
  trade_name: string;
  drug_type: string;
  dosage_form: string;
  specification: string;
  batch_id: number;
  batch_number: string;
  expiry_date: string;
  total_quantity: number;
  loss_value: number;
  expiry_status: string;
};

export default function ExpiredStockUI() {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const [data, setData] = useState<ExpiredItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const [expanded, setExpanded] = useState({
    STORE: false,
    DISPENSARY: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/expired/get")
      .then((r) => r.json())
      .then((res) => {
        const safeData = (res || []).map((item: any) => ({
          ...item,
          total_quantity: Number(item.total_quantity ?? 0),
          loss_value: Number(item.loss_value ?? 0),
        }));

        setData(safeData);
        setLoading(false);
      });
      return () => controller.abort();
  }, []);

  const removeBatch = async (batch_id: number, location: string) => {
    const controller = new AbortController();
    const key = `${location}-${batch_id}`;

    try {
      setRemovingId(key);

      await fetch("/api/expired/remove", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          batch_id,
          location,
          user_id: 1,
        }),
      });

      // remove only that row
      setData((prev) =>
        prev.filter(
          (i) => !(i.batch_id === batch_id && i.location === location),
        ),
      );
    } catch (err) {
      console.error( lang === "en" ? "Remove failed" : "ማስወገድ አልተሳካም", err);
    } finally {
      setRemovingId(null);
    }
    return () => controller.abort();
  };

  if (loading)
    return (
      <p className="p-4">
        {lang === "en"
          ? "Loading expired items..."
          : "ጊዜያቸው ያለፈባቸውን እቃዎች በመጫን ላይ..."}
      </p>
    );

  if (data.length === 0) {
    return (
      <div className="p-4 text-green-600 font-medium">
        {lang === "en" ? "No expired stock" : "ምንም ጊዜ ያለፈበት ክምችት የለም"}🎉
      </div>
    );
  }

  // ✅ GROUP DATA
  const grouped = {
    STORE: data.filter((d) => d.location === "STORE"),
    DISPENSARY: data.filter((d) => d.location === "DISPENSARY"),
  };

  const totalCount = data.length;

  const locationLabel: Record<string, { en: string; am: string }> = {
    STORE: {
      en: "Store",
      am: "መደብር",
    },
    DISPENSARY: {
      en: "Dispensary",
      am: "መድሀኒት ቤት",
    },
  };

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "-";

    const d = new Date(date);
    if (isNaN(d.getTime())) return "-";

    return d.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  return (
    <div className="p-4 space-y-4">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-red-600">
          {lang === "en" ? "Expired Stock Report" : "ጊዜው ያለፈበት የክምችት ሪፖርት"}
        </h1>

        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
          {totalCount} {lang === "en" ? "items" : "አይነት"}
        </span>
      </div>

      {/* LOCATION SECTIONS */}
      {["STORE", "DISPENSARY"].map((loc) => {
        const items = grouped[loc as "STORE" | "DISPENSARY"];

        if (items.length === 0) return null;

        //total loss per location
        const totalLoss = items.reduce((sum, item) => {
          const loss = Number(item.loss_value) || 0;
          const qty = Number(item.total_quantity) || 0;
          return sum + loss * qty;
        }, 0);

        return (
          <div
            key={loc}
            className="border rounded-xl bg-white dark:bg-gray-900 shadow-sm"
          >
            {/* SECTION HEADER */}
            <div
              onClick={() =>
                setExpanded((prev) => ({
                  ...prev,
                  [loc]: !prev[loc as "STORE" | "DISPENSARY"],
                }))
              }
              className="flex justify-between items-center p-4 cursor-pointer border-b"
            >
              <div className="flex items-center gap-2">
                <ChevronDown
                  className={`transition-transform ${
                    expanded[loc as "STORE" | "DISPENSARY"] ? "rotate-180" : ""
                  }`}
                />

                <h2 className="font-semibold text-gray-800 dark:text-gray-100">
                  {locationLabel[loc][lang === "en" ? "en" : "am"]}
                </h2>
              </div>

              <span className="text-sm text-gray-500">
                {items.length} {lang === "en" ? "items" : "አይነት"}
              </span>
            </div>

            {/* ITEMS */}
            {expanded[loc as "STORE" | "DISPENSARY"] && (
              // total loss
              <div className="divide-y">
                <div className="flex justify-end mt-4  pt-1 pr-3">
                  <p className="text-md font-semibold italic text-red-600">
                    {lang === "en" ? "Total Loss: " : "አጠቃላይ ኪሳራ: "}
                    <span className="font-bold underline">
                      {totalLoss.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                    </span>
                    {lang === "en" ? "ETB" : "ብር"}
                  </p>
                </div>
                {items.map((item) => {
                  const key = `${item.location}-${item.batch_id}`;

                  return (
                    <div
                      key={key}
                      className="p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      {/* LEFT */}
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-gray-100">
                          {item.product_name} ({item.trade_name})
                        </p>

                        <p className="text-sm text-gray-500">
                          {item.drug_type} • {item.dosage_form || "-"}
                        </p>

                        <p className="text-xs text-gray-400">
                          {lang === "en" ? "Batch" : "ባች"}: {item.batch_number}{" "}
                          | {lang === "en" ? "Exp" : "መበላሻ"}:{" "}
                          {lang === "en"
                            ? formatDate(item.expiry_date)
                            : formatEthiopianDate(new Date(item.expiry_date))}
                        </p>

                        <p className="text-sm mt-1">
                          {lang === "en" ? "Qty:" : "ብዛት"}:{" "}
                          <b>{item.total_quantity}</b> |{" "}
                          {lang === "en" ? "Loss:" : "ኪሳራ"}{" "}
                          <span className="text-red-500 font-semibold">
                            {(
                              item.loss_value * item.total_quantity
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                            {lang === "en" ? "ETB" : "ብር"}
                          </span>
                        </p>
                      </div>

                      {/* RIGHT */}
                      <button
                        onClick={() =>
                          removeBatch(item.batch_id, item.location)
                        }
                        disabled={removingId === key}
                        className="flex items-center cursor-pointer gap-1 text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 size={18} />
                        {removingId === key
                          ? `${lang === "en" ? "Removing..." : "እያሶገደ..."}`
                          : `${lang === "en" ? "Remove" : "ያሶግዱ"}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
