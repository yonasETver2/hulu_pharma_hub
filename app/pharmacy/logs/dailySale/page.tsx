"use client";

import React from "react";
import SalesReport from "../../casher/components/SalesReport";
import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";

export default function DailySale() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  return (
    <div
      className={`h-screen ${theme === "light" ? "bg-gray-50" : "bg-gray-800"}`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />
      <SalesReport />
    </div>
  );
}
