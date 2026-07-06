"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "@/app/components/menu/SideMenu";
import DrugInfoSection from "./components/DrugInfoSection";
import StockInfoSection from "./components/StockInfoSection";
import PaymentSection from "../../components/edit/PaymentSection";
import SupplierInfoSection from "../../components/edit/SupplierInfo";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function DrugStockEdit() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const searchParams = useSearchParams();
  const dataParam = searchParams.get("data");
  const [drugInfoData, setDrugInfoData] = useState<any>(null);
  const [stockData, setStockData] = useState<any>(null);
  const [supplierData, setSupplierData] = useState<any>(null);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const controller = new AbortController();
    const batchNumber = searchParams.get("batch");
    if (!batchNumber) return;

    setLoading(true);
    fetch(`/api/drugs/${batchNumber}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);

        setDrugInfoData({
          name: data.generic_name,
          brand_name: data.trade_name,
          category: data.category,
          type: data.drug_type,
          dosage_form: data.dosage_form,
          specification: data.specification,
          is_prescription_required: data.is_prescription_required,
          batch_number: data.batch_number,
        });

        setStockData({
          quantity: data.total_quantity,
          price_per_pack: data.price_per_pack,
          packaging: data.packing,
          expiryDate: data.expiry_date,
          stockedDate: data.last_stocked_date,
        });

        setSupplierData({
          supplier_name: data.supplier_name,
          contact_person: data.contact_person,
          phone: data.phone,
          email: data.email,
          address: data.address,
        });

        setPaymentData({
          payment_type: data.payment_type,
          total_payment: data.total_payment,
          paid_amount: data.total_paid,
          check_pay_date: data.check_pay_date,
          notes: data.other_note,
        });
      })
      .catch((err) => {
        console.error(err);
        alert(
          (lang === "en"
            ? "Failed to load drug data: "
            : "የመድኃኒት መረጃ መጫን አልተሳካም: ") + err.message,
        );
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    const controller = new AbortController();
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const normalizeValue = (v: any) => (v === undefined ? null : v);

    try {
      const body = {
        // Product
        p_batch_number: normalizeValue(drugInfoData?.batch_number),
        p_product_name: normalizeValue(drugInfoData?.name),
        p_brand_name: normalizeValue(drugInfoData?.brand_name),
        p_category: normalizeValue(drugInfoData?.category),
        p_type: normalizeValue(drugInfoData?.type),
        p_dosage_form: normalizeValue(drugInfoData?.dosage_form),
        p_specification: normalizeValue(drugInfoData?.specification),
        p_prescription: normalizeValue(drugInfoData?.is_prescription_required),

        // Supplier
        p_supplier_name: normalizeValue(supplierData?.supplier_name),
        p_contact_person: normalizeValue(supplierData?.contact_person),
        p_phone: normalizeValue(supplierData?.phone),
        p_email: normalizeValue(supplierData?.email),
        p_address: normalizeValue(supplierData?.address),

        // Stock
        p_quantity: normalizeValue(stockData?.quantity),
        p_packaging: normalizeValue(stockData?.packaging),
        p_price_per_pack: normalizeValue(stockData?.price_per_pack),
        p_stocked_date: normalizeValue(stockData?.stockedDate),
        p_expiry_date: normalizeValue(stockData?.expiryDate),

        // Payment
        p_payment_type: normalizeValue(paymentData?.payment_type),
        p_total_payment: normalizeValue(paymentData?.total_payment),
        p_paid_amount: normalizeValue(paymentData?.paid_amount),
        p_check_date: normalizeValue(paymentData?.check_pay_date),
        p_notes: normalizeValue(paymentData?.notes),
      };

      const res = await fetch("/api/stockIn/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result.error || lang === "en" ? "Update failed" : "ማዘመን አልተሳካም");
        return;
      }

      alert(lang === "en" ? "Updated successfully!" : "በተሳካ ሁኔታ ዘምኗል!");
    } catch (err: any) {
      console.error(err);
      alert((lang === "en" ? "Error: " : "ስተት: ") + err.message);
    } finally {
      setLoading(false);
    }
    return () => controller.abort();
  };

  return (
    <div className={`min-h-screen   px-4 py-6 sm:px-6`}>
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={1}
      />

      <div
        className={`sticky top-14 z-40  ${status.setting?.theme === "light" ? "bg-white" : "bg-black"}  px-4 shadow-sm `}
      >
        <h1
          className={`mb-2 text-xl py-2 font-bold ${status.setting?.theme === "light" ? "text-gray-900" : "text-gray-400"}  sm:text-2xl`}
        >
          {lang === "en" ? "Edit Drug information " : "የመድኃኒት መረጃን ያርትዑ"}
        </h1>
      </div>

      <div className="mx-auto max-w-6xl">
        <form
          onSubmit={handleSubmit}
          className={`space-y-8 rounded-2xl ${status.setting?.theme === "light" ? "bg-gray-50" : "bg-gray-800"} p-4 shadow-sm sm:p-6`}
        >
          {drugInfoData && (
            <DrugInfoSection
              initialData={drugInfoData}
              setData={setDrugInfoData}
            />
          )}
          {stockData && (
            <StockInfoSection initialData={stockData} setData={setStockData} />
          )}
          {supplierData && (
            <SupplierInfoSection
              initialData={supplierData}
              setData={setSupplierData}
            />
          )}

          {paymentData && (
            <PaymentSection
              initialData={paymentData}
              setData={setPaymentData}
              stockData={stockData}
            />
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-xl bg-blue-600 px-6 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {lang === "en" ? "Save Edit" : "አርትዕ ይቀመጥ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
