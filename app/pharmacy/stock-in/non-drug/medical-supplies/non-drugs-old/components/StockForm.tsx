"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { generateBatchNumber, medicalSupplyPack } from "@/tools/constants";
import DatePickerInput from "@/app/pharmacy/common-components/DatePickerInput";
import SupplierInfoSection from "@/app/pharmacy/stock-in/components/SupplierInfo";
import PaymentSection from "@/app/pharmacy/stock-in/components/PaymentSection";
import { LABELS } from "@/tools/languages";

const FieldWrapper = ({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: string;
}) => (
  <div className="flex flex-col">
    {children}
    <p className="text-red-500 text-xs mt-1 min-h-[1rem]">{error || " "}</p>
  </div>
);

interface Props {
  itemName: string;
  drugTrade: string;
  onClose: () => void;
  setSectionValid?: (v: boolean) => void;
  setData?: (v: any) => void;
}

export default function StockInForm({
  itemName,
  drugTrade,
  onClose,
  setSectionValid,
  setData,
}: Props) {
  const { status } = useGlobalState();
    const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;
  // const t = LABELS.translations[lang] || LABELS.translations.en;
  const [batchNumber, setBatchNumber] = useState("");

  const [supplierData, setSupplierData] = useState<any>(null);
  const [paymentData, setPaymentData] = useState<any>(null);

  // Stocked Date
  const [stockedEth, setStockedEth] = useState<any>(null);
  const [stockedDate, setStockedDate] = useState<string>("");

  const [packaging, setPackaging] = useState("");
  const [pricePerPack, setPricePerPack] = useState("");
  const [totalUnits, setTotalUnits] = useState("");

  // Expiry Date
  const [expiryDate, setExpiryDate] = useState<string>("");
  const [expiryEth, setExpiryEth] = useState<any>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [priceWarning, setPriceWarning] = useState("");

  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // --- Expiry Date ---
    if (!expiryDate) newErrors.expiryDate = t.required;
    else {
      const [year, month, day] = expiryDate.split("-").map(Number);
      const selectedExpiry = new Date(year, month - 1, day);
      selectedExpiry.setHours(0, 0, 0, 0);
      if (selectedExpiry <= today)
        newErrors.expiryDate = t.required ;
    }

    // --- Packaging ---
    if (!packaging) newErrors.packaging = t.required;

    // --- Price ---
    const price = parseFloat(pricePerPack);
    if (!pricePerPack) newErrors.pricePerPack = t.required;
    else if (isNaN(price) || price <= 0) newErrors.pricePerPack = t.mustPositive;
    else if (price > 200000) setPriceWarning(t.priceWarning);
    else setPriceWarning("");

    // --- Total Units ---
    const total = parseInt(totalUnits, 10);
    if (!totalUnits) newErrors.totalUnits = t.required;
    else if (isNaN(total) || total <= 0) newErrors.totalUnits = t.mustPositive;

    // --- Stocked Date ---
    // --- Stocked Date ---
    if (!stockedDate) {
      newErrors.stockedDate = t.required;
    } else {
      const [year, month, day] = stockedDate.split("-").map(Number);
      const selectedStocked = new Date(year, month - 1, day);
      selectedStocked.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(today.getDate() - 3);
      threeDaysAgo.setHours(0, 0, 0, 0);

      if (selectedStocked > today || selectedStocked < threeDaysAgo) {
        newErrors.stockedDate =
          t.stockMustThree;
      }
    }
    setErrors(newErrors);
    // setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [
    expiryDate,
    packaging,
    pricePerPack,
    totalUnits,
    stockedDate,
    t
    // setSectionValid,
  ]);

  const handleSubmit = async () => {
    const payload = {
      product_name: itemName,
      trade_name: drugTrade,

      batch_number: batchNumber,

      ...stockData,
      ...supplierData,
      ...paymentData,
    };

    const res = await fetch("/api/addBatch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (res.ok) {
      alert( lang === "en" ? "Batch added successfully" : "ባች በተሳካ ሁኔታ ታክሏል");
      onClose();
    } else {
      alert(data.message ||  lang === "en" ? "Error" : "ስተት");
    }
  };
  // Debounced validation
  useEffect(() => {
    const handler = setTimeout(validateFields, 300);
    return () => clearTimeout(handler);
  }, [validateFields]);

  const stockData = {
    expiryDate,
    packaging,
    price_per_pack: pricePerPack ? parseFloat(pricePerPack) : 0,
    quantity: totalUnits ? parseInt(totalUnits, 10) : 0,
    stockedDate,
  };

  const isInitialized = useRef(false);

  useEffect(() => {
    if (!isInitialized.current && drugTrade?.trim()) {
      setBatchNumber(generateBatchNumber(drugTrade));
      isInitialized.current = true;
    }
  }, [drugTrade]);
  return (
    <div className="space-y-6 p-4">
      {/* Stock Info */}
      <section className="space-y-4">
        <h3
          className={`text-base font-semibold ${
            status.setting?.theme === "light"
              ? "text-gray-800"
              : "text-gray-400"
          }`}
        >
          {lang === "en" ? "Stock Information" : "የመደብር መረጃ"}
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {/* Stocked Date */}
          <FieldWrapper error={errors.stockedDate}>
            <DatePickerInput
              label={lang === "en" ? "Stocked Date" : "መደብር የገባበት ቀን"}
              valueEth={stockedEth}
              valueGregorian={stockedDate}
              onSelectEth={setStockedEth}
              onSelectGregorian={setStockedDate}
              displayEth={true}
            />
          </FieldWrapper>

          {/* Expiry Date */}
          <FieldWrapper error={errors.expiryDate}>
            <DatePickerInput
              label={
                lang === "en"
                  ? "Expired Date (Always Gregorian calendar)"
                  : "የመበላሻ ቀን (በግሪጎሪያን አቆጣተር)"
              }
              valueEth={expiryEth}
              valueGregorian={expiryDate}
              onSelectEth={setExpiryEth}
              onSelectGregorian={setExpiryDate}
              displayEth={false} // always Gregorian
            />
          </FieldWrapper>

          {/* ✅ Added for medical supplies */}

          <FieldWrapper error={errors.packaging}>
            <SelectField
              label={lang === "en" ? "Packaging" : "ማሸጊያ"}
              name="packaging"
              options={medicalSupplyPack}
              value={packaging}
              onChange={(e) => setPackaging(e.target.value)}
            />
          </FieldWrapper>

          <FieldWrapper error={errors.pricePerPack || priceWarning}>
            <InputField
              label={lang === "en" ? "Price per Pack / Unit" : "ዋጋ/በመያዣ"}
              name="pricePerUnit"
              type="number"
              value={pricePerPack}
              onChange={(e) => setPricePerPack(e.target.value)}
            />
          </FieldWrapper>

          <FieldWrapper error={errors.totalUnits}>
            <InputField
              label={lang === "en" ? "Total Units" : "አጠቃላይ መጠን"}
              type="number"
              value={totalUnits}
              onChange={(e) => setTotalUnits(e.target.value)}
            />
          </FieldWrapper>

          <FieldWrapper>
            <InputField
              label={lang === "en" ? "Lot / Batch Number" : "ሎት / ባች ቁጥር"}
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              helperText={
                lang === "en"
                  ? "Auto-generated — editable"
                  : "በኮምፑተር የተመረት - ሊስተካከል የሚችል"
              }
            />
          </FieldWrapper>
          {/* <InputField label="Received By" name="receivedBy" /> */}
        </div>
      </section>

      <SupplierInfoSection setData={setSupplierData} />

      {/* Payment */}
      <PaymentSection stockData={stockData} setData={setPaymentData} />

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className={`cursor-pointer rounded border  py-2 ${status.setting?.theme === "light" ? "border-gray-300 px-5 text-gray-600 hover:bg-gray-100 " : "border-gray-300 px-5 text-gray-300 hover:bg-gray-600"} transition`}
        >
          {lang === "en" ? "Cancel" : "ይሰርዝ"}
        </button>

        <button
          onClick={handleSubmit}
          className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
        >
          {lang === "en" ? "Save" : "ይቀመጥ"}
        </button>
      </div>
    </div>
  );
}
