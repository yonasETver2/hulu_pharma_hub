"use client";

import { useState, useEffect, useCallback } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { categoryOptions, generateBatchNumber, typeOptions } from "@/tools/constants";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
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

export default function DrugInfoSection({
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
  const [dosageForm, setDosageForm] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [drugCategory, setDrugCategory] = useState("");
  const [drugType, setDrugType] = useState("");
  const [prescription, setPrescription] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dosageWarning, setDosageWarning] = useState("");

  const alphaNumRegex = /^(?=.*[A-Za-z])[A-Za-z0-9 ()]+$/;
  const dosageRegex = /^(\d{1,4})([a-zA-Z]+)$/;



  const prescriptionOptions = lang === "en" ? ["Yes", "No"] : ["አዎ", "አይ"];

  // ✅ HELPER: match value to option
  const matchOption = (options: string[], value: string | undefined) => {
    if (!value) return "";
    return (
      options.find((o) => o.toLowerCase() === value.trim().toLowerCase()) || ""
    );
  };

  // ✅ LOAD DATA FOR EDIT
  // ✅ LOAD DATA FOR EDIT
  useEffect(() => {
    if (!initialData?.name || initialized) return;

    setGenericName(initialData.name ?? "");
    setBrandName(initialData.brand_name ?? "");
    setDosageForm(initialData.dosage_form ?? "");
    setBatchNumber(initialData.batch_number ?? "");
    setDrugCategory(matchOption(categoryOptions, initialData.category));
    setDrugType(matchOption(typeOptions, initialData.type));

    // --- FIX PRESCRIPTION ---
    const presValue = initialData.is_prescription_required;
    if (
      presValue === 1 ||
      presValue === true ||
      presValue === "1" ||
      presValue === "true"
    ) {
      setPrescription(prescriptionOptions[0]); // "Yes" / "አዎ"
    } else {
      setPrescription(prescriptionOptions[1]); // "No" / "አይ"
    }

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

    if (!dosageForm.trim()) newErrors.dosageForm = t.required;
    else {
      const match = dosageForm.match(dosageRegex);
      if (!match) newErrors.dosageForm = t.dosageForm;
      else if (parseInt(match[1], 10) > 100000)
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
    t
  ]);

  useEffect(() => {
    const timer = setTimeout(validateFields, 300);
    return () => clearTimeout(timer);
  }, [validateFields]);

  // ✅ SEND DATA TO PARENT
  useEffect(() => {
    setData?.({
      name: genericName,
      brand_name: brandName,
      dosage_form: dosageForm,
      category: drugCategory,
      type: drugType,
      specification: initialData?.specification ?? "",
      batch_number: batchNumber?.trim() || null,
      is_prescription_required: prescription === prescriptionOptions[0],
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

  return (
    <section className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md space-y-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {lang === "en" ? "Drug Information" : "የመዳኒት መረጃ"}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FieldWrapper error={errors.genericName}>
          <InputField
            label={t.dosageForm}
            value={genericName}
            onChange={(e) => setGenericName(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.brandName}>
          <InputField
            label={t.brandName}
            value={brandName}
            onChange={(e) => handleBrandChange(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.dosageForm || dosageWarning}>
          <InputField
            label={t.dosageFormMsg}
            value={dosageForm}
            onChange={(e) => setDosageForm(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.drugCategory}>
          <SelectField
            label={t.drugCategory}
            name="drugCategory"
            value={drugCategory}
            options={categoryOptions}
            onChange={(e) => setDrugCategory(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.drugType}>
          <SelectField
            label={t.drugType}
            name="drugType"
            value={drugType}
            options={typeOptions}
            onChange={(e) => setDrugType(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.prescription}>
          <SelectField
            label={t.prescription}
            name="prescription"
            value={prescription}
            options={prescriptionOptions}
            onChange={(e) => setPrescription(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper>
          <InputField
            label={lang === "en" ? "Lot / Batch Number" : "ሎት / ባች ቁጥር"}
            value={batchNumber}
            readOnly
            onChange={(e) => setBatchNumber(e.target.value)}
            helperText={t.batchNumber}
          />
        </FieldWrapper>
      </div>
    </section>
  );
}
