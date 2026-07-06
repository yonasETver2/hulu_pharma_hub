"use client";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import MultiSelectDropdown, {
  DropdownSection,
} from "../common-components/MultiSelectDropdown";
import React, { useEffect, useState } from "react";
import SearchBar from "./components/SearchBar";
import StockTable from "./components/ListProductTable";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatEthDateTime, formatEthiopianDate } from "@/tools/constants";

// 🔹 Unified type
export type StockRow = {
  rowId: string;
  id: number;
  variant_id: number;
  name: string;
  brandName: string;
  drugType: string;
  nonDrugType: string;
  category: string;
  specification?: string;
  dosageForm?: string;

  minExDate?: string;
  maxExDate?: string;

  batches?: {
    batch_id: number;
    batch_number: string;
    expiry_date: string;
    quantity: number;
  }[];

  available: number;
  group: "DRUG" | "NON_DRUG";
};

export default function DispensaryList() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [requestData, setRequestData] = useState<Record<string, number>>({});

  useEffect(() => {
    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/dispensary/approved");
        const data = await res.json();

        if (data.success) {
          const groupedMap = new Map<string, StockRow>();

          data.data.forEach((item: any) => {
            const key = `${item.variant_id}`;

            const qty = Number(item.total_dispatched_quantity || 0);

            groupedMap.set(key, {
              rowId: key,
              id: item.product_id,
              variant_id: item.variant_id,

              name: item.product_name,
              brandName: item.trade_name,
              drugType: item.drug_type,
              nonDrugType: item.non_drug_type,
              category: item.category || "",
              dosageForm: item.dosage_form,
              specification: item.specification,

              // ✅ NEW
              minExDate: item.min_expiry_date,
              maxExDate: item.max_expiry_date,

              batches: item.batches || [],

              available: qty,

              group:
                String(item.drugType).toUpperCase() === "DRUG"
                  ? "DRUG"
                  : "NON_DRUG",
            });
          });

          // ✅ REQUIRED FINAL STEP
          const mapped = Array.from(groupedMap.values());
          setRows(mapped);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, []);

  const filteredRows = rows.filter((row) => {
    const searchMatch =
      `${row.name} ${row.brandName} ${row.category} ${row.variant_id}`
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

  const handleSendRequest = async () => {
    const controller = new AbortController();
    const requests = Object.entries(requestData)
      .map(([rowId, qty]) => {
        const row = rows.find((r) => r.rowId === rowId);
        if (!row || !row.id) return null;

        return {
          product_id: row.id,
          quantity: qty,
        };
      })
      .filter((r) => r && r.quantity > 0);

    console.log("Sending:", requests); // 🔍 DEBUG

    if (!requests.length) {
      alert(lang === "en" ? "No items selected!" : "ምንም አይነት አልተመረጡም!");
      return;
    }

    try {
      const res = await fetch("/api/request/item", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requests }),
      });

      const data = await res.json();

      if (data.success) {
        alert("Request sent successfully!");
        setRequestData({});
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert(lang === "en" ? "Error sending request" : "ጥያቄ በመላክ ላይ ስህተት");
    }
    return () => controller.abort();
  };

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
    doc.text(
      lang === "en" ? "Pharmacy Stock Report" : "የፋርማሲ ክምችት ሪፖርት",
      14,
      10,
    );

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
        s.variant_id,
        s.name,
        s.brandName,
        s.category,
        `${s.dosageForm ?? ""} ${s.specification ?? ""}`,
        s.minExDate
          ? lang === "en"
            ? new Date(s.minExDate).toLocaleDateString("en-US")
            : formatEthiopianDate(new Date(s.minExDate))
          : "-",
        s.maxExDate
          ? lang === "en"
            ? new Date(s.maxExDate).toLocaleDateString("en-US")
            : formatEthiopianDate(new Date(s.maxExDate))
          : "-",
        s.available ?? 0,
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
          lang === "en" ? "Stock" : "ክምችት",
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
          lang === "en" ? "Max Exp" : "ትልቁ የመበላሻ ቀን",
          lang === "en" ? "Stock" : "ክምችት",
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
        count={4}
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

          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
            <button
              onClick={exportToPDF}
              className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-white py-1 px-3 rounded-md"
            >
              {lang === "en" ? "PDF" : "PDF"}
            </button>

            <button
              onClick={handleSendRequest}
              className="bg-green-600 hover:bg-green-700 cursor-pointer text-white py-1 px-3 rounded-md"
            >
              {lang === "en" ? "Send Request" : "ጥያቄ ይላኩ"}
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
              {lang === "en" ? "Dispensary Item" : "የመዳኒት ቤት እቃዎች"}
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
            {loading && (
              <p className="text-center text-gray-500">
                {lang === "en" ? "Loading stock..." : "ክምችት በመጫን ላይ..."}
              </p>
            )}
            {/* Scroll content */}
            <div className="p-2">
              <StockTable
                rows={filteredRows}
                requestData={requestData}
                setRequestData={setRequestData}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
