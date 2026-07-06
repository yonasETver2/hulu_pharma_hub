"use client";

import { useEffect, useState } from "react";
import { Phone, Mail, MapPin, User, Building2, Search } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "@/app/components/menu/SideMenu";
import { formatEthiopianDateMDY } from "@/tools/constants";

type Supplier = {
  supplier_id: number;
  supplier_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  created_at: string;
};

export default function SuppliersPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/supplier")
      .then((res) => res.json())
      .then((data) => {
        setSuppliers(data.suppliers || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredSuppliers = suppliers.filter((supplier) =>
    [
      supplier.supplier_name,
      supplier.contact_person,
      supplier.phone,
      supplier.email,
      supplier.address,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div
      className={`min-h-screen p-4 sm:p-6 ${
        theme === "light" ? "bg-gray-50" : "bg-gray-900"
      }`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className={`sticky top-14 z-40 p-4 shadow-md flex justify-between items-center mb-2 ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}>
          <div>
            <h1
              className={`text-2xl sm:text-3xl font-bold ${
                theme === "light" ? "text-gray-800" : "text-white"
              }`}
            >
              {lang === "en" ? "Suppliers" : "አቅራቢዎች"}
            </h1>

            <p className="text-gray-500 mt-1 text-sm">
              {lang === "en"
                ? "Manage and contact suppliers easily"
                : "አቅራቢዎችን ያስተዳድሩ እና በቀላሉ ያግኙ"}
            </p>
          </div>

          {/* SEARCH */}
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 w-full sm:w-80 ${
              theme === "light"
                ? "bg-white border-gray-300"
                : "bg-gray-800 border-gray-700"
            }`}
          >
            <Search size={18} className="text-gray-400" />

            <input
              type="text"
              placeholder={
                lang === "en" ? "Search supplier..." : "አቅራቢ ይፈልጉ..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full bg-transparent outline-none text-sm ${
                theme === "light" ? "text-gray-800" : "text-white"
              }`}
            />
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div
            className={`rounded-2xl p-10 text-center ${
              theme === "light" ? "bg-white" : "bg-gray-800"
            }`}
          >
            <p className="text-gray-500">
              {lang === "en" ? "No suppliers found" : "ምንም አቅራቢ አልተገኘም"}
            </p>
          </div>
        ) : (
          <div
            className="
              grid 
              grid-cols-1 
              sm:grid-cols-2 
              lg:grid-cols-3 
              gap-5
            "
          >
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.supplier_id}
                className={`
                  rounded-3xl 
                  p-5 
                  border 
                  shadow-sm 
                  hover:shadow-xl 
                  transition-all 
                  duration-300
                  hover:-translate-y-1
                  ${
                    theme === "light"
                      ? "bg-white border-gray-200"
                      : "bg-gray-800 border-gray-700"
                  }
                `}
              >
                {/* TOP */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2
                      className={`text-lg font-bold ${
                        theme === "light" ? "text-gray-800" : "text-white"
                      }`}
                    >
                      {supplier.supplier_name}
                    </h2>

                    <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                      <User size={15} />
                      <span>{supplier.contact_person || "N/A"}</span>
                    </div>
                  </div>

                  <div className="bg-blue-500/10 p-3 rounded-2xl">
                    <Building2 className="text-blue-500" size={22} />
                  </div>
                </div>

                {/* INFO */}
                <div className="mt-5 space-y-3">
                  {/* PHONE */}
                  <div
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-3 ${
                      theme === "light" ? "bg-gray-50" : "bg-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Phone size={17} className="text-green-500" />

                      <span
                        className={`text-sm truncate ${
                          theme === "light" ? "text-gray-700" : "text-gray-200"
                        }`}
                      >
                        {supplier.phone || "N/A"}
                      </span>
                    </div>

                    {supplier.phone && (
                      <a
                        href={`tel:${supplier.phone}`}
                        className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition"
                      >
                         {lang === "en" ? "Call" : "ይደውሉ"}
                      </a>
                    )}
                  </div>

                  {/* EMAIL */}
                  <div
                    className={`flex items-center justify-between gap-2 rounded-xl px-3 py-3 ${
                      theme === "light" ? "bg-gray-50" : "bg-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Mail size={17} className="text-blue-500" />

                      <span
                        className={`text-sm truncate ${
                          theme === "light" ? "text-gray-700" : "text-gray-200"
                        }`}
                      >
                        {supplier.email || "N/A"}
                      </span>
                    </div>

                    {supplier.email && (
                      <a
                        href={`mailto:${supplier.email}`}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition"
                      >
                        {lang === "en" ? "Email" : "ኢሜል"}
                      </a>
                    )}
                  </div>

                  {/* ADDRESS */}
                  <div
                    className={`flex items-start gap-3 rounded-xl px-3 py-3 ${
                      theme === "light" ? "bg-gray-50" : "bg-gray-700"
                    }`}
                  >
                    <MapPin size={17} className="text-red-500 mt-0.5" />

                    <span
                      className={`text-sm ${
                        theme === "light" ? "text-gray-700" : "text-gray-200"
                      }`}
                    >
                      {supplier.address}
                    </span>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="mt-5 pt-4 border-t border-gray-200/20 flex items-center justify-end">
                  

                  <span className="text-xs text-gray-400">
                    {lang === "en" ? new Date(supplier.created_at).toLocaleDateString() : formatEthiopianDateMDY(new Date(supplier.created_at)) }
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
