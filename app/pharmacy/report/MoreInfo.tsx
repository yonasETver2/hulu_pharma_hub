"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import React from "react";

interface MoreInfoProps {
  items: [
    {
      genericName: string;
      brandName: string;
      category: string;
      package: string;
      available: number;
      dosageForm: string;
      room: string;
      date: string | Date;
      batchNumber: string;
    },
  ];
  onClose: () => void;
}

export default function MoreInfo({ items, onClose }: MoreInfoProps) {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang

  return (
    <div
      className={`p-4 space-y-4 text-sm rounded-md ${theme === "light" ? "bg-gray-200" : "bg-gray-500"}`}
    >
      {/* Header */}
      <div className="flex justify-between items-center border-b pb-2">
        <h3 className="font-semibold text-base">
           {lang === "en" ? "More Information" : "ተጨማሪ መረጃ"} — {items[0].genericName}
        </h3>

        <button
          onClick={onClose}
          className="text-red-500 hover:text-red-700 text-xs cursor-pointer"
        >
          {lang === "en" ? "Close" : "ይዝጉ"} ✕
        </button>
      </div>

      <div>
        <table className="w-full border text-xs">
          <thead
            className={` ${theme === "light" ? "bg-gray-100" : "bg-gray-500"}`}
          >
            <tr>
              <th className="border p-1 text-left">Batch No</th>
              <th className="border p-1 text-left">Category</th>
              <th className="border p-1 text-left">Brand Name</th>
              <th className="border p-1 text-left">Dosage</th>
              <th className="border p-1 text-left">Location</th>
              <th className="border p-1 text-left">Packing</th>
              <th className="border p-1 text-right">Qty</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i)=>(
            <tr key={i}>
              <td className="border p-1">{item.batchNumber}</td>
              <td className="border p-1">{item.category}</td>
              <td className="border p-1">{item.brandName}</td>
              <td className="border p-1">{item.dosageForm}</td>
              <td className="border p-1">{item.room}</td>

              <td className="border p-1 text-right">{item.package}</td>
              <td className="border p-1 text-right">{item.available}</td>
            </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
