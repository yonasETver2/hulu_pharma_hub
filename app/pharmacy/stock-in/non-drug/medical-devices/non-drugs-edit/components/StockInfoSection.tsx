import { useState, useEffect, useCallback } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DatePickerInput from "@/app/pharmacy/common-components/DatePickerInput";
import { LABELS } from "@/tools/languages";
import { medicalDevicePack } from "@/tools/constants";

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
  setData,
  initialData, // ✅ NEW
}: {
  setSectionValid?: (v: boolean) => void;
  setData?: (v: any) => void;
  initialData?: any; // ✅ NEW
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;
  const [initialized, setInitialized] = useState(false);

  const [stockedEth, setStockedEth] = useState<any>(null);
  const [stockedDate, setStockedDate] = useState<string>("");
  const [expiryDate, setExpiryDate] = useState<string>("");
  const [expiryEth, setExpiryEth] = useState<any>(null);

  const [packaging, setPackaging] = useState("");
  const [pricePerPack, setPricePerPack] = useState("");
  const [totalUnits, setTotalUnits] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [priceWarning, setPriceWarning] = useState("");

  // Helper to format date to yyyy-mm-dd
  const formatDate = (d: string | Date | undefined | null) => {
    if (!d) return "";

    // ✅ FIX: replace space with 'T'
    const safeDate = typeof d === "string" ? d.replace(" ", "T") : d;

    const date = new Date(safeDate);

    if (isNaN(date.getTime())) return "";

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
  };

  // ✅ LOAD DATA FOR EDIT
  useEffect(() => {
    if (!initialData || initialized) return;

    setExpiryDate(
      formatDate(initialData.expiryDate ?? initialData.expiry_date),
    );
    setStockedDate(
      formatDate(initialData.stockedDate ?? initialData.stocked_date),
    );

    setPackaging(initialData.packaging ?? initialData.packing ?? "");
    setPricePerPack(
      initialData.price_per_pack !== undefined &&
        initialData.price_per_pack !== null
        ? String(initialData.price_per_pack)
        : "",
    );
    setTotalUnits(
      initialData.quantity !== undefined && initialData.quantity !== null
        ? String(initialData.quantity)
        : "",
    );

    setInitialized(true);
  }, [initialData, initialized]);

  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Expiry
    if (!expiryDate) newErrors.expiryDate = t.required;
    else {
      const d = new Date(expiryDate);
      d.setHours(0, 0, 0, 0);
      if (d <= today) newErrors.expiryDate = t.expired;
    }

    if (!packaging) newErrors.packaging = t.required;

    const price = parseFloat(pricePerPack);
    if (!pricePerPack) newErrors.pricePerPack = t.required;
    else if (isNaN(price) || price <= 0) newErrors.pricePerPack = t.mustPositive;
    else if (price > 200000) setPriceWarning(t.priceWarning);
    else setPriceWarning("");

    const total = parseInt(totalUnits, 10);
    if (!totalUnits) newErrors.totalUnits = t.required;
    else if (isNaN(total) || total <= 0) newErrors.totalUnits = t.mustPositive;

    // Stocked date
    if (!stockedDate) newErrors.stockedDate = t.required;
    else {
      const d = new Date(stockedDate);
      d.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(today.getDate() - 3);
      threeDaysAgo.setHours(0, 0, 0, 0);

      // if (d > today || d < threeDaysAgo) {
      //   newErrors.stockedDate =
      //     "Stocked date must be today or within last 3 days";
      // }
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

  useEffect(() => {
    const handler = setTimeout(validateFields, 300);
    return () => clearTimeout(handler);
  }, [validateFields]);

  // ✅ SEND DATA TO PARENT
  useEffect(() => {
    if (!setData) return;

    setData({
      expiryDate: expiryDate || null,
      packaging: packaging?.trim() || null,
      price_per_pack: pricePerPack ? parseFloat(pricePerPack) : undefined,
      quantity: totalUnits ? parseInt(totalUnits, 10) : undefined,
      stockedDate: stockedDate || null,
    });
  }, [expiryDate, packaging, pricePerPack, totalUnits, stockedDate, setData]);

  return (
    <section className="space-y-4">
      <h2
        className={`text-base font-semibold ${
          status.setting?.theme === "light" ? "text-gray-800" : "text-gray-400"
        }`}
      >
        {lang === "en" ? "Stock Information" : "የመደብር መረጃ"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Expiry Date: always Gregorian */}
        <FieldWrapper error={errors.expiryDate}>
          <DatePickerInput
            label={
              lang === "en"
                ? "Expiry Date (Always Gregorian calendar)"
                : "የመበላሻ ቀን (በግሪጎሪያን አቆጣተር)"
            }
            valueEth={expiryEth}
            valueGregorian={expiryDate}
            onSelectEth={setExpiryEth}
            onSelectGregorian={setExpiryDate}
            displayEth={false}
          />
        </FieldWrapper>
        <FieldWrapper error={errors.packaging}>
          <SelectField
            label={lang === "en" ? "Packaging" : "ማሸጊያ"}
            value={packaging}
            name="packaging"
            options={medicalDevicePack}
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
            displayEth={false}
          />
        </FieldWrapper>
        {/* <InputField label= {lang === "en" ? "Stocked By" : ""} name="stockedBy" />
        <InputField label="Supplier Name" name="supplierName" /> */}
      </div>
    </section>
  );
}
