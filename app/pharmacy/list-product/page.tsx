"use client";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import MultiSelectDropdown, {
  DropdownSection,
} from "../common-components/MultiSelectDropdown";
import React, { useEffect, useState } from "react";
import SearchBar from "./components/SearchBar";
import ListProductTable from "./components/ListProductTable";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatEthDateTime, formatEthiopianDate } from "@/tools/constants";
// 🔹 Unified type
export type StockRow = {
  rowId: string;
  id: number;
  variantId: number; // ✅ ADD THIS

  name: string;
  brandName: string;
  drugType: string;
  nonDrugType: string;
  category: string;
  specification?: string;
  dosageForm?: string;

  storeAvailable: number;
  dispensaryAvailable: number;

  minExpiry?: string;
  maxExpiry?: string;
  minBatch?: number | string;
  maxBatch?: number | string;

  group: "DRUG" | "NON_DRUG";
};

export default function ListProduct() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedItems, setSelectedItems] = useState<StockRow[]>([]);

  const handleSelectItem = (item: StockRow) => {
    setSelectedItems((prev) => {
      const exists = prev.find((p) => p.rowId === item.rowId);

      if (exists) {
        return prev.filter((p) => p.rowId !== item.rowId); // toggle off
      }

      return [...prev, item];
    });
  };

  const handleOrder = () => {
    localStorage.setItem("orderItems", JSON.stringify(selectedItems));
    router.push("../pharmacy/order_list");
  };

  // 🔹 Normalize data ONCE
  const [ALL_STOCK, setAllStock] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(true);

  const groupStock = (data: any[]) => {
    const map = new Map();

    for (const item of data) {
      const key = item.variant_id;

      if (!map.has(key)) {
        map.set(key, {
          product_id: item.product_id,
          variant_id: item.variant_id,
          product_name: item.product_name,
          trade_name: item.trade_name,
          category: item.category,
          specification: item.specification,
          dosage_form: item.dosage_form,
          drug_type: item.drug_type,
          non_drug_type: item.non_drug_type,
          item_type: item.item_type,

          storeAvailable: 0,
          dispensaryAvailable: 0,

          expiries: [],
          batches: [],

          min_expiry_date: item.min_expiry_date,
          max_expiry_date: item.max_expiry_date,
          min_batch_number: item.min_batch_number,
          max_batch_number: item.max_batch_number,
        });
      }

      const existing = map.get(key);

      // keep totals
      existing.storeAvailable += Number(item.store_available_quantity || 0);
      existing.dispensaryAvailable += Number(
        item.dispensary_available_quantity || 0,
      );

      // ❗ FIX 1: prevent duplicate expiries
      if (item.expiry_date) {
        const date = new Date(item.expiry_date);

        if (!isNaN(date.getTime())) {
          const iso = date.toISOString();

          if (!existing.expiries.includes(iso)) {
            existing.expiries.push(iso);
          }
        }
      }

      // ❗ FIX 2: prevent duplicate batches
      if (item.batch_number) {
        const batch = String(item.batch_number);

        if (!existing.batches.includes(batch)) {
          existing.batches.push(batch);
        }
      }

      // keep your existing min/max (unchanged logic)
      existing.min_expiry_date = item.min_expiry_date;
      existing.max_expiry_date = item.max_expiry_date;
      existing.min_batch_number = item.min_batch_number;
      existing.max_batch_number = item.max_batch_number;
    }

    return Array.from(map.values());
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchStock = async () => {
      try {
        const res = await fetch("/api/stock/unified");
        const data = await res.json();

        // 🔥 GROUP + SUM HERE
        const grouped = groupStock(data);
        const normalized: StockRow[] = grouped.map((s: any) => ({
          rowId: `${s.variant_id}-${s.min_batch_number ?? "x"}-${s.min_expiry_date ?? "x"}`,
          id: s.product_id,
          variantId: s.variant_id,
          name: s.product_name,
          brandName: s.trade_name,
          drugType: s.drug_type,
          nonDrugType: s.non_drug_type,
          category: s.category,
          specification: s.specification,
          dosageForm: s.dosage_form,

          storeAvailable: s.storeAvailable,
          dispensaryAvailable: s.dispensaryAvailable,

          group:
            String(s.item_type).toUpperCase() === "DRUG" ? "DRUG" : "NON_DRUG",

          // 🔥 ADD THIS
          minExpiry: s.min_expiry_date,
          maxExpiry: s.max_expiry_date,
          minBatch: s.min_batch_number,
          maxBatch: s.max_batch_number,
        }));

        setAllStock(normalized);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStock();
    return () => controller.abort();
  }, []);

  const filteredRows = ALL_STOCK.filter((row) => {
    const searchMatch =
      `${row.name} ${row.brandName} ${row.category}, ${row.variantId}`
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

  const drugs = filteredRows.filter((r) => r.group === "DRUG");
  const nonDrugs = filteredRows.filter((r) => r.group === "NON_DRUG");

  const loadFont = async (doc: jsPDF) => {
    const res = await fetch("/fonts/NotoSansEthiopic-Regular.ttf");
    const buffer = await res.arrayBuffer();

    const binary = Array.from(new Uint8Array(buffer))
      .map((b) => String.fromCharCode(b))
      .join("");

    const base64 = btoa(binary);

    doc.addFileToVFS("NotoSansEthiopic.ttf", base64);

    doc.addFont("NotoSansEthiopic.ttf", "ethiopic", "normal");

    doc.setFont("ethiopic");
  };

  const exportToPDF = async () => {
    const doc = new jsPDF("landscape");

    await loadFont(doc);

    const today = new Date().toLocaleString();

    doc.setFontSize(14);
    doc.text(lang === "en" ? "Store Stock Report" : "የክምችት ክፍል ሪፖርት", 14, 10);

    doc.setFontSize(10);
    doc.text(
      `${lang === "en" ? "Generated:" : "የተፈጠረ"}: ${lang === "en" ? today : formatEthDateTime(today)}`,
      14,
      16,
    );

    doc.setFontSize(12);

    let y = 20;

    doc.text(`${lang === "en" ? "DRUGS" : "መዳኒቶች"} (${drugs.length})`, 14, y);
    const formatRows = (data: StockRow[]) =>
      data.map((s, i) => [
        i + 1,
        s.variantId,
        s.name,
        s.brandName,
        s.category,
        `${s.dosageForm ?? ""} ${s.specification ?? ""}`,
        s.minExpiry
          ? lang === "en"
            ? new Date(s.minExpiry).toLocaleDateString("en-US")
            : formatEthiopianDate(new Date(s.minExpiry))
          : "-",
        s.maxExpiry
          ? lang === "en"
            ? new Date(s.maxExpiry).toLocaleDateString("en-US")
            : formatEthiopianDate(new Date(s.maxExpiry))
          : "-",

        s.storeAvailable ?? 0,
        s.dispensaryAvailable ?? 0,
      ]);

    autoTable(doc, {
      startY: y + 5,
      head: [
        [
          lang === "en" ? "SN" : "ተቁ",
          lang === "en" ? "ID" : "ልዩ ቁጥር",
          lang === "en" ? "Name" : "ስም",
          lang === "en" ? "Brand" : "የምርት ስም",
          lang === "en" ? "Category" : "ምድብ",
          lang === "en" ? "Dosage" : "ቅመም",
          lang === "en" ? "Min Exp" : "ትንሹ የመበላሻ ቀን",
          lang === "en" ? "Max Exp" : "ትልቁ የመበላሻ ቀን",
          lang === "en" ? "Store Stock" : "የክምችት ክፍል ክምችት",
          lang === "en" ? "Dispensary Stock" : "የመዳኒት ቤት ክምችት",
        ],
      ],
      body: formatRows(drugs),
      theme: "grid",
      styles: {
        font: "ethiopic",
        fontStyle: "normal",
      },
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;

    doc.text(
      `${lang === "en" ? "NON DRUGS" : "መዳኒቶች ያልሆኑ"} (${nonDrugs.length})`,
      14,
      finalY,
    );

    autoTable(doc, {
      startY: finalY + 5,
      head: [
        [
          lang === "en" ? "SN" : "ተቁ",
          lang === "en" ? "ID" : "ልዩ ቁጥር",
          lang === "en" ? "Name" : "ስም",
          lang === "en" ? "Brand" : "የምርት ስም",
          lang === "en" ? "Category" : "ምድብ",
          lang === "en" ? "Spec" : "መስፈርት",
          lang === "en" ? "Min Exp" : "ትንሹ የመበላሻ ቀን",
          lang === "en" ? "Store Stock" : "የክምችት ክፍል ክምችት",
          lang === "en" ? "Dispensary Stock" : "የመዳኒት ቤት ክምችት",
        ],
      ],
      body: formatRows(nonDrugs),
      theme: "grid",
      styles: {
        font: "ethiopic",
        fontStyle: "normal",
      },
    });

    doc.save("stock-report.pdf");
  };

  return (
    <div className=" p-4">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      <div
        className={`sticky top-14 p-4 z-40  px-4 ${status.setting?.theme === "light" ? "bg-white " : "bg-black"}`}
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
            <button
              onClick={exportToPDF}
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-white py-1 px-3 rounded-md"
            >
              {lang === "en" ? "PDF" : "PDF"}
            </button>

            <button
              onClick={handleOrder}
              className={`${
                status.setting?.theme === "light"
                  ? "bg-gray-200 hover:bg-gray-100"
                  : "bg-gray-700 hover:bg-gray-600"
              } cursor-pointer px-3 py-1 rounded-md`}
            >
              {lang === "en" ? "Get Order" : "ትዛዝ ያግኙ"}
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
              {lang === "en" ? "Listed Product" : "የተዘረዘሩ ምርቶች"}
            </h1>
          </div>

          {/* Search bar */}
          <div className="w-full sm:flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        </div>
      </div>
      {/* The Main page of stock-out */}
      <div>
        {/* Page title  */}
        <div>
          {/* Scrollable area */}
          <div className="flex-1 overflow-y-auto">
            {/* Scroll content */}
            <div className="p-2">
              <ListProductTable
                rows={filteredRows}
                onOrderSelect={handleSelectItem}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
