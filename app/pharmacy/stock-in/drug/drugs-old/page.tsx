"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "./components/SearchBar";
import DrugTable from "./components/DrugTable";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Drug } from "../types";

export default function DrugsPage() {
  const router = useRouter();
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting.theme;
  const lang = status.setting.lang;

  const [search, setSearch] = useState("");
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ FETCH FROM API
  useEffect(() => {
    const controller = new AbortController();
    const fetchDrugs = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/allDrugs");
        const data = await res.json();

        if (data.success) {
          // Map DB → UI
          const mapped = data.data.map((item: any) => ({
            id: item.product_id,
            batch_id: item.batch_id,
            variant_id: item.variant_id,
            batch_number: item.last_batch_number,
            genericName: item.generic_name,
            brandName: item.trade_name,
            category: item.category,
            type: item.drug_type,
            dosageForm: item.dosage_form,

            // Full data for edit page with normalized keys
            fullData: {
              product_name: item.generic_name,
              brand_name: item.brand_name,
              category: item.category,
              type: item.drug_type,
              dosage_form: item.dosage_form,
              specification: item.specification,
              is_prescription_required: item.is_prescription_required,

              // ✅ ADD THESE
              expiry_date: item.expiry_date,
              stocked_date: item.stocked_date,

              // existing
              batch_number: item.last_batch_number,
              total_quantity: item.total_quantity,
              packing: item.packing,
              price_per_pack: item.price_per_pack,

              supplier_name: item.supplier_name,
              contact_person: item.contact_person,
              phone: item.phone,
              email: item.email,
              address: item.address,

              payment_type: item.payment_type,
              total_payment: item.total_payment,
              paid_amount: item.paid_amount,
              check_pay_date: item.check_pay_date,
              notes: item.other_note,
            },
          }));

          // Set all batches directly, no deduplication
          setDrugs(mapped);
        }
      } catch (err) {
        console.error(
          lang === "en" ? "Failed to fetch drugs:" : "መድኃኒቶችን ማምጣት አልተሳካም",
          err,
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDrugs();
    return () => controller.abort();
  }, []);

  // ✅ SEARCH (same logic)
  const filtered = drugs.filter((d) =>
    `${d.genericName} ${d.brandName} ${d.dosageForm}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const goToAddPage = () => router.push("./drugs-new");

  return (
    <div className="h-auto flex ">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={1}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col ">
        <div
          className={`sticky top-14 py-2  z-40 ${
            status.setting?.theme === "light" ? "bg-white" : "bg-black"
          } px-4 shadow-sm`}
        >
          {/* Page title */}
          <div>
            <h1
              className={`text-2xl font-semibold py-4 ${
                status.setting?.theme === "light"
                  ? "text-black"
                  : "text-gray-400"
              }`}
            >
              {lang === "en" ? "Drug Management" : "የመዳኒት አስተዳደር"}
            </h1>
          </div>

          {/* Search */}
          <div>
            <SearchBar
              theme={theme}
              value={search}
              onChange={setSearch}
              onAdd={goToAddPage}
            />
          </div>
        </div>

        {/* Scrollable area */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {loading ? (
              <p className="text-center text-gray-500">
                {" "}
                {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
              </p>
            ) : (
              <DrugTable drugs={filtered} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
