import { useState, useEffect, useCallback } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { generateBatchNumber, medicalDeviceType } from "@/tools/constants";
import { LABELS } from "@/tools/languages";

type BrandSuggestion = {
  trade_id: number | string;
  trade_name: string;
};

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
  const [batchNumber, setBatchNumber] = useState("");
  const [supplyCategory, setSupplyCategory] = useState("");
  const [specification, setSpecification] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [brandSuggestions, setBrandSuggestions] = useState<BrandSuggestion[]>([]);
  const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
  const [specSuggestions, setSpecSuggestions] = useState<string[]>([]);
  const [showSpecSuggestions, setShowSpecSuggestions] = useState(false);
  const [nonDrugType, setNonDrugType] = useState("medical_devices");

  const [errors, setErrors] = useState<Record<string, string>>({});

 const alphaNumRegex = /^(?=.*[A-Za-z])[A-Za-z0-9 ()]+$/;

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

  const handleSpecChange = async (value: string) => {
    setSpecification(value);

    try {
      const res = await fetch(`/api/specification/search?query=${value}`);
      const data = await res.json();

      setSpecSuggestions(data || []);
      setShowSpecSuggestions(true);
    } catch (err) {
      console.error("Spec fetch error:", err);
    }
  };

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
    if (!specification) newErrors.specification = t.required;

    setErrors(newErrors);
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [genericName, brandName, supplyCategory, specification, setSectionValid, t]);

  useEffect(() => {
    const timer = setTimeout(validateFields, 300);
    return () => clearTimeout(timer);
  }, [validateFields]);

  useEffect(() => {
    setData?.({
      name: genericName,
      brand_name: brandName,
      category: supplyCategory,
      specification,
      batch_number: batchNumber?.trim() || null,

      item_type: "non_drug",

      // ✅ FIXED
      non_drug_type: nonDrugType,
    });
  }, [
    genericName,
    brandName,
    supplyCategory,
    specification,
    batchNumber,
    nonDrugType,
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
          <div className="relative">
            <InputField
              label={lang === "en" ? "Item Name" : "የአይነት ስም"}
              name="itemName"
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
              name="brandName"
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

        <FieldWrapper error={errors.supplyCategory}>
          <SelectField
            label={lang === "en" ? "Category" : "ምድብ"}
            name="supplyCategory"
            value={supplyCategory}
            options={medicalDeviceType}
            onChange={(e) => setSupplyCategory(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.specification}>
                 <div className="relative">
                   <InputField
                     label="Specification"
                     name="specification"
                     value={specification}
                     placeholder="e.g. quantity, variant"
                     onChange={(e) => handleSpecChange(e.target.value)}
                     onFocus={() => {
                       if (specSuggestions.length > 0) setShowSpecSuggestions(true);
                     }}
                     onBlur={() => {
                       // small delay so click works before closing
                       setTimeout(() => setShowSpecSuggestions(false), 150);
                     }}
                   />
       
                   {showSpecSuggestions && specSuggestions.length > 0 && (
                     <div className="absolute left-0 right-0 top-full mt-1 z-50">
                       <ul className="bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                         {specSuggestions.map((item, index) => (
                           <li
                             key={index}
                             className="px-3 py-2 cursor-pointer hover:bg-gray-100 text-sm"
                             onMouseDown={() => {
                               setSpecification(item);
                               setShowSpecSuggestions(false);
                             }}
                           >
                             {item}
                           </li>
                         ))}
                       </ul>
                     </div>
                   )}
                 </div>
               </FieldWrapper>

        {/* Batch Number */}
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
