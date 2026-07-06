"use client";

import { useState, useEffect } from "react";
import DispensaryQRCode from "./DispensaryQRCode";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useRouter } from "next/navigation";
import QrScannerNative from "./QrScannerNative";
import LotScanner from "./LotScanner";
import { formatEthiopianDate, formatEthiopianDateMDY } from "@/tools/constants";
import { CheckCircleIcon } from "@heroicons/react/24/solid";

function Info({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className={`font-medium ${highlight ? "text-green-600 text-lg" : ""}`}>
        {value}
      </p>
    </div>
  );
}

type Drug = {
  name: string;
  genericName: string;
  isPrescriptionRequired: number;
  brandName: string;
  category: string;
  dosageForm: string;
  type: string;
  expireDate: string;
  packing: string;
  price: number;
  vat: number;
  total: number;
  batch_id: number;
  variant_id: number;
  recommendation: string;
};

type NonDrug = {
  name: string;
  brandName: string;
  isPrescriptionRequired: number;
  category: string;
  specification: string;
  expireDate: string;
  packing: string;
  price: number;
  vat: number;
  total: number;
  batch_id: number;
  variant_id: number;
  recommendation: string;
};

export default function Dispensary() {
  const { status, menuVisible, setMenuVisible, casherCart, setCasherCart } =
    useGlobalState();
  const theme = status.setting.theme;
  const lang = status.setting?.lang;
  const router = useRouter();
  const [suggestions, setSuggestions] = useState([]);

  const [lotNumber, setLotNumber] = useState<string>("");
  const [batchNumber, setBatchNumber] = useState<string>("");
  const [drugData, setDrugData] = useState<Drug | null>(null);
  const [nonDrugData, setNonDrugData] = useState<NonDrug | null>(null);
  const [quant, setQuant] = useState(0);
  const [showReceived, setShowReceived] = useState(false);
  // QR Scan & Approve
  const [qrScannedData, setQrScannedData] = useState<any>(null);
  const [workerApproved, setWorkerApproved] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [dispatchList, setDispatchList] = useState<any[]>([]);
  const [loadingDispatch, setLoadingDispatch] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleOpenReceived = async () => {
    const controller = new AbortController();
    setShowReceived(true);
    setLoadingDispatch(true);

    try {
      const res = await fetch("/api/dispatch/list"); // ✅ GET

      if (!res.ok) {
        console.error(lang === "en" ? "API failed:" : "የAPI ስተት", res.status);
        return;
      }

      const data = await res.json();

      if (data.success) {
        setDispatchList(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDispatch(false);
    }
    return () => controller.abort();
  };

  const approveReceipt = async (reportId?: number) => {
    const controller = new AbortController();
    const id = reportId || qrScannedData?.report_id;
    if (!id) return;

    try {
      const res = await fetch("/api/dispatch/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report_id: id }),
      });

      const data = await res.json();

      if (data.success) {
        alert(lang === "en" ? "Approved successfully!" : "በተሳካ ሁኔታ ፀድቋል!");

        // refresh list
        setDispatchList((prev) => prev.filter((r) => r.report_id !== id));
      }
    } catch (err) {
      console.error(err);
    }
    return () => controller.abort();
  };

  const rejectReceipt = async (reportId?: number) => {
    const controller = new AbortController();

    const id = reportId || qrScannedData?.report_id;
    if (!id) return;

    try {
      const res = await fetch("/api/dispatch/reject", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ report_id: id }),
      });

      const data = await res.json();

      if (data.success) {
        alert(lang === "en" ? "Rejected successfully!" : "በተሳካ ሁኔታ ውድቅ ተደርጓል!");

        // remove from UI
        setDispatchList((prev) => prev.filter((r) => r.report_id !== id));
      }
    } catch (err) {
      console.error(err);
    }
    return () => controller.abort();
  };

  const setError = (msg: string) => {
    setErrorMsg(msg);
    alert(msg);
  };

  const handleAdd = () => {
    if (!selectedBatch) {
      setError("Please select a batch first");
      return;
    }

    setQuant((prev) => {
      if (prev + 1 > Number(selectedBatch.quantity)) {
        setError("Cannot exceed available batch quantity");
        return prev;
      }

      setErrorMsg(""); // no alert here
      return prev + 1;
    });
  };
  const handleReduce = () => {
    setQuant((prev) => {
      const next = prev > 0 ? prev - 1 : 0;

      if (next < Number(selectedBatch?.quantity)) {
        setErrorMsg("");
      }

      return next;
    });
  };

  const handleQRScan = async (qrString: string) => {
    const controller = new AbortController();

    try {
      let parsedData;

      if (qrString.startsWith("{")) {
        parsedData = JSON.parse(qrString);
      } else if (qrString.includes("data=")) {
        const url = new URL(qrString);
        const encoded = url.searchParams.get("data");
        if (!encoded) throw new Error("No data param");
        parsedData = JSON.parse(atob(encoded));
      } else {
        throw new Error(
          lang === "en" ? "Unsupported QR format" : "የማይደገፍ የQR ቅርጸት",
        );
      }

      const audio = new Audio("/audio/beep.mp3");
      audio.play().catch(() => {});

      // 🚨 THIS IS THE IMPORTANT CHANGE
      const res = await fetch("/api/dispatch/get", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          report_id: parsedData.report_id,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setQrScannedData(data.data[0]); // ✅ REAL DB DATA
        setShowReceived(true); // open modal
      }
    } catch (err) {
      console.error(
        lang === "en" ? "Invalid QR data:" : "ልክ ያልሆነ የQR መረጃ:",
        err,
      );
    }
    return () => controller.abort();
  };

  // Auto-search effect whenever lotNumber changes
  useEffect(() => {
    if (!lotNumber) return;

    const fetchData = async () => {
      try {
        const res = await fetch("/api/products/byBatch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batch_number: lotNumber }),
        });

        const data = await res.json();

        if (!data.success) return;

        const item = data.data;

        if (item.item_type === "drug") {
          setDrugData({
            name: item.product_name,
            genericName: item.product_name,
            brandName: item.trade_name,
            isPrescriptionRequired: item.is_prescription_required,
            category: item.category,
            dosageForm: item.dosage_form,
            type: item.variant_type,
            expireDate: new Date(item.expiry_date).toISOString().split("T")[0],
            packing: item.packing,

            price: item.cost_price,
            vat: 0,

            total: item.selling_price,
            batch_id: item.batch_id,
            variant_id: item.variant_id,
            recommendation:
              lang === "en"
                ? "Auto-calculated from batch + profit margin"
                : "ከባች + የትርፍ ህዳግ በራስ-የተሰላ",
          });

          setNonDrugData(null);
        } else {
          setNonDrugData({
            name: item.product_name,
            brandName: item.trade_name,
            isPrescriptionRequired: item.is_prescription_required,
            category: item.category,
            specification: item.specification,
            expireDate: new Date(item.expiry_date).toISOString().split("T")[0],
            packing: item.packing,
            price: item.cost_price,
            vat: 0,
            total: item.selling_price,
            batch_id: item.batch_id,
            variant_id: item.variant_id,
            recommendation:
              lang === "en"
                ? "Auto-calculated from batch + profit margin"
                : "ከባች + የትርፍ ህዳግ በራስ-የተሰላ",
          });

          setDrugData(null);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [lotNumber]);

  // batch suggestion
  useEffect(() => {
    if (!lotNumber) {
      setSuggestions([]);
      setDrugData(null);
      setNonDrugData(null);
      return;
    }

    const controller = new AbortController();

    const delay = setTimeout(async () => {
      try {
        const res = await fetch("/api/batch/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: lotNumber }),
          signal: controller.signal,
        });

        const data = await res.json();

        if (data.success) {
          setSuggestions(data.data);
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      }
    }, 300);

    return () => {
      clearTimeout(delay);
      controller.abort(); // ✅ now safe
    };
  }, [lotNumber]);

  const toChasher = () => {
    if (!selectedBatch) {
      setErrorMsg(lang === "en" ? "Please select a batch" :  "እባኮ ባች ይምረጡ");
      return;
    }

    if (quant <= 0) {
      setErrorMsg( lang === "en" ? "Quantity must be greater than 0" : "መጠኑ ከ0 በላይ መሆን አለበት");
      return;
    }

    if (quant > selectedBatch.quantity) {
      setErrorMsg( lang === "en" ? "Quantity exceeds batch stock" : "ብዛት ከባች ክምችት በልጧል");
      return;
    }

    if (quant === 0) return;

    let item = null;

    if (drugData) {
      item = {
        cart_id: crypto.randomUUID(),
        batch_id: selectedBatch.batch_id,
        batch_number: selectedBatch.batch_number, // ✅ IMPORTANT
        variant_id: selectedBatch.variant_id,
        name: drugData.name,
        tradeName: drugData.brandName,
        form: drugData.dosageForm,
        type: drugData.type,
        qty: quant,
        price: drugData.price,
        vat: drugData.vat,
        total: drugData.total * quant,
      };
    }

    if (nonDrugData) {
      item = {
        cart_id: crypto.randomUUID(),
        batch_id: selectedBatch.batch_id,
        batch_number: selectedBatch.batch_number, // ✅ IMPORTANT
        variant_id: selectedBatch.variant_id,
        name: nonDrugData.name,
        tradeName: nonDrugData.brandName,
        specification: nonDrugData.specification,
        qty: quant,
        price: nonDrugData.price,
        vat: nonDrugData.vat,
        total: nonDrugData.total * quant,
      };
    }

    if (!item) return;

    setCasherCart((prev) => [...prev, item]);

    setQuant(0);
    setLotNumber("");
    setDrugData(null);
    setNonDrugData(null);

    setTimeout(() => {
      router.push("../pharmacy/casher");
    }, 100);
  };

  const handleDispensary = () => {
    router.push("../pharmacy/dispensary_list");
  };

  const encodedDrug = btoa(
    encodeURIComponent(
      JSON.stringify({
        name: drugData?.name,
        genericName: drugData?.genericName,
        brandName: drugData?.brandName,
        category: drugData?.category,
        dosageForm: drugData?.dosageForm,
        expireDate: drugData?.expireDate,
        total: drugData?.total,
        recommendation: drugData?.recommendation,
      }),
    ),
  );

  const encodedNonDrug = btoa(
    encodeURIComponent(
      JSON.stringify({
        name: nonDrugData?.name,
        brandName: nonDrugData?.brandName,
        category: nonDrugData?.category,
        specification: nonDrugData?.specification,
        expireDate: nonDrugData?.expireDate,
        total: nonDrugData?.total,
        recommendation: nonDrugData?.recommendation,
      }),
    ),
  );

  const handelTopScanner = () => {
    const audio = new Audio("/audio/beep.mp3");
    audio.play().catch(() => {});
    setShowScanner(false);
  };

  useEffect(() => {
    const savedLot = localStorage.getItem("lotNumber");
    if (savedLot) {
      setLotNumber(String(savedLot));
    }
  }, []);

  useEffect(() => {
    if (lotNumber.trim() !== "") {
      localStorage.setItem("lotNumber", lotNumber);
    } else {
      localStorage.removeItem("lotNumber");
    }
  }, [lotNumber]);

  return (
    <div className="p-6 space-y-6  mx-auto">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={4}
      />

      <div
        className={`text-3xl font-bold sticky top-14 z-40 py-2 ${
          theme === "light"
            ? "bg-white text-gray-800"
            : "bg-black text-gray-500"
        } shadow-sm flex justify-between items-center`}
      >
        <h1> {lang === "en" ? "Dispensary" : "መዳኒት ቤት"}</h1>

        <button
          onClick={handleDispensary}
          className="bg-blue-500 hover:bg-blue-400 cursor-pointer text-white text-sm rounded-md py-1 px-2"
        >
          {lang === "en" ? "List Items" : "አይነቶችን ይዘርዝሩ"}
        </button>
      </div>

      <div className="flex  items-center gap-2">
        <button
          onClick={() => setShowScanner(true)}
          className=" z-30 cursor-pointer bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-full shadow-lg"
        >
          <QrCodeIcon className="w-6 h-6" />
        </button>
        <button
          onClick={handleOpenReceived}
          className="cursor-pointer py-1 px-2 text-white rounded-sm bg-[#4700fe] hover:bg-[#4800fed4]"
        >
          {lang === "en" ? "Received Items" : "የተረከቡት እቃዎች"}
        </button>
      </div>

      {showReceived && (
        <div className="fixed inset-0 z-999 bg-black/40 backdrop-blur-sm flex justify-center items-center">
          <div className="w-full max-w-lg bg-white/90 rounded-xl shadow-xl p-4 relative">
            {/* Close */}
            <button
              onClick={() => setShowReceived(false)}
              className="absolute top-2 right-3 text-gray-600 hover:text-red-500"
            >
              ✕
            </button>

            <h2 className="text-lg font-semibold text-center mb-3">
              {lang === "en" ? "Received Items" : "የተረከቡ እቃዎች"}
            </h2>
            {/* Loading */}
            {loadingDispatch && (
              <p className="text-center text-gray-500">
                {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
              </p>
            )}

            {/* LIST FROM DATABASE */}
            {dispatchList.length > 0 && (
              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                {dispatchList.map((report: any) => (
                  <div
                    key={report.report_id}
                    className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-sm bg-white dark:bg-gray-900 hover:shadow-md transition"
                  >
                    {/* HEADER */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-bold text-lg text-gray-800 dark:text-gray-100">
                          {lang === "en" ? "Report #" : "ሪፖርት #"}
                          {report.report_id}
                        </p>

                        <p className="text-sm text-gray-500">
                          👤 {lang === "en" ? "Storeman" : "የስቶር ሰራተኛ"}:{" "}
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {report.storeman_name || "Unknown"}
                          </span>
                        </p>

                        <p className="text-sm text-gray-500">
                          🧑 {lang === "en" ? "Worker" : "ሰራተኛ"}:{" "}
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {report.worker_name || "Unknown"}
                          </span>
                        </p>
                      </div>

                      {/* STATUS BADGE */}
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${
                          report.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>

                    {/* DATE */}
                    <div className="text-xs text-gray-500 mb-3">
                      📅 {lang === "en" ? "Created" : "የተፈጠረው"}:{" "}
                      {new Date(report.created_at).toLocaleString()}
                      <br />
                      📦 {lang === "en" ? "Dispatched" : "ወደ መዳኒት ቤት"}:{" "}
                      {report.dispatched_date
                        ? new Date(report.dispatched_date).toLocaleString()
                        : `${lang === "en" ? "Not yet" : "ገናነው"}`}
                    </div>

                    {/* ITEMS */}
                    <div className="space-y-2">
                      {report.items.map((item: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-lg"
                        >
                          <div>
                            <p className="font-medium text-gray-800 dark:text-gray-100">
                              {item.product_name}
                            </p>

                            <p className="text-xs text-gray-500">
                              {item.trade_name} • {item.dosage_form}
                            </p>

                            {/* NEW: Batch + Expiry */}
                            <p className="text-xs text-gray-400 mt-1">
                              {lang === "en" ? "Batch:" : "ባች:"}{" "}
                              <span className="font-medium">
                                {item.batch_number}
                              </span>{" "}
                              | {lang === "en" ? "Exp" : "መበላሻ ጊዜ"}:{" "}
                              <span className="font-medium">
                                {lang === "en"
                                  ? new Date(
                                      item.expiry_date,
                                    ).toLocaleDateString()
                                  : formatEthiopianDateMDY(
                                      new Date(item.expiry_date),
                                    )}
                              </span>
                            </p>
                          </div>

                          <div className="text-sm font-bold text-blue-600">
                            {lang === "en" ? "Qty" : "ብዛት"}: {item.quantity}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* BUTTON */}
                    <div className="flex justify-end gap-2 mt-4">
                      {/* APPROVE */}
                      <button
                        onClick={() => approveReceipt(report.report_id)}
                        className="bg-green-600 hover:bg-green-500 cursor-pointer text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
                      >
                        {lang === "en" ? "Approve" : "ማረጋገጥ"}
                      </button>

                      {/* REJECT */}
                      <button
                        onClick={() => rejectReceipt(report.report_id)}
                        className="bg-red-600 hover:bg-red-400 cursor-pointer text-white px-4 py-2 rounded-lg text-sm font-medium shadow-sm transition"
                      >
                        {lang === "en" ? "Reject" : "መሰረዝ"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showScanner && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center">
          <div className="bg-white rounded-lg p-4 w-full max-w-md relative shadow-xl">
            {/* Close button */}
            <button
              onClick={() => handelTopScanner()}
              className="cursor-pointer absolute top-2 right-2 text-gray-600 hover:text-red-500"
            >
              ✕
            </button>

            <h3 className="text-center font-semibold mb-2">
              {" "}
              {lang === "en" ? "Scan QR" : "QR ን ይቃኙ"}{" "}
            </h3>

            <QrScannerNative
              onScan={(data) => {
                handleQRScan(data);
                setShowScanner(false); // auto close after scan
              }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Search & Results */}
        <div className="flex-1 space-y-4">
          <div className="flex space-x-2 items-center">
            <div className="relative w-full">
              <p className="text-end">
                {lang === "en" ? "Batch" : "ባች"}:{" "}
                <span className="font-medium">{batchNumber}</span>
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={
                    lang === "en"
                      ? "Enter Lot / Batch Number"
                      : "ሎት / ባች ቁጥር ያስገቡ"
                  }
                  value={lotNumber}
                  onChange={(e) => setLotNumber(String(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg p-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {/* 🔥 FLOATING SUGGESTIONS */}
                <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-y-auto max-h-72 backdrop-blur-sm">
                  {suggestions
                    .filter((s: any) => Number(s.quantity) > 0)
                    .map((s: any, index: number) => {
                      const isSelected = selectedBatch?.batch_id === s.batch_id;

                      return (
                        <div
                          key={`${s.variant_id}-${index}`}
                          onClick={() => {
                            setSelectedBatch(s);
                            // setLotNumber(String(s.batch_number));
                            setBatchNumber(String(s.batch_number));
                            setSuggestions([]);
                            setErrorMsg("");
                          }}
                          className={`group px-4 py-3 cursor-pointer transition-all border-b last:border-b-0 flex justify-between items-center
          ${isSelected ? "bg-blue-50 border-l-4 border-blue-500" : "hover:bg-gray-50"}
        `}
                        >
                          <div className="flex-1">
                            <p className="font-semibold">{s.product_name}</p>
                            <p className="text-xs text-gray-500">
                              {s.trade_name} • {s.dosage_form} {s.specification}{" "}
                              • {s.type}
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                              {lang === "en" ? "Batch" : "ባች"}: {s.batch_number} | Exp:{" "}
                              {new Date(s.expiry_date).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm font-bold text-blue-600">
                                {s.quantity}
                              </p>
                            </div>

                            {isSelected ? (
                              <CheckCircleIcon className="w-6 h-6 text-green-600" />
                            ) : (
                              <div className="w-6 h-6 border rounded-full" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>

                <button
                  onClick={() => setShowScanner(true)} // opens scanner
                  className="flex cursor-pointer items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full shadow-md transition"
                >
                  <QrCodeIcon className="w-6 h-6 text-gray-700" />
                </button>
              </div>
            </div>
          </div>

          {showScanner && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center">
              <div className="bg-white rounded-lg p-4 w-full max-w-md relative shadow-xl">
                <button
                  onClick={() => setShowScanner(false)}
                  className="absolute top-2 right-2 text-gray-600 hover:text-red-500"
                >
                  ✕
                </button>

                <h3 className="text-center font-semibold mb-2">
                  {lang === "en" ? "Scan Lot/Batch" : "ሎት / ባች ይቃኙ"}
                </h3>

                <LotScanner
                  onScan={(data) => {
                    setLotNumber(String(data));
                    setShowScanner(false); // close scanner
                  }}
                />
              </div>
            </div>
          )}

          <div
            className={`flex flex-wrap justify-end items-end gap-4 p-2 rounded-xl shadow-md ${
              theme === "light" ? "bg-gray-100" : "bg-gray-700"
            }`}
          >
            {/* Packing Info */}
            <div className="text-center">
              <p
                className={`text-sm font-semibold ${theme === "light" ? "text-gray-700" : "text-gray-300"}`}
              >
                {lang === "en" ? "Packing" : "ማሸጊያ"}
              </p>
              <p
                className={`text-md py-1.5  ${theme === "light" ? "text-gray-500" : "text-gray-400"}`}
              >
                {drugData?.packing ?? nonDrugData?.packing}
              </p>
            </div>

            {/* Quantity */}
            <div className="text-center">
              <div className="space-y-1">
                <p
                  className={`text-sm font-semibold ${theme === "light" ? "text-gray-700" : "text-gray-300"}`}
                >
                  {lang === "en" ? "Quantity" : "መጠን"}
                </p>

                <input
                  type="number"
                  min={0}
                  max={selectedBatch?.quantity || 0}
                  value={quant}
                  onChange={(e) => {
                    let value = Number(e.target.value);

                    if (isNaN(value)) value = 0;

                    // prevent negative
                    if (value < 0) value = 0;

                    // prevent exceeding stock
                    if (
                      selectedBatch &&
                      value > Number(selectedBatch.quantity)
                    ) {
                      setErrorMsg( lang === "en" ? "Quantity exceeds batch stock" : "ብዛት ከባች ክምችት በልጧል");
                      value = Number(selectedBatch.quantity);
                    } else {
                      setErrorMsg("");
                    }

                    setQuant(value);
                  }}
                  className={`min-w-4 text-center border rounded-md px-2 py-0.5 text-lg font-medium ${
                    theme === "light"
                      ? "bg-white text-gray-800 border-gray-300"
                      : "bg-gray-800 text-gray-200 border-gray-600"
                  }`}
                />
              </div>
            </div>

            {/* Increment / Decrement Buttons */}
            <div className="flex space-x-2">
              <button
                onClick={handleAdd}
                className="w-10 h-10 cursor-pointer flex items-center justify-center bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition"
              >
                +
              </button>
              <button
                onClick={handleReduce}
                className="w-10 h-10 cursor-pointer flex items-center justify-center bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition"
              >
                -
              </button>
            </div>

            {/* Send to Casher */}
            <div>
              <button
                onClick={toChasher}
                className="bg-blue-600 hover:bg-blue-400 cursor-pointer text-white font-medium px-4 py-2 rounded-lg shadow-md transition"
              >
                {lang === "en" ? "Send to Casher" : "ወደ ገንዘብ ተቀባይ ይላኩ"}
              </button>
            </div>
          </div>

          {/* Display Result */}
          {drugData && (
            <div
              className={`rounded-2xl shadow-lg p-6 transition ${
                theme === "light"
                  ? "bg-white border"
                  : "bg-gray-800 border-gray-700"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-green-600">
                  {drugData.name}
                </h2>

                <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  {lang === "en" ? "Drug" : "መዳኒት"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <Info
                  label={lang === "en" ? "Generic" : "የጋራ ስም"}
                  value={drugData.genericName}
                />
                <Info
                  label={lang === "en" ? "Brand" : "የምርት ስም"}
                  value={drugData.brandName}
                />
                <Info
                  label={lang === "en" ? "Category" : "ምድብ"}
                  value={drugData.category}
                />
                <Info
                  label={lang === "en" ? "Form" : "ቅመም"}
                  value={drugData.dosageForm}
                />
                <Info
                  label={lang === "en" ? "Expire" : "የሚበላሽበት"}
                  value={
                    lang === "en"
                      ? new Date(drugData.expireDate).toLocaleString("en-US", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",

                          // optional (AM/PM)
                        })
                      : formatEthiopianDate(new Date(drugData.expireDate))
                  }
                />

                {/* <Info
                  label={lang === "en" ? "Price" : "ዋጋ"}
                  value={`${Number(drugData.price).toLocaleString("en-US")}  ${lang === "en" ? "ETB" : "ብር"}`}
                  highlight
                /> */}

                <Info
                  label={lang === "en" ? "Selling Price" : "መሸጫ ዋጋ"}
                  value={`${Number(drugData.total).toLocaleString("en-US")} ${lang === "en" ? "ETB" : "ብር"}`}
                  highlight
                />
              </div>

              <div className="flex justify-end">
                {drugData.isPrescriptionRequired === 1 && (
                  <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-md w-fit">
                    <span>⚠️</span>
                    <span className="text-sm font-medium">
                      {lang === "en" ? "Prescription Required" : "ማዘዣ ያስፈልጋል"}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">
                💊 {drugData.recommendation}
              </div>
            </div>
          )}

          {nonDrugData && (
            <div
              className={`rounded-2xl shadow-lg p-6 transition ${
                theme === "light"
                  ? "bg-white border"
                  : "bg-gray-800 border-gray-700"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-yellow-600">
                  {nonDrugData.name}
                </h2>

                <span className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                  {lang === "en" ? "Non-Drug" : "መዳኒት ያልሆኑ"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <Info
                  label={lang === "en" ? "Brand" : "የምርት ስም"}
                  value={nonDrugData.brandName}
                />
                <Info
                  label={lang === "en" ? "Category" : "ምድብ"}
                  value={nonDrugData.category}
                />
                <Info
                  label={lang === "en" ? "Specification" : "ዝርዝር"}
                  value={nonDrugData.specification}
                />
                <Info
                  label={lang === "en" ? "Expire" : "የሚበላሽበት"}
                  value={
                    lang === "en"
                      ? new Date(nonDrugData.expireDate).toLocaleString(
                          "en-US",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",

                            // optional (AM/PM)
                          },
                        )
                      : formatEthiopianDate(new Date(nonDrugData.expireDate))
                  }
                />

                {/* <Info
                  label={lang === "en" ? "Price" : "ዋጋ"}
                  value={`${Number(nonDrugData.price).toLocaleString("en-US")} ${lang === "en" ? "ETB" : "ብር"}`}
                  highlight
                /> */}

                <Info
                  label={lang === "en" ? "Total" : "አጠቃላይ"}
                  value={`${Number(nonDrugData.total).toLocaleString("en-US")} ${lang === "en" ? "ETB" : "ብር"}`}
                  highlight
                />
              </div>

              <div className="mt-4 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm">
                🩺 {nonDrugData.recommendation}
              </div>
            </div>
          )}

          {!drugData && !nonDrugData && lotNumber && (
            <p className="text-red-600 mt-2 font-medium">
              {lang === "en"
                ? "No item found for this Lot/Batch."
                : "ለዚህ ሎት/ባች ምንም አይነት አልተገኘም"}
            </p>
          )}
        </div>

        {/* QR Scanner */}
        <div
          className={`w-full lg:w-96 rounded-lg overflow-hidden shadow-lg ${
            theme === "light" ? "bg-gray-50" : "bg-gray-600"
          }`}
        >
          <h3
            className={`text-lg font-semibold mb-2 mt-2 ${
              theme === "light" ? "text-gray-700" : "text-gray-300"
            } text-center`}
          >
            {lang === "en" ? "Scan QR Code" : "የQR ኮድን ይቃኙ"}
          </h3>

          {/* QR Generator */}
          {drugData && (
            <DispensaryQRCode
              data={`${window.location.origin}/scan?data=${encodedDrug}`}
            />
          )}

          {nonDrugData && (
            <DispensaryQRCode
              data={`${window.location.origin}/scan?data=${encodedNonDrug}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}
