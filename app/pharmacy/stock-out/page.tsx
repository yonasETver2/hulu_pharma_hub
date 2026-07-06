"use client";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useRouter } from "next/navigation";
import MultiSelectDropdown, {
  DropdownSection,
} from "../common-components/MultiSelectDropdown";
import React, { useEffect, useRef, useState } from "react";
import SearchBar from "./components/SearchBar";
import StockTable from "./components/StockTable";
import RequestBell from "@/app/components/layout/alertComponent/RequestAlert";

// 🔹 Unified type
export type StockRow = {
  rowId: string;
  id: number;
  variant_id: number;

  name: string;
  brandName: string;
  category: string;
  specification?: string;
  dosageForm?: string;

  available: number;
  group: "DRUG" | "NON_DRUG";
  drugType: string;
  nonDrugType: string;

  moreInfo?: {
    supplier: string;
    stockedDate: string;
    paymentType: string;
    paymentStatus: string;
    costPriceUnit: number;
    profitMargin: number;
    sellingPriceUnit: number;

    batches: {
      batchId: number;
      batchNo: string;
      unitPrice: number;
      stockedDate: string;
      stockedBy: string;
      supplier: string;
      expiry: string;
      quantity: number;
    }[];
  };
};

export type StockItem = {
  rowId: string;
  variant_id: number;
  available: number;
  toDispatch: number;
  profitMargin: number;
  originalProfitMargin: number;
};

const formatDate = (date: string | Date | null | undefined) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true, // 👈 AM / PM format
  }).format(new Date(date));
};

