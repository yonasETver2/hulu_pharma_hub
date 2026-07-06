"use client";

import { useState, useEffect, useCallback } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { generateBatchNumber, medicalSupplyPack } from "@/tools/constants";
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

export default function SupplyInfoSection({
  setSectionValid,
  setData,
  initialData,
}: {
  setSectionValid?: (v: boolean) => void;
  setData?: (data: any) => void;
  initialData?: any;
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;
  const [initialized, setInitialized] = useState(false);

  const [genericName, setGenericName] = useState("");
  const [brandName, setBrandName] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [supplyCategory, setSupplyCategory] = useState("");
  const [specification, setSpecification] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  const alphaNumRegex = /^(?=.*[A-Za-z])[A-Za-z0-9 ()]+$/;

  const categoryOptions = medicalSupplyPack

  // ✅ HELPER: match value to option
  const matchOption = (options: string[], value: string | undefined) => {
    if (!value) return "";
    return (
      options.find((o) => o.toLowerCase() === value.trim().toLowerCase()) || ""
    );
  };

  // ✅ LOAD DATA FOR EDIT
  useEffect(() => {
    if (!initialData?.name || initialized) return;

    setGenericName(initialData.name ?? "");
    setBrandName(initialData.brand_name ?? "");
    setBatchNumber(initialData.batch_number ?? "");
    setSupplyCategory(matchOption(categoryOptions, initialData.category));
    setSpecification(initialData.specification ?? "");
    // --- FIX PRESCRIPTION ---
    const presValue = initialData.is_prescription_required;
    if (
      presValue === 1 ||
      presValue === true ||
      presValue === "1" ||
      presValue === "true"
    )
      setInitialized(true);
  }, [initialData, initialized]);

  // ✅ ONLY auto-generate batch when creating
  const handleBrandChange = (value: string) => {
    setBrandName(value);

    if (!initialData && value.trim() !== "") {
      setBatchNumber(generateBatchNumber(value));
    }
  };

  // ✅ VALIDATION
  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!genericName.trim()) newErrors.genericName = t.required;
    else if (!alphaNumRegex.test(genericName))
      newErrors.genericName = t.mustContainLetterNum;
    else if (genericName.trim().length < 2)
      newErrors.genericName = t.atListTwoChar;

    if (!brandName.trim()) newErrors.brandName = t.required;
    else if (!alphaNumRegex.test(brandName))
      newErrors.brandName = t.mustContainLetterNum;
    else if (brandName.trim().length < 2)
      newErrors.brandName = t.atListTwoChar;

    if (!supplyCategory) newErrors.supplyCategory = t.required;

    setErrors(newErrors);
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [genericName, brandName, supplyCategory, setSectionValid,t]);

  useEffect(() => {
    const timer = setTimeout(validateFields, 300);
    return () => clearTimeout(timer);
  }, [validateFields]);

  // ✅ SEND DATA TO PARENT
  useEffect(() => {
    setData?.({
      name: genericName,
      brand_name: brandName,
      category: supplyCategory,
      specification: initialData?.specification ?? "",
      batch_number: batchNumber?.trim() || null,
    });
  }, [genericName, brandName, supplyCategory, batchNumber, setData]);

  return (
    <section className="space-y-4">
      <h2
        className={`text-base font-semibold ${
          status.setting?.theme === "light" ? "text-gray-800" : "text-gray-400"
        }`}
      >
        {lang === "en" ? "Supply Information" : "የአቅርቦት መረጃ"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrapper error={errors.genericName}>
          <InputField
            label={lang === "en" ? "Item Name" : "የአይነት ስም"}
            name="itemName"
            value={genericName}
            onChange={(e) => setGenericName(e.target.value)}
          />
        </FieldWrapper>
        <FieldWrapper error={errors.brandName}>
          <InputField
            label={lang === "en" ? "Brand Name" : "የምርት ስም"}
            name="brandName"
            value={brandName}
            onChange={(e) => handleBrandChange(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.supplyCategory}>
          <SelectField
            label={lang === "en" ? "Category" : "ምድብ"}
            name="supplyCategory"
            options={categoryOptions}
            value={supplyCategory}
            onChange={(e) => setSupplyCategory(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.specification}>
          <InputField
            label={lang === "en" ? "Specification" : "ዝርዝ"}
            name="specification"
            value={specification}
            placeholder={
              lang === "en"
                ? "e.g. test type, quantity, method"
                : "ለምሳሌ የሙከራ አይነት፣ ብዛት፣ ዘዴ"
            }
            onChange={(e) => setSpecification(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper>
          <InputField
            label={lang === "en" ? "Lot / Batch Number" : "ሎት / ባች ቁጥር"}
            value={batchNumber}
            readOnly
            onChange={(e) => setBatchNumber(e.target.value)}
            helperText={lang === "en" ? "uneditable" : "ሊስተካከል የማችል"}
          />
        </FieldWrapper>
      </div>
    </section>
  );
}
