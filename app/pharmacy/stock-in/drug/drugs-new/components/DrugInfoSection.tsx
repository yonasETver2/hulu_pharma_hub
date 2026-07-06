"use client";

import { useState, useEffect, useCallback } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { categoryOptions, generateBatchNumber, typeOptions } from "@/tools/constants";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { LABELS } from "@/tools/languages";

type BrandSuggestion = {
  trade_id: number | string;
  trade_name: string;
};

// Declare this outside your main component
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

export default function DrugInfoSection({
  setSectionValid,
  setData, // ✅ add this
}: {
  setSectionValid?: (v: boolean) => void;
  setData?: (data: any) => void; // ✅ add this
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;

  const [genericName, setGenericName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [dosageForm, setDosageForm] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [drugCategory, setDrugCategory] = useState("");
  const [drugType, setDrugType] = useState("");
  const [prescription, setPrescription] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [brandSuggestions, setBrandSuggestions] = useState<BrandSuggestion[]>(
    [],
  );
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dosageWarning, setDosageWarning] = useState("");

  const alphaNumRegex = /^(?=.*[A-Za-z])[A-Za-z0-9 ]+$/;
  const dosageRegex = /^(\d{1,4})([a-zA-Z]+)$/;

  
  const handleBrandChange = async (value: string) => {
    setBrandName(value);

    // Auto-update batch number every time brand changes
    if (value.trim() !== "") {
      setBatchNumber(generateBatchNumber(value));
    } else {
      setBatchNumber(""); // clear batch if brand is empty
    }

    try {
      const res = await fetch(`/api/tradeName/search?query=${value}`);
      const data = await res.json();
      setBrandSuggestions(data || []);
      setShowBrandSuggestions(true);
    } catch (err) {
      console.error("Failed to fetch brand suggestions:", err);
    }
  };

  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!genericName.trim()) newErrors.genericName = t.required;
    else if (!alphaNumRegex.test(genericName))
      newErrors.genericName = t.letterNumCombination;
    else if (genericName.trim().length < 2)
      newErrors.genericName = t.atListTwoChar;

    if (!brandName.trim()) newErrors.brandName = t.required;
    else if (!alphaNumRegex.test(brandName))
      newErrors.brandName = t.letterNumCombination;
    else if (brandName.trim().length < 2) newErrors.brandName = t.atListTwoChar;

    if (!dosageForm.trim()) newErrors.dosageForm = t.required;
    else {
      const match = dosageForm.match(dosageRegex);
      if (!match)
        newErrors.dosageForm =
          "Format: number followed by letters (e.g., 500mg)";
      else if (parseInt(match[1], 10) > 1000000)
        setDosageWarning(t.dosageWarning);
      else setDosageWarning("");
    }

    if (!drugCategory) newErrors.drugCategory = t.required;
    if (!drugType) newErrors.drugType = t.required;
    if (!prescription) newErrors.prescription = t.required;

    setErrors(newErrors);
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [
    genericName,
    brandName,
    dosageForm,
    drugCategory,
    drugType,
    prescription,
    setSectionValid,
    t,
  ]);

  useEffect(() => {
    const timer = setTimeout(validateFields, 300);
    return () => clearTimeout(timer);
  }, [validateFields]);

  useEffect(() => {
    setData?.({
      item_type: "drug", // ✅ ADD THIS
      name: genericName,
      brand_name: brandName,
      dosage_form: dosageForm,
      category: drugCategory,
      type: drugType,
      prescription,
      batch_number: batchNumber?.trim() || null,
    });
  }, [
    genericName,
    brandName,
    dosageForm,
    drugCategory,
    drugType,
    prescription,
    batchNumber,
    setData,
  ]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!genericName || genericName.length < 2) {
        setSuggestions([]);
        return;
      }

      const res = await fetch(`/api/products/search?query=${genericName}`);
      const data = await res.json();

      setSuggestions(data);
      setShowSuggestions(true);
    };

    const debounce = setTimeout(fetchSuggestions, 300);

    return () => clearTimeout(debounce);
  }, [genericName]);

  return (
    <section className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md space-y-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {lang === "en" ? "Drug Information" : "የመዳኒት መረጃ"}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FieldWrapper error={errors.genericName}>
          <div className="relative">
            <InputField
              label={lang === "en" ? "Generic Name" : "የጋራ ስም"}
              value={genericName}
              onChange={(e) => setGenericName(e.target.value)}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
            />

            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-10 bg-white border w-full max-h-40 overflow-y-auto rounded shadow">
                {suggestions.map((item) => (
                  <li
                    key={item.product_id}
                    className="p-2 cursor-pointer hover:bg-gray-200"
                    onClick={() => {
                      setGenericName(item.name); // fill input
                      setShowSuggestions(false); // hide dropdown
                    }}
                  >
                    {item.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FieldWrapper>

        <FieldWrapper error={errors.brandName}>
          <div className="relative">
            <InputField
              label={lang === "en" ? "Brand Name" : "የምርት ስም"}
              value={brandName}
              onChange={(e) => handleBrandChange(e.target.value)}
              onFocus={() => {
                if (brandSuggestions.length > 0) setShowBrandSuggestions(true);
              }}
            />

            {showBrandSuggestions && brandSuggestions.length > 0 && (
              <ul className="absolute z-10 bg-white border w-full max-h-40 overflow-y-auto rounded shadow">
                {brandSuggestions.map((item) => (
                  <li
                    key={item.trade_id}
                    className="p-2 cursor-pointer hover:bg-gray-200"
                    onClick={() => {
                      setBrandName(item.trade_name); // fill input
                      setShowBrandSuggestions(false); // hide dropdown
                    }}
                  >
                    {item.trade_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </FieldWrapper>

        <FieldWrapper error={errors.dosageForm || dosageWarning}>
          <InputField
            label={lang === "en" ? "Dosage Form" : "የቅመም መጠን"}
            value={dosageForm}
            onChange={(e) => setDosageForm(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.drugCategory}>
          <SelectField
            label={lang === "en" ? "Drug Category" : "የመዳኒት ምድብ"}
            name="drugCategory"
            value={drugCategory}
            options={categoryOptions}
            onChange={(e) => setDrugCategory(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.drugType}>
          <SelectField
            label={lang === "en" ? "Drug Type" : "የመዳኒት አይነት"}
            name="drugType"
            value={drugType}
            options={typeOptions}
            onChange={(e) => setDrugType(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.prescription}>
          <SelectField
            label={lang === "en" ? "Prescription required" : "ማዘዣ ያስፈልጋል"}
            name="prescription"
            value={prescription}
            options={lang === "en" ? ["Yes", "No"] : ["አዎ", "አይ"]}
            onChange={(e) => setPrescription(e.target.value)}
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
      </div>
    </section>
  );
}
