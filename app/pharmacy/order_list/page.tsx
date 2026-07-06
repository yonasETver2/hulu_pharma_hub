"use client";
import React, { useEffect, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type StockRow = {
  rowId: string;
  id: number;
  name: string;
  brandName: string;
  dosageForm?: string;
  specification?: string;
  category: string;
  storeAvailable: number;
  dispensaryAvailable: number;
};

interface Props {
  rows: StockRow[];
  onOrderSelect: (item: StockRow) => void; // ✅ ADD
}

export default function OrderListPage() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [items, setItems] = useState<StockRow[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const exportExcel = () => {
    const data = items.map((item) => ({
      Name: item.name,
      Brand: item.brandName,
      Category: item.category,
      Spec_or_Form: item.dosageForm || item.specification || "-",
      Store: item.storeAvailable,
      Dispensary: item.dispensaryAvailable,
      Quantity: quantities[item.rowId] || 0,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Order");

    const date = new Date().toISOString().split("T")[0];

    XLSX.writeFile(wb, `order_${date}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    const date = new Date().toLocaleDateString();

    doc.setFontSize(14);
    doc.text(`Order List - ${date}`, 14, 15);

    const tableData = items.map((item) => [
      item.name,
      item.brandName,
      item.category,
      item.dosageForm || item.specification || "-",
      item.storeAvailable,
      item.dispensaryAvailable,
      quantities[item.rowId] || 0,
    ]);

    autoTable(doc, {
      startY: 25,
      head: [
        [
          "Name",
          "Brand",
          "Category",
          "Spec/Form",
          "Store",
          "Dispensary",
          "Qty",
        ],
      ],
      body: tableData,
    });

    doc.save(`order_${date}.pdf`);
  };

  useEffect(() => {
    const data = localStorage.getItem("orderItems");
    if (data) {
      const parsed = JSON.parse(data);
      setItems(parsed);

      // initialize quantities
      const initialQty: Record<string, number> = {};
      parsed.forEach((item: StockRow) => {
        initialQty[item.rowId] = 0;
      });
      setQuantities(initialQty);
    }
  }, []);

  const handleQtyChange = (rowId: string, value: number) => {
    setQuantities((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleSubmit = async () => {
    const controller = new AbortController();
    const payload = items.map((item) => ({
      rowId: item.rowId,
      name: item.name,
      brandName: item.brandName,
      quantity: quantities[item.rowId] || 0,
    }));

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items: payload }),
      });

      const data = await res.json();

      if (data.success) {
        alert( lang === 'en' ? "Order saved successfully!" : "ትዕዛዝ በተሳካ ሁኔታ ተቀምጧል!");

        // clear local state
        setItems([]);
        setQuantities({});
        localStorage.removeItem("orderItems");
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert( lang === "en" ? "Failed to submit order"   : "ትዕዛዝ ማስገባት አልተሳካም");
    }
    return () => controller.abort();
  };

  return (
    <div className="p-6">
      <div className={`flex  justify-between items-center sticky top-14 py-2  z-40 ${
            status.setting?.theme === "light" ? "bg-white" : "bg-black"
          } px-4 shadow-sm`}>
      <h1 className="text-xl font-bold mb-4">
        {lang === "en" ? "Order List" : "ትዛዝ ዝርዝር"}
      </h1>

      <div className="flex gap-3 justify-end mt-4">
        <button
          onClick={exportExcel}
          className="bg-blue-600 cursor-pointer text-white px-4 py-1 rounded-md hover:bg-blue-700"
        >
          Export Excel
        </button>

        <button
          onClick={exportPDF}
          className="bg-red-600 cursor-pointer text-white px-4 py-1 rounded-md hover:bg-red-700"
        >
          Export PDF
        </button>
      </div>
      </div>

      {items.length === 0 && <p className="text-gray-500">No items selected</p>}

      <div className="grid gap-4">
        {items.map((item) => (
          <div
            key={item.rowId}
            className={`p-4 rounded-xl shadow-md border ${
              theme === "light" ? "bg-white" : "bg-gray-800 text-white"
            }`}
          >
            <div className="flex justify-between items-center">
              {/* LEFT INFO */}
              <div>
                <h2 className="font-semibold text-lg">{item.name}</h2>
                <p className="text-sm text-gray-500">{item.brandName}</p>

                <div className="flex gap-3 mt-2 text-sm">
                  <span className="bg-blue-100 px-2 py-1 rounded">
                    {item.category}
                  </span>
                  <span className="bg-green-100 px-2 py-1 rounded">
                    {item.dosageForm || item.specification || "-"}
                  </span>
                </div>

                <div className="mt-2 text-xs text-gray-400">
                  Store: {item.storeAvailable} | Dispensary:{" "}
                  {item.dispensaryAvailable}
                </div>
              </div>

              {/* RIGHT INPUT */}
              <div className="flex flex-col items-end">
                <label className="text-sm mb-1">
                  {lang === "en" ? "Quantity" : "መጠን"}
                </label>

                <input
                  type="number"
                  min={0}
                  value={quantities[item.rowId] || 0}
                  onChange={(e) =>
                    handleQtyChange(item.rowId, Number(e.target.value))
                  }
                  className="w-20 px-2 py-1 border rounded-md text-center"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      

      {/* SUBMIT BUTTON */}
      {items.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
          >
            {lang === "en" ? "Submit Order" : "አስገባ"}
          </button>
        </div>
      )}
    </div>
  );
}
