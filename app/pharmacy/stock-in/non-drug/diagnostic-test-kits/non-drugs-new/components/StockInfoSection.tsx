"use client";
import { useState, useEffect, useCallback } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DatePickerInput from "@/app/pharmacy/common-components/DatePickerInput";
import { LABELS } from "@/tools/languages";
import { diagnosticKitPack } from "@/tools/constants";

// Error wrapper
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
export default function StockInfoSection({
  setSectionValid,
  setData, // <-- new prop
}: {
  setSectionValid?: (v: boolean) => void;
  setData?: (v: any) => void;
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;
  const [stockedEth, setStockedEth] = useState<any>(null);
  const [stockedDate, setStockedDate] = useState<string>("");
  const [expiryDate, setExpiryDate] = useState<string>("");
  const [expiryEth, setExpiryEth] = useState<any>(null);

  const [packaging, setPackaging] = useState("");
  const [pricePerPack, setPricePerPack] = useState("");
  const [totalUnits, setTotalUnits] = useState("");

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
        newErrors.expiryDate = t.required;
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
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [
    expiryDate,
    packaging,
    pricePerPack,
    totalUnits,
    stockedDate,
    setSectionValid,
    t
  ]);

  // Debounced validation
  useEffect(() => {
    const handler = setTimeout(validateFields, 300);
    return () => clearTimeout(handler);
  }, [validateFields]);

  // Send stock data to parent for Payment calculation
  useEffect(() => {
    if (!setData) return;

    // Convert expiryDate to YYYY-MM-DD if it's valid
    let formattedExpiry: string | null = null;
    if (expiryDate) {
      const d = new Date(expiryDate);
      if (!isNaN(d.getTime())) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        formattedExpiry = `${yyyy}-${mm}-${dd}`;
      }
    }

    setData({
      expiryDate: formattedExpiry,
      packaging: packaging?.trim() || null,
      price_per_pack: pricePerPack ? parseFloat(pricePerPack) : undefined,
      quantity: totalUnits ? parseInt(totalUnits, 10) : undefined,
      stockedDate: stockedDate
        ? new Date(stockedDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
    });
  }, [expiryDate, packaging, pricePerPack, totalUnits, stockedDate, setData]);

  return (
    <section className="space-y-4">
      <h2
        className={`mb-6 text-base font-semibold ${
          status.setting?.theme === "light" ? "text-gray-800" : "text-gray-400"
        }`}
      >
        {lang === "en" ? "Stock Information" : "የመደብር መረጃ"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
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

        <FieldWrapper error={errors.packaging}>
          <SelectField
            label={lang === "en" ? "Packaging" : "ማሸጊያ"}
            name="packaging"
            value={packaging}
            options={diagnosticKitPack}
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
            name="totalUnits"
            type="number"
            value={totalUnits}
            onChange={(e) => setTotalUnits(e.target.value)}
          />
        </FieldWrapper>

        {/* Stocked In Date: respects language */}
        <FieldWrapper error={errors.stockedDate}>
          <DatePickerInput
            label={lang === "en" ? "Stocked In Date" : "መደብር የገባበት ቀን"}
            valueEth={stockedEth}
            valueGregorian={stockedDate}
            onSelectEth={setStockedEth}
            onSelectGregorian={setStockedDate}
            displayEth={true}
          />
        </FieldWrapper>
        {/* <InputField label="Stocked By" name="stockedBy" />
        <InputField label="Supplier Name" name="supplierName" /> */}
      </div>
    </section>
  );
}