export default function StockOut() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const lang = status.setting?.lang;
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [updating, setUpdating] = useState(false);

  const router = useRouter();
  const [rows, setRows] = useState<StockRow[]>([]);
  const [stockData, setStockData] = useState<StockItem[]>([]);
  const groupedMap = new Map<string, StockRow>();
  const STORAGE_KEY = "stock_dispatch_data";
  const [requests, setRequests] = useState<any[]>([]);
  const pendingRequests = requests.filter((r) => r.status === "pending");

  const pendingCount = pendingRequests.length;

  useEffect(() => {
    const controller = new AbortController();
    async function fetchRequests() {
      const res = await fetch("/api/request/list");
      const data = await res.json();
      setRequests(data);
    }

    fetchRequests();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchStock() {
      try {
        const res = await fetch("/api/stockReport");
        const raw = await res.json();

        const data = Array.isArray(raw) ? raw : [];

        const groupedMap = new Map<string, StockRow>();

        data.forEach((item: any) => {
          const key = `${item.variant_id}`;

          const batch = {
            batchNo: item.batch_number,
            unitPrice: item.batch_price,
            stockedDate: formatDate(item.batch_stocked_date),
            stockedBy: item.stocked_by,
            supplier: item.supplier_name,
            expiry: formatDate(item.expiry_date ?? item.expiry),
            quantity: item.batch_available_quantity,
          };

          const existing = groupedMap.get(key);

          if (!existing) {
            groupedMap.set(key, {
              rowId: key,
              id: item.product_id,
              variant_id: item.variant_id,
              name: item.product_name,
              brandName: item.trade_name,
              category: item.category,
              specification: item.specification,
              dosageForm: item.dosage_form,

              // 🔥 START WITH FIRST BATCH
              available: Number(item.batch_available_quantity ?? 0),

              group: item.item_type === "drug" ? "DRUG" : "NON_DRUG",
              drugType: item.drug_type,
              nonDrugType: item.non_drug_type,

              moreInfo: {
                supplier: item.last_supplier_name ?? "-",
                stockedDate: formatDate(item.last_stocked_date),
                paymentType: item.last_payment_type ?? "-",
                paymentStatus: item.payment_status ?? "-",
                costPriceUnit: item.last_cost_price ?? 0,
                profitMargin: item.profit_margin ?? 0,
                sellingPriceUnit:
                  Number(item.last_cost_price ?? 0) +
                  (item.last_cost_price ?? 0) *
                    (Number(item.profit_margin ?? 0) / 100),

                batches: [
                  {
                    batchId: item.last_batch_id,
                    batchNo: item.batch_number,
                    unitPrice: item.batch_price,
                    stockedDate: formatDate(item.batch_stocked_date),
                    stockedBy: item.stocked_by,
                    supplier: item.supplier_name,
                    expiry: formatDate(item.expiry_date ?? item.expiry),
                    quantity: item.batch_available_quantity,
                  },
                ],
              },
            });
          } else {
            // 🔥 ADD ALL BATCHES
            existing.available += Number(item.batch_available_quantity ?? 0);

            existing.moreInfo!.batches.push({
              batchId: item.batch_id ?? item.last_batch_id, // ✅ ADD THIS LINE
              batchNo: item.batch_number,
              unitPrice: item.batch_price,
              stockedDate: formatDate(item.batch_stocked_date),
              stockedBy: item.stocked_by,
              supplier: item.supplier_name,
              expiry: formatDate(item.expiry_date ?? item.expiry),
              quantity: item.batch_available_quantity,
            });
          }
        });

        const formatted = Array.from(groupedMap.values());

        setRows(formatted);

        setStockData(
          formatted.map((r) => ({
            rowId: r.rowId,
            variant_id: r.variant_id,
            available: r.available,
            toDispatch: 0,
            profitMargin: r.moreInfo?.profitMargin ?? 0,
            originalProfitMargin: r.moreInfo?.profitMargin ?? 0, // 👈 ADD THIS
          })),
        );
      } catch (err) {
        console.error("Fetch error:", err);
      }
    }

    fetchStock();
    return () => controller.abort();
  }, []);

  const filteredRows = rows.filter((row) => {
    const searchMatch = `${row.name} ${row.brandName} ${row.category}`
      .toLowerCase()
      .includes(search.toLowerCase());

    if (selected.length === 0) return searchMatch;

    const typeMatch = selected.some((sel) => {
      const s = sel.toLowerCase();

      // DRUG filter
      if (row.group === "DRUG" && row.drugType) {
        return row.drugType.toLowerCase() === s;
      }

      // NON-DRUG filter
      if (row.group === "NON_DRUG" && row.nonDrugType) {
        return row.nonDrugType.toLowerCase() === s;
      }

      return false;
    });

    return searchMatch && typeMatch;
  });

  const sections: DropdownSection[] = [
    {
      id: "drug",
      title: { en: "Drug", am: "መድሃኒት" },
      items: [
        { en: "Tablet", am: "ኪኒን" },
        { en: "Capsule", am: "ካፕሱል" },
        { en: "Syrup", am: "ሽሮፕ" },
        { en: "Injection", am: "መርፌ" },
      ],
    },
    {
      id: "non-drug",
      title: { en: "Non-Drug", am: "ከመድሃኒት-ውጪ" },
      items: [
        { en: "medical_supplies", am: "ሕክምና እቃዎች" },
        { en: "diagnostic_test_kit", am: "ምርመራ ኪት" },
        { en: "first_aid_items", am: "የአስቸኳይ እገዛ" },
        { en: "mother_baby_care", am: "እናት እና ህፃን" },
        { en: "personal_care_hygiene", am: "ንፁህነት" },
        { en: "nutritional_wellness", am: "ምግብ እና ጤና" },
        { en: "medical_devices", am: "መሳሪያዎች" },
        { en: "sexual_reproductive_health", am: "ስነ-ተዋልዶ" },
      ],
    },
  ];

  const [showRequests, setShowRequests] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowRequests(false);
      }
    }

    if (showRequests) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showRequests]);

  useEffect(() => {
    if (stockData.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stockData));
    }
  }, [stockData]);

  const handleUpdate = async (
    request_id: number,
    status: "approved" | "rejected",
  ) => {
    if (loadingId) return; // prevent multiple clicks

    const controller = new AbortController();
    setLoadingId(request_id);

    try {
      const res = await fetch("/api/request/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          request_id,
          status,
        }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.message);

      setRequests((prev) =>
        prev.map((r) => (r.request_id === request_id ? { ...r, status } : r)),
      );
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error(err);
        alert("Something went wrong");
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className=" p-4">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={2}
      />
      <div
        className={`sticky top-15 p-4 z-40  px-4 ${status.setting?.theme === "light" ? "bg-white " : "bg-black"}`}
      >
        <div className="flex flex-col md:flex-row justify-between   gap-3">
          {/* Dropdown */}
          <MultiSelectDropdown
            label={lang === "en" ? "Categories" : "ምድብ"}
            sections={sections}
            value={selected}
            onChange={setSelected}
            lang={lang} // ✅ ADD THIS
          />

          {/* Buttons */}
          <div className="flex  flex-wrap justify-end gap-2 sm:space-x-3">
            <div className="relative">
              <RequestBell
                count={pendingCount}
                onClick={() => {
                  if (pendingCount > 0) {
                    setShowRequests((prev) => !prev);
                  }
                }}
              />
              {/* Requested Items */}
              {showRequests && pendingCount > 0 && (
                <div
                  ref={dropdownRef}
                  className={`absolute top-full right-0 mt-2 z-50 w-[520px]  ${status.setting?.theme === "light" ? "bg-white" : "bg-gray-500"} rounded-xl shadow-2xl border max-h-[70vh] overflow-auto`}
                >
                  <div className="p-4 border-b font-semibold text-lg">
                    {lang === "en" ? "Requested Items" : "የተጠየቁ አይነቶች"}
                  </div>

                  <table className="w-full text-sm">
                    <thead
                      className={`  ${status.setting?.theme === "light" ? "bg-gray-100" : "bg-gray-600"} sticky top-0`}
                    >
                      <tr>
                        <th className="p-2 text-left">
                          {lang === "en" ? "Item" : "ዓይነት"}
                        </th>
                        <th className="p-2 text-left">
                          {" "}
                          {lang === "en" ? "Type" : "ምድብ"}
                        </th>
                        <th className="p-2 text-left">
                          {lang === "en" ? "Qty" : "መጠን"}
                        </th>
                        <th className="p-2 text-left">
                          {" "}
                          {lang === "en" ? "Status" : "ሁኔታ"}
                        </th>
                        <th className="p-2 text-left">
                          {" "}
                          {lang === "en" ? "Action" : "እርምጃ"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((req) => (
                        <tr key={req.request_id} className="border-t">
                          <td className="p-2">{req.product_name}</td>

                          <td className="p-2">{req.category}</td>

                          <td className="p-2">{req.quantity}</td>

                          <td className="p-2">
                            <span
                              className={
                                req.status === "approved"
                                  ? "text-green-500"
                                  : req.status === "rejected"
                                    ? "text-red-500"
                                    : "text-yellow-500"
                              }
                            >
                              {req.status}
                            </span>
                          </td>

                          <td className="p-2 flex gap-2">
                            {/* APPROVE */}
                            <button
                              disabled={
                                req.status !== "pending" ||
                                loadingId === req.request_id
                              }
                              onClick={() =>
                                handleUpdate(req.request_id, "approved")
                              }
                              className="bg-green-500 hover:bg-green-300 cursor-pointer px-2 py-1 text-white rounded disabled:opacity-50"
                            >
                              {lang === "en" ? "Approve" : "ማረጋገጥ"}
                            </button>

                            {/* REJECT */}
                            <button
                              disabled={
                                req.status !== "pending" ||
                                loadingId === req.request_id
                              }
                              onClick={() =>
                                handleUpdate(req.request_id, "rejected")
                              }
                              className="bg-red-500 hover:bg-red-300 px-2 cursor-pointer py-1 text-white rounded disabled:opacity-50"
                            >
                              {lang === "en" ? "Reject" : "መሰረዝ"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);

                setStockData(
                  rows.map((r) => ({
                    rowId: r.rowId,
                    variant_id: r.variant_id,
                    available: r.available,
                    toDispatch: 0,
                    profitMargin: r.moreInfo?.profitMargin ?? 0,
                    originalProfitMargin: r.moreInfo?.profitMargin ?? 0,
                  })),
                );
              }}
              className={`${
                status.setting?.theme === "light"
                  ? "bg-gray-200 hover:bg-gray-100"
                  : "bg-gray-700 hover:bg-gray-600"
              } cursor-pointer px-3 py-1 rounded-md`}
            >
              {lang === "en" ? "Reset" : "እንደገና"}
            </button>

            {/**Report */}
            <button
              onClick={() => {
                const selectedItems = stockData.flatMap((s) => {
                  if (s.toDispatch <= 0) return [];

                  const row = rows.find((r) => r.rowId === s.rowId);

                  if (!row || !row.moreInfo?.batches) return [];

                  let remaining = s.toDispatch;

                  const batchItems: any[] = [];

                  // 🔥 FIFO dispatch (oldest batch first)
                  const sortedBatches = [...row.moreInfo.batches].sort(
                    (a, b) =>
                      new Date(a.stockedDate).getTime() -
                      new Date(b.stockedDate).getTime(),
                  );

                  for (const batch of sortedBatches) {
                    if (remaining <= 0) break;

                    const available = Number(batch.quantity);

                    if (available <= 0) continue;

                    const dispatchQty = Math.min(remaining, available);

                    batchItems.push({
                      productId: row.id,
                      variant_id: row.variant_id,

                      batch_id: batch.batchId, // ✅ IMPORTANT

                      batch_no: batch.batchNo,

                      name: row.name,
                      tradName: row.brandName,

                      sellingPriceUnit: Number(
                        Number(row.moreInfo?.costPriceUnit ?? 0) +
                          (row.moreInfo?.costPriceUnit ?? 0) *
                            (Number(row.moreInfo?.profitMargin ?? 0) / 100),
                      ),

                      category: row.category,
                      type: row.drugType,
                      specification: row.specification,
                      dosageForm: row.dosageForm,

                      quantity: dispatchQty, // ✅ quantity PER batch
                    });

                    remaining -= dispatchQty;
                  }

                  return batchItems;
                });

                localStorage.setItem(
                  "reportItems",
                  JSON.stringify(selectedItems),
                );

                router.push("/pharmacy/dispensary-report");
              }}
              className="bg-[rgb(233,0,254)] hover:bg-[#e900feb1] cursor-pointer px-3 py-1 rounded-md"
            >
              {lang === "en" ? "Report" : "ሪፖርት"}
            </button>
          </div>
        </div>

        {/* Title & Search Bar*/}
        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 pt-6 gap-3">
          {/* Title */}
          <div>
            <h1
              className={`text-lg sm:text-xl font-semibold ${
                status.setting?.theme === "light"
                  ? "text-black"
                  : "text-gray-400"
              }`}
            >
              {lang === "en" ? "Store-Out Management" : "ከስቶር ማውጫ አስተዳደር"}
            </h1>
          </div>

          {/* Search bar */}
          <div className="w-full sm:flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        </div>
      </div>

      {/**Change profit margin */}
      <div className="flex justify-end mr-4">
        <button
          disabled={updating}
          onClick={async () => {
            if (updating) return;

            const controller = new AbortController();
            setUpdating(true);

            try {
              const items = stockData
                .filter((s) => s.profitMargin !== s.originalProfitMargin)
                .map((s) => ({
                  variant_id: Number(s.variant_id),
                  profit_percent: Number(s.profitMargin),
                }))
                .filter(
                  (s) =>
                    Number.isInteger(s.variant_id) &&
                    s.variant_id > 0 &&
                    !isNaN(s.profit_percent),
                );

              if (items.length === 0) {
                alert("No profit margin changes");
                return;
              }

              const res = await fetch("/api/updateProfitMargin", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ items }),
                signal: controller.signal,
              });

              const data = await res.json();

              if (res.ok) {
                alert("Profit margins updated successfully");
              } else {
                alert(data.error || "Update failed");
              }
            } catch (err: any) {
              if (err.name !== "AbortError") {
                console.error(err);
                alert("Something went wrong");
              }
            } finally {
              setUpdating(false);
            }
          }}
          className="bg-[#50fe00] text-white hover:bg-[#50fe0081] px-3 py-1 cursor-pointer rounded-md disabled:opacity-50"
        >
          {updating
            ? lang === "en"
              ? "Updating..."
              : "በመቀየር ላይ..."
            : lang === "en"
              ? "Change Profit Margin"
              : "የትርፍ ድርሻን ይለውጡ"}
        </button>
      </div>
      {/* The Main page of stock-out */}
      <div>
        {/* Page title  */}
        <div>
          {/* Scrollable area */}
          <div className="flex-1 overflow-y-auto">
            {/* Scroll content */}
            <div className="p-2">
              <StockTable
                rows={filteredRows}
                stockData={stockData}
                setStockData={setStockData}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
