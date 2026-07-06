"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import SelectField from "@/app/pharmacy/common-components/SelectField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import DatePickerInput from "@/app/pharmacy/common-components/DatePickerInput";
import { LABELS } from "@/tools/languages";

// Stable wrapper
const FieldWrapper = ({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: string;
}) => (
  <div className="flex flex-col">
    {children}
    <p className="text-red-500 text-xs mt-1 min-h-[1rem]">
      {error || " "}
    </p>
  </div>
);

export default function PaymentSection({
  setSectionValid,
  setData,
  stockData,
}: {
  setSectionValid?: (v: boolean) => void;
  setData?: (v: any) => void;
  stockData?: any;
}) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang || "en";
  const t = LABELS.translations[lang] || LABELS.translations.en;

  const [paymentType, setPaymentType] = useState("");
  const [creditEth, setCreditEth] = useState<any>(null);
  const [creditDate, setCreditDate] = useState<string>("");

  const [paidAmount, setPaidAmount] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [totalWarning, setTotalWarning] = useState("");

  const totalPayment = useMemo(() => {
    if (!stockData) return 0;

    const qty = Number(stockData.quantity) || 0;
    const price = Number(stockData.price_per_pack) || 0;

    return qty * price;
  }, [stockData]);

  const isCredit =
    paymentType === "Credit" ||
    paymentType === "ብድር" ||
    paymentType === "Half-Credit" ||
    paymentType === "ግማሽ ብድር";

  const isCreditOnly =
    paymentType === "Credit" || paymentType === "ብድር";

  const validateFields = useCallback(() => {
    const newErrors: Record<string, string> = {};

    const total = Number(totalPayment);
    const paid = parseFloat(paidAmount);

    // Payment type
    if (!paymentType) newErrors.paymentType = t.required;

    // Credit date
    if (isCredit && !creditDate) {
      newErrors.creditDate = t.required;
    }

    // Paid amount (ONLY when not full credit)
    if (!isCreditOnly) {
      if (!paidAmount) newErrors.paidAmount = t.required;
      else if (isNaN(paid) || paid < 0)
        newErrors.paidAmount = t.mustPositive;
      else if (!isNaN(total) && paid > total)
        newErrors.paidAmount = t.paidAmount;
    }

    // Total validation (only when not credit)
    if (!isCredit) {
      if (!totalPayment) newErrors.totalPayment = t.required;
      else if (isNaN(total) || total <= 0)
        newErrors.totalPayment = "Must be > 0";
      else if (total > 2000000) setTotalWarning(t.priceWarning);
      else setTotalWarning("");
    } else {
      setTotalWarning("");
    }

    setErrors(newErrors);
    setSectionValid?.(Object.keys(newErrors).length === 0);
  }, [
    paymentType,
    creditDate,
    totalPayment,
    paidAmount,
    isCredit,
    isCreditOnly,
    setSectionValid,
    t,
  ]);

  // Debounced validation
  useEffect(() => {
    const handler = setTimeout(validateFields, 300);
    return () => clearTimeout(handler);
  }, [validateFields]);

  const paymentTypeEnglishMap: Record<string, string> = {
  "ጥሬ ገንዘብ": "Cash",
  "ብድር": "Credit",
  "ግማሽ ብድር": "Half-Credit",
  "ባንክ ዝውውር": "Bank Transfer",
};

  // Send data upward
  useEffect(() => {
    setData?.({
  payment_type:
    paymentTypeEnglishMap[paymentType] || paymentType,
  total_payment: totalPayment,
  paid_amount: isCreditOnly ? 0 : Number(paidAmount),
  check_pay_date: creditDate || null,
  notes,
});
  }, [paymentType, totalPayment, paidAmount, creditDate, notes, isCreditOnly]);
  
  

  return (
    <section className="space-y-4">
      <h2
        className={`text-base font-semibold ${
          status.setting?.theme === "light"
            ? "text-gray-800"
            : "text-gray-400"
        }`}
      >
        {lang === "en"
          ? "Payment Information"
          : "የክፍያ መረጃ"}
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Payment Type */}
        <FieldWrapper error={errors.paymentType}>
          <SelectField
            label={lang === "en" ? "Payment Type" : "የመክፈያ አይነት"}
            name="paymentType"
            value={paymentType}
            options={
              lang === "en"
                ? ["Cash", "Credit", "Half-Credit", "Bank Transfer"]
                : ["ጥሬ ገንዘብ", "ብድር", "ግማሽ ብድር", "ባንክ ዝውውር"]
            }
            onChange={(e) => setPaymentType(e.target.value)}
          />
        </FieldWrapper>

        {/* Credit Date */}
        {isCredit && (
          <FieldWrapper error={errors.creditDate}>
            <DatePickerInput
              label={
                lang === "en"
                  ? "Credit Pay Date"
                  : "የብድር መክፈያ ቀን"
              }
              valueEth={creditEth}
              valueGregorian={creditDate}
              onSelectEth={setCreditEth}
              onSelectGregorian={setCreditDate}
              displayEth={true}
            />
          </FieldWrapper>
        )}

        {/* Total Payment */}
        <FieldWrapper error={errors.totalPayment || totalWarning}>
          <InputField
            label={
              lang === "en"
                ? "Total Payment"
                : "አጠቃላይ ክፍያ"
            }
            type="number"
            value={totalPayment}
            disabled
          />
        </FieldWrapper>

        {/* Paid Amount */}
        {!isCreditOnly && (
          <FieldWrapper error={errors.paidAmount}>
            <InputField
              label={
                lang === "en"
                  ? "Paid Amount"
                  : "የተከፈለ መጠን"
              }
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
            />
          </FieldWrapper>
        )}

        {/* Notes */}
        <FieldWrapper>
          <InputField
            label={
              lang === "en"
                ? "Other Notes"
                : "ሌላ ማስታወሻዎች"
            }
            placeholder={
              lang === "en"
                ? "Optional"
                : "አስፈላጊ ከሆነ"
            }
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </FieldWrapper>
      </div>
    </section>
  );
}