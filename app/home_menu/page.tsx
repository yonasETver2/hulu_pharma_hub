"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAllowedMenu } from "../components/hooks/useAllowedMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { getMenuItems } from "@/tools/constants";
import { StockInIcon } from "../components/icons/StockInIcon";
import { TransferToDispensaryIcon } from "../components/icons/TransferToDispensaryIcon";
import { ReportIcon } from "../components/icons/ReportIcon";
import { DispensarySellIcon } from "../components/icons/DispensarySellIcon";
import PharmacySnakeFooter from "../components/icons/PharmacySnakeFooter";
import { CashierIcon } from "../components/icons/CashierIcon";
import SideMenu from "../components/menu/SideMenu";
import { useEffect, useState } from "react";

interface MenuItem {
  id: number;
  href: string;
  label: string;
  icon?: React.ReactNode;
}

type Drug = {
  name: string;
  tradeName: string;
  drugType: string;
  dosageForm: string;
  packSize: string;
  stock: number;
};

export default function HomeRoleMenu() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const lang = status.setting?.lang;
  const [drugs, setDrugs] = useState<Drug[]>([]);

  const { allowedMenuIds, loading } = useAllowedMenu();

  const filtered: MenuItem[] = useMemo(() => {
    const items: MenuItem[] = getMenuItems(status.setting?.lang || "en");
    return items.filter((item) => allowedMenuIds.includes(item.id));
  }, [allowedMenuIds, status.setting?.lang]);

  const isSingleRole = filtered.length === 1;

  useEffect(() => {
    const controller = new AbortController();

    const fetchDrugs = async () => {
      try {
        const res = await fetch("/api/stockInd");
        const data = await res.json();

        const formatted = data.map((item: any) => ({
          name: item.product_name,
          tradeName: item.trade_name,
          drugType: item.drug_type,
          dosageForm: item.dosage_form,
          packSize: item.pack_size,
          stock: item.total_stock || 0,
        }));

        setDrugs(formatted);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDrugs();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <p className="text-center mt-10">
        {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
      </p>
    );
  }

  if (filtered.length === 0) {
    return (
      <p className="text-center mt-10">
        {lang === "en" ? "No menu available" : "ምንም ማውጫ አልተገኘም"}
      </p>
    );
  }

  return (
    <div className="w-full px-4 mt-6">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={0}
      />

      {/* 🔢 Role count badge */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold py-3">
          {lang === "en" ? "Your Access" : "የእርስዎ መዳረሻ"}
        </h2>

        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-3 py-1 text-sm shadow"
        >
          {filtered.length}{" "}
          {filtered.length === 1
            ? ` ${lang === "en" ? "Role" : "ሃላፊነት"}`
            : `${lang === "en" ? "Roles" : "ሃላፊነቶች"}`}
        </motion.span>
      </div>

      {/* ⭐ Single role */}
      {isSingleRole ? (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className={`p-10 rounded-3xl shadow-xl text-center cursor-pointer ${
            status.setting?.theme === "light"
              ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-black"
              : "bg-gradient-to-br from-gray-800 to-gray-900 text-gray-200"
          }`}
        >
          <Link href={filtered[0].href}>
            <div className="space-y-3">
              <div className="text-5xl">🚀</div>
              <h3 className="text-2xl font-bold">{filtered[0].label}</h3>
              <p className="opacity-80">
                {lang === "en" ? "Click to continue" : "ለመቀጠል ይጫኑ"}
              </p>
            </div>
          </Link>
        </motion.div>
      ) : (
        /* 🧩 Multi role grid */
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: { staggerChildren: 0.08 },
            },
          }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch"
        >
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              className="h-full"
              variants={{
                hidden: { opacity: 0, y: 20, scale: 0.95 },
                visible: { opacity: 1, y: 0, scale: 1 },
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link href={item.href} className="block h-full">
                <div
                  className={`h-full p-6 rounded-2xl shadow-md cursor-pointer flex flex-col items-center justify-center text-center transition ${
                    status.setting?.theme === "light"
                      ? "bg-gray-100 hover:bg-gray-200"
                      : "bg-gray-800 hover:bg-gray-700 text-gray-200"
                  }`}
                >
                  <div className="text-3xl mb-2">
                    {item.id === 1 && <StockInIcon />}
                    {item.id === 2 && <TransferToDispensaryIcon />}
                    {item.id === 3 && <ReportIcon />}
                    {item.id === 4 && <DispensarySellIcon />}
                    {item.id === 6 && <CashierIcon />}
                  </div>

                  <h3 className="font-semibold text-sm sm:text-base line-clamp-2">
                    {item.label}
                  </h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="mt-auto">
        <PharmacySnakeFooter drugs={drugs} />
      </div>
    </div>
  );
}
