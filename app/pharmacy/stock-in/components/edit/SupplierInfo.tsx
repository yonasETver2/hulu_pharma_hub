"use client";

import { useState, useEffect, useCallback } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import InputField from "@/app/pharmacy/common-components/InputField";
import { LABELS } from "@/tools/languages";

const FieldWrapper = ({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: string;
}) => (
  <div className="flex flex-col relative">
    {children}
    <p className="text-red-500 text-xs mt-1 min-h-[1rem]">{error || " "}</p>
  </div>
);

export default function SupplierInfoSection({
  initialData, // <-- new prop for editing
  setSectionValid,
  setData,
}: {
  initialData?: {
    supplier_name?: string;
    contact_person?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
  setSectionValid?: (v: boolean) => void;
  setData?: (data: any) => void;
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;

  const theme = status.setting?.theme;

  // --- States, prefilled with initialData if available ---
  const [supplierName, setSupplierName] = useState(
    initialData?.supplier_name || "",
  );
  const [contactPerson, setContactPerson] = useState(
    initialData?.contact_person || "",
  );
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [address, setAddress] = useState(initialData?.address || "");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fetchedOnce, setFetchedOnce] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const alphaNumRegex = /^(?=.*[A-Za-z ])[A-Za-z0-9 ]+$/;
  const alphaSpaceRegex = /^[a-zA-Z ]+$/;
  const phoneRegex = /^(09\d{8}|07\d{8}|011\d{8})$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  // --- Fetch suggestions as user types ---
  useEffect(() => {
    if (!supplierName.trim()) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const fetchSuggestions = async () => {
      try {
        const res = await fetch(
          `/api/supplierSuggestions?query=${encodeURIComponent(supplierName)}`,
          {
            signal: controller.signal,
          },
        );
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(data || []);
        setShowSuggestions(true);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error(err);
        }
      }
    };

    fetchSuggestions();
    return () => controller.abort();
  }, [supplierName]);

  // --- Select suggestion ---
  const selectSupplier = (supplier: any) => {
    setSupplierName(supplier.supplier_name);
    setContactPerson(supplier.contact_person || "");
    setPhone(supplier.phone || "");
    setEmail(supplier.email || "");
    setAddress(supplier.address || "");
    setFetchedOnce(true);
    setShowSuggestions(false);
  };

  // --- Validation ---
  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!supplierName.trim()) newErrors.supplierName = t.required;
    else if (!alphaNumRegex.test(supplierName))
      newErrors.supplierName = t.letterNumCombination;

    if (!contactPerson.trim()) newErrors.contactPerson = t.required;
    else if (!alphaSpaceRegex.test(contactPerson))
      newErrors.contactPerson = t.onlyLetterSpace;
    else if (contactPerson.trim().length < 2)
      newErrors.contactPerson = t.atListTwoChar;

    if (!phone.trim()) newErrors.phone = t.required;
    else if (!phoneRegex.test(phone)) newErrors.phone = t.invalidPhone;

    if (email.trim() && !emailRegex.test(email))
      newErrors.email = t.invalidEmail;

    if (address.trim() && address.trim().length < 2)
      newErrors.address = t.atListTwoChar;

    setErrors(newErrors);
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [supplierName, contactPerson, phone, email, address, setSectionValid, t]);

  // --- Debounced validation ---
  useEffect(() => {
    const handler = setTimeout(validateFields, 300);
    return () => clearTimeout(handler);
  }, [validateFields]);

  // --- Send data to parent ---
  useEffect(() => {
    setData?.({
      supplier_name: supplierName,
      contact_person: contactPerson,
      phone,
      email,
      address,
    });
  }, [supplierName, contactPerson, phone, email, address, setData]);

  return (
    <section className="space-y-4">
      <h2
        className={`text-base font-semibold ${
          theme === "light" ? "text-gray-800" : "text-gray-400"
        }`}
      >
        {lang === "en" ? "Supplier Information" : "የመዳኒት የአቅራቢ መረጃ"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 relative">
        {/* Supplier Name with Suggestions */}
        <FieldWrapper error={errors.supplierName}>
          <InputField
            label={lang === "en" ? "Supplier Name" : "የአቅራቢ ስም"}
            value={supplierName}
            onChange={(e) => {
              setSupplierName(e.target.value);
              setFetchedOnce(false);
            }}
            onFocus={() => setShowSuggestions(true)}
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul
              className={`absolute z-35 w-full max-h-40 overflow-auto mt-14 border rounded shadow ${
                theme === "light"
                  ? "bg-white border-gray-300"
                  : "bg-gray-600 border-gray-700"
              }`}
            >
              {suggestions.map((s) => (
                <li
                  key={s.supplier_id}
                  className={`p-2 cursor-pointer ${
                    theme === "light"
                      ? "hover:bg-gray-200"
                      : "hover:bg-gray-500"
                  }`}
                  onClick={() => selectSupplier(s)}
                >
                  {s.supplier_name}
                </li>
              ))}
            </ul>
          )}
        </FieldWrapper>

        <FieldWrapper error={errors.contactPerson}>
          <InputField
            label={lang === "en" ? "Contact Person" : "ተጠሪ ሰው"}
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.phone}>
          <InputField
            label={lang === "en" ? "Phone" : "ስልክ"}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.email}>
          <InputField
            label={lang === "en" ? "Email" : "ኢሜል"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </FieldWrapper>

        <FieldWrapper error={errors.address}>
          <InputField
            label={lang === "en" ? "Address" : "አድራሻ"}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </FieldWrapper>
      </div>
    </section>
  );
}
