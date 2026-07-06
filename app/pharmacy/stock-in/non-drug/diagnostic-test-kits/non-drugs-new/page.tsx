"use client";
import { useRef, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "@/app/components/menu/SideMenu";
import SupplyInfoSection from "./components/SupplyInfoSection";
import StockInfoSection from "./components/StockInfoSection";
import PaymentSection from "../../../components/PaymentSection";
import SupplierInfoSection from "../../../components/SupplierInfo";
import { useSession } from "next-auth/react";

export default function SupplyStockInNew() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;

  // Section validation state
  const [nonDrugInfoValid, setNonDrugInfoValid] = useState(false);
  const [stockInfoValid, setStockInfoValid] = useState(false);
  const [supplierInfoValid, setSupplierInfoValid] = useState(false);
  const [paymentInfoValid, setPaymentInfoValid] = useState(false);
  const [stockData, setStockData] = useState<any>({});
  const [paymentData, setPaymentData] = useState<any>({});
  const [supplierData, setSupplierData] = useState<any>({});
  const [supplyInfoData, setSupplyInfoData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // Refs for scrolling + highlighting
  const nonDrugRef = useRef<HTMLDivElement>(null);
  const stockRef = useRef<HTMLDivElement>(null);
  const supplierRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();

  // Highlight invalid section briefly
  const highlightSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return;

    ref.current.classList.add("ring-2", "ring-red-500");
    ref.current.scrollIntoView({ behavior: "smooth", block: "center" });

    setTimeout(() => {
      ref.current?.classList.remove("ring-2", "ring-red-500");
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    const controller = new AbortController();
    e.preventDefault();

    if (loading) return;
    setLoading(true);

    try {
      if (!nonDrugInfoValid) {
        highlightSection(nonDrugRef);
        return;
      }

      if (!stockInfoValid) {
        highlightSection(stockRef);
        return;
      }

      if (!supplierInfoValid) {
        highlightSection(supplierRef);
        return;
      }

      if (!paymentInfoValid) {
        highlightSection(paymentRef);
        return;
      }

      // ✅ USE YOUR STATES HERE
      const batchNumber = supplyInfoData?.batch_number?.trim();

      const stock = {
        quantity: stockData.quantity || 0,
        price_per_pack: stockData.price_per_pack || 0,
        packaging: stockData.packaging || null,
        expiryDate: stockData.expiryDate || null,
        stocked_date: stockData.stockedDate || null,
      };

      const body = {
        supplier: supplierData || {},
        product: supplyInfoData || {},
        batch: { batch_number: batchNumber },
        stock,
        payment: paymentData || {},
        userId: session?.user?.id,
      };

      const res = await fetch("/api/stockIn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const result = await res.json();

      if (!res.ok) {
        console.log("API ERROR:", result);

        alert(result?.error || (lang === "en" ? "API failed" : "API አልተሳካም"));

        return;
      }

      alert(lang === "en" ? "Saved successfully!" : "በተሳካ ሁኔታ ተቀምጧል!");
    } catch (err: any) {
      console.error(err);
      alert(
        lang === "en" ? "Error saving: " : "በማስቀመጥ ላይ ስህተት: " + err.message,
      );
    } finally {
      setLoading(false); // ✅ VERY IMPORTANT
    }
    return () => controller.abort();
  };

  const formBg =
    status.setting?.theme === "light" ? "bg-gray-50" : "bg-gray-800";
  const formText =
    status.setting?.theme === "light" ? "text-gray-900" : "text-gray-400";

  return (
    <div className={`min-h-screen px-4 py-6 sm:px-6 `}>
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={1}
      />

      <div className="mx-auto max-w-6xl">
        <div
          className={`sticky top-14 z-40  ${status.setting?.theme === "light" ? "bg-white" : "bg-black"}  px-4 shadow-sm `}
        >
          <h1
            className={`mb-6 text-xl py-2 font-bold ${
              status.setting?.theme === "light"
                ? "text-gray-900"
                : "text-gray-400"
            } sm:text-2xl`}
          >
            {lang === "en"
              ? "Add New Diagnostic Test Kits"
              : "አዲስ የመመርመሪያ ኪት ስብስቦችን ይጨምሩ"}
          </h1>
        </div>

        <form
          className={`space-y-8 rounded-2xl ${formBg}  p-4 shadow-sm sm:p-6`}
          onSubmit={handleSubmit}
        >
          <SupplyInfoSection
            setSectionValid={setNonDrugInfoValid}
            setData={setSupplyInfoData}
          />

          <div ref={stockRef}>
            <StockInfoSection
              setSectionValid={setStockInfoValid}
              setData={setStockData}
            />
          </div>

          <div ref={supplierRef}>
            <SupplierInfoSection
              setSectionValid={setSupplierInfoValid}
              setData={setSupplierData}
            />
          </div>

          <div ref={paymentRef}>
            <PaymentSection
              setSectionValid={setPaymentInfoValid}
              setData={setPaymentData}
              stockData={stockData}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                !nonDrugInfoValid ||
                !stockInfoValid ||
                !supplierInfoValid ||
                !paymentInfoValid
              }
              className={`cursor-pointer rounded-xl px-6 py-2 text-sm font-medium text-white transition
                ${
                  nonDrugInfoValid &&
                  stockInfoValid &&
                  supplierInfoValid &&
                  paymentInfoValid
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
            >
              {lang === "en" ? "Save" : "ይቀመጥ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
