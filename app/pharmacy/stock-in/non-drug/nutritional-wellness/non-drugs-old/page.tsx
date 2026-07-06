"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "./components/SearchBar";
import SupplyTable from "./components/SupplyTable";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Supply } from "../../types";



export default function NutritionalWellnessPage() {
  const router = useRouter();
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const [search, setSearch] = useState("");
  const theme = status.setting?.theme;

  const [nonDrugs, setNonDrugs] = useState<Supply[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ FETCH FROM API
  useEffect(() => {
    const controller = new AbortController();
    const fetchDrugs = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/allNonDrug?type=nutritional_wellness"); // ✅ pass here
        const data = await res.json();

        if (data.success) {
          const mapped = data.data.map((item: any) => ({
            id: item.product_id,
            batch_id: item.batch_id,
            variant_id: item.variant_id,
            batch_number: item.batch_number,
            itemName: item.generic_name,
            brandName: item.trade_name,
            category: item.category,
            specification: item.specification,

            fullData: {
              product_name: item.generic_name,
              brand_name: item.brand_name,
              category: item.category,
              type: item.drug_type,
              dosage_form: item.dosage_form,
              specification: item.specification,
              is_prescription_required: item.is_prescription_required,

              expiry_date: item.expiry_date,
              stocked_date: item.stocked_date,

              batch_number: item.batch_number,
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

          setNonDrugs(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch drugs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrugs();
    return () => controller.abort();
  }, []);

  const filtered = nonDrugs.filter((s) =>
    `${s.itemName} ${s.brandName} ${s.specification}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const goToAddPage = () => router.push("./nutritional-wellness/non-drugs-new");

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
          className={`sticky top-0 z-40 py-2 px-4 ${status.setting?.theme === "light" ? "bg-white " : "bg-black"}`}
        >
          <div
            className={`sticky top-14 z-40 py-2 px-4 shadow-sm ${status.setting?.theme === "light" ? "bg-white " : "bg-black"}`}
          >
            {/* Page title  */}
            <div>
              <h1
                className={`text-2xl font-semibold py-4 ${status.setting?.theme === "light" ? "text-black" : "text-gray-400"}`}
              >
                {lang === "en"
                  ? "Nutrition and Wellness Management"
                  : "የተመጣጠነ ምግብ እና ደህንነት አስተዳደር"}
              </h1>
            </div>

            {/* Sticky search bar */}
            <div>
              <SearchBar
                theme={theme}
                value={search}
                onChange={setSearch}
                onAdd={goToAddPage}
              />
            </div>
          </div>
        </div>

        {/* Scrollable area */}
        <div className="flex-1 overflow-y-auto">
          {/* Scroll content */}
          <div className="p-6">
            <SupplyTable supplies={filtered} />
          </div>
        </div>
      </div>
    </div>
  );
}
