"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import SideMenu from "../menu/SideMenu";
import LongNoSell from "./LongNoSell";
import UnpaidDrug from "./UnpaidDrug";
import ExpiredStockUI from "@/app/pharmacy/report/ExpiredItems";
import { useEffect, useState } from "react";

type ExpiredItem = {
  total_quantity: number;
  loss_value: number;
};

export default function AlertsPage() {
  const { status, menuVisible, setMenuVisible, setStatus } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const notifications = status.setting.notifications;

  const [data, setData] = useState<ExpiredItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/expired/get")
      .then((r) => r.json())
      .then((res) => {
        const safeData: ExpiredItem[] = (res || []).map((item: any) => ({
          ...item,
          total_quantity: Number(item.total_quantity ?? 0),
          loss_value: Number(item.loss_value ?? 0),
        }));

        setData(safeData);
        setLoading(false);

        setStatus((prev) => ({
          ...prev,
          setting: {
            ...prev.setting,
            alerts: {
              ...prev.setting.alerts,
              expired: safeData.length,
            },
          },
        }));
      });
  }, []);

  return (
    <div className="p-6 space-y-6">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />

      <h1
        className={`text-2xl font-bold text-yellow-700 sticky top-16 z-40 py-3 shadow-md ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        ⚠️ {lang === "en" ? "Pharmacy Alerts" : "የፋርማሲ ማስጠንቀቂያ"}
      </h1>

      {notifications.expireDate && <ExpiredStockUI />}
      {notifications.unpaidCheck && <UnpaidDrug />}
      {notifications?.longNotSell && <LongNoSell />}
    </div>
  );
}