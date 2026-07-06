"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { StockRow } from "../page";
import { useState } from "react";
import { formatEthDateTime } from "@/tools/constants";

interface MoreInfoProps {
  itemName: string;
  tradeName: string;
  data?: StockRow["moreInfo"];
  onClose: () => void;
}

export default function MoreInfo({
  itemName,
  tradeName,
  data,
  onClose,
}: MoreInfoProps) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const [transferData, setTransferData] = useState<
    Record<
      number,
      {
        pharmacy?: string;
        price?: number;
        quantity?: number;
      }
    >
  >({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [openTransfer, setOpenTransfer] = useState<number | null>(null);
  const [transferLoadingIndex, setTransferLoadingIndex] = useState<
    number | null
  >(null);

  // Later this will come from API by itemName or itemId
  const mockData = data ?? {
    supplier: "-",
    stockedDate: "-",
    paymentType: "-",
    paymentStatus: "-",
    costPriceUnit: 0,
    sellingPriceUnit: 0,
    batches: [],
  };
  const isExpired = (date: string) =>
    new Date(date).getTime() < new Date().getTime();

  return (
    <div className="p-4 space-y-4 text-sm ">
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-2">
        <h3
          className={`font-semibold text-base ${theme === "light" ? " text-gray-600" : " text-gray-400"}`}
        >
          {lang === "en" ? "More Information" : "ተጨማሪ መረጃ"} — {itemName}
        </h3>

        <button
          onClick={onClose}
          className="text-red-500 hover:text-red-700 text-xs cursor-pointer"
        >
          {lang === "en" ? "Close" : "ይዝጉ"} ✕
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Info
          label={lang === "en" ? "Supplier" : "አቅራቢ"}
          value={mockData.supplier}
        />
        <Info
          label={lang === "en" ? "Stocked Date" : "የማከማቻ ቀን"}
          value={
            lang === "en"
              ? mockData.stockedDate
              : formatEthDateTime(mockData.stockedDate)
          }
        />
        <Info
          label={lang === "en" ? "Payment Type" : "የክፍያ አይነት"}
          value={mockData.paymentType}
        />
      </div>

      {/* Batch & Expiry */}
      <div>
        <p
          className={`font-medium mb-2 ${theme === "light" ? "text-gray-600" : "text-gray-400"}`}
        >
          {lang === "en"
            ? "Batch & Expiry Details"
            : "ባች እና ያገልግሎት ዘመን ማብቅያ መረጃ"}
        </p>

        <table className="w-full border text-xs">
          <thead
            className={` ${theme === "light" ? "bg-gray-100 text-gray-500" : "bg-gray-600 text-gray-400"}`}
          >
            <tr>
              <th className="border p-1 text-left">
                {lang === "en" ? "Batch No" : "የባች ቁጥር"}
              </th>
              <th className="border p-1 text-left">
                {lang === "en" ? "Price / Unit" : "ዋጋ / ነጠላ"}
              </th>
              <th className="border p-1 text-left">
                {lang === "en" ? "Stocked Date" : "የመከማቻ ቀን"}
              </th>
              <th className="border p-1 text-left">
                {lang === "en" ? "Stocked By" : "ያከማቸው ሰው"}
              </th>
              <th className="border p-1 text-left">
                {lang === "en" ? "Supplier" : "አቅራቢ"}
              </th>
              <th className="border p-1 text-left">
                {lang === "en" ? "Expiry Date" : "የአገልግሎት ማብቂያ ቀን"}
              </th>
              <th className="border p-1 text-right">
                {lang === "en" ? "Qty" : "ብዛት"}
              </th>
              <th className="border p-1 text-center">
                {lang === "en" ? "Status" : "ሁኔት"}
              </th>
              <th className="border p-1 text-center">
                {lang === "en" ? "Transfer" : "ማሽጋገር"}
              </th>
            </tr>
          </thead>
          <tbody>
            {mockData.batches?.map((b, i) => {
              const expired = isExpired(b.expiry);

              return (
                <tr
                  key={i}
                  className={`${theme === "light" ? "text-gray-500" : "text-gray-400"}`}
                >
                  <td className="border p-1">{b.batchNo}</td>
                  <td className="border p-1">{b.unitPrice}</td>
                  <td className="border p-1">
                    {lang === "en"
                      ? b.stockedDate
                      : formatEthDateTime(b.stockedDate)}
                  </td>
                  <td className="border p-1">{b.stockedBy}</td>
                  <td className="border p-1">{b.supplier}</td>

                  <td
                    className={`border p-1 ${expired ? "text-red-600 font-semibold" : ""}`}
                  >
                    {lang === "en"
                      ? b.stockedDate
                      : formatEthDateTime(b.expiry)}
                  </td>

                  <td className="border p-1 text-right">{b.quantity}</td>

                  <td className="border p-1 text-center">
                    {expired ? (
                      <span className="text-red-600">
                        {lang === "en" ? "Expired" : "ተበላሽቷል"}
                      </span>
                    ) : (
                      <span className="text-green-600">
                        {lang === "en" ? "Valid" : "የሚሰራ"}
                      </span>
                    )}
                  </td>

                  {/* 🔥 TRANSFER SECTION */}
                  <td className="border p-1">
                    <div className="flex flex-col gap-2">
                      {/* 🔥 Arrow Toggle Button */}
                      <div className="flex justify-end">
                        <button
                          onClick={() =>
                            setOpenTransfer(openTransfer === i ? null : i)
                          }
                          className="flex items-center cursor justify-center w-8 h-auto cursor-pointer bg-purple-600 hover:bg-purple-700 text-white rounded"
                        >
                          <svg
                            className={`w-4 h-4 transition-transform duration-300 ${
                              openTransfer === i ? "rotate-180" : ""
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            {/* horizontal swap / transfer icon */}
                            <path
                              d="M7 7h10M17 7l-3-3M17 7l-3 3M17 17H7M7 17l3-3M7 17l3 3"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* 🔽 Expanded Transfer Form */}
                      {openTransfer === i && (
                        <div className="flex flex-col gap-1 mt-1">
                          {/* Pharmacy */}
                          <input
                            placeholder={
                              lang === "en"
                                ? "Pharmacy | Inst"
                                : "መዳኒት ቤት | ተቋም"
                            }
                            className="border px-1 py-1 text-xs rounded"
                            onChange={(e) =>
                              setTransferData((prev) => ({
                                ...prev,
                                [i]: {
                                  ...prev[i],
                                  pharmacy: e.target.value,
                                },
                              }))
                            }
                          />

                          {/* Price */}
                          <input
                            type="number"
                            placeholder={lang === "en" ? "New Price" : "አዲስ ዋጋ"}
                            className="border px-1 py-1 text-xs rounded"
                            onChange={(e) =>
                              setTransferData((prev) => ({
                                ...prev,
                                [i]: {
                                  ...prev[i],
                                  price: Number(e.target.value),
                                },
                              }))
                            }
                          />

                          {/* Quantity */}
                          <input
                            type="number"
                            placeholder={lang === "en" ? "Qty" : "ብዛት"}
                            className="border px-1 py-1 text-xs rounded"
                            onChange={(e) => {
                              const value = Number(e.target.value);

                              // 🔥 VALIDATION
                              if (value > b.quantity) {
                                setErrors((prev) => ({
                                  ...prev,
                                  [i]:
                                    lang === "en"
                                      ? `Quantity cannot exceed ${b.quantity}`
                                      : `ብዛት ${b.quantity} አይበልጥም`,
                                }));
                              } else {
                                setErrors((prev) => {
                                  const copy = { ...prev };
                                  delete copy[i];
                                  return copy;
                                });
                              }

                              setTransferData((prev) => ({
                                ...prev,
                                [i]: {
                                  ...prev[i],
                                  quantity: value,
                                },
                              }));
                            }}
                          />
                          {errors[i] && (
                            <p className="text-red-500 text-xs">{errors[i]}</p>
                          )}

                          {/* Transfer Button */}
                          <button
                            disabled={transferLoadingIndex === i}
                            onClick={async () => {
                              if (transferLoadingIndex === i) return;

                              const controller = new AbortController();
                              setTransferLoadingIndex(i);

                              try {
                                const data = transferData[i];

                                if (errors[i]) {
                                  alert(
                                    lang === "en"
                                      ? "Fix quantity error first"
                                      : "እባክዎ የብዛት ስህተት ያስተካክሉ",
                                  );
                                  return;
                                }

                                if (
                                  !data?.pharmacy ||
                                  !data?.price ||
                                  !data?.quantity
                                ) {
                                  alert(
                                    lang === "en"
                                      ? "Fill pharmacy, price and quantity"
                                      : "መዳኒት ቤት፣ ዋጋ እና ብዛት ይሙሉ",
                                  );
                                  return;
                                }

                                const res = await fetch("/api/transfer", {
                                  method: "POST",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    batch_id: b.batchId,
                                    product_name: itemName,
                                    trade_name: tradeName,
                                    to_pharmacy: data.pharmacy,
                                    quantity: data.quantity,
                                    unit_price: data.price,
                                  }),
                                  signal: controller.signal,
                                });

                                const result = await res.json();

                                if (result.success) {
                                  alert(
                                    lang === "en"
                                      ? "Transferred successfully"
                                      : "በተሳካ ሁኔታ ተላልፏል",
                                  );
                                  setOpenTransfer(null);
                                } else {
                                  alert(
                                    result.error ||
                                      (lang === "en"
                                        ? "Transfer failed"
                                        : "ማስተላለፍ አልተሳካም"),
                                  );
                                }
                              } catch (err: any) {
                                if (err.name !== "AbortError") {
                                  console.error(err);
                                  alert(
                                    lang === "en"
                                      ? "Something went wrong"
                                      : "ችግር ተፈጥሯል",
                                  );
                                }
                              } finally {
                                setTransferLoadingIndex(null);
                              }
                            }}
                            className="bg-purple-600 hover:bg-purple-700 cursor-pointer text-white text-xs px-2 py-1 rounded disabled:opacity-50"
                          >
                            {transferLoadingIndex === i
                              ? lang === "en"
                                ? "Processing..."
                                : "በሂደት ላይ..."
                              : lang === "en"
                                ? "Transfer"
                                : "ማሸጋገር"}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Info
          label={lang === "en" ? "Cost Price / Unit" : "የወጪ ዋጋ / ክፍል"}
          value={`${lang === "en" ? "ETB" : "ብር"} ${mockData.costPriceUnit}`}
        />
        <Info
          label={lang === "en" ? "Selling Price / Unit" : "የመሸጫ ዋጋ / ክፍል"}
          value={`${lang === "en" ? "ETB" : "ብር"} ${mockData.sellingPriceUnit}`}
        />
      </div>
    </div>
  );
}

/* Helper */
function Info({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  return (
    <div>
      <p
        className={`text-xs  ${theme === "light" ? "text-gray-500" : "text-gray-300"}`}
      >
        {label}
      </p>
      <p
        className={`font-medium ${
          highlight
            ? "text-orange-600"
            : `${theme === "light" ? "text-gray-800" : "text-gray-400"}`
        }`}
      >
        {value}
      </p>
    </div>
  );
}
