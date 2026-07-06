"use client";

import { useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useRouter } from "next/navigation"; //
import { Card, CardContent } from "@/app/components/ui/card";
import SideMenu from "@/app/components/menu/SideMenu";
import { Button } from "@/app/components/ui/button";
import { Package, Pill } from "lucide-react";

export default function StockInMenuSelector() {
  const { status } = useGlobalState();
  const theme = status.setting.theme;
  const lang = status.setting.lang;
  const [selected, setSelected] = useState<string | null>(null);
  const router = useRouter(); //
  const { menuVisible, setMenuVisible } = useGlobalState();

  const nonDrugItems = [
    {
      id: "medical-supplies",
      label_en: "Medical Supplies",
      label_am: "የህክምና ቁሳቁስ",
    },
    {
      id: "medical-devices",
      label_en: "Medical Devices",
      label_am: "የህክምና መገልገያ",
    },
    {
      id: "personal-care-hygiene",
      label_en: "Personal Care & Hygiene",
      label_am: "የግል ንፅህና መጠበቂያ እና መገልገያ",
    },
    {
      id: "nutritional-wellness",
      label_en: "Nutritional & Wellness",
      label_am: "ሥነ-ምግብ እና ደህንነት",
    },
    {
      id: "first-aid-items",
      label_en: "First Aid Items",
      label_am: "የመጀመሪያ እርዳታ ቁሳቁስ",
    },
    {
      id: "diagnostic-test-kits",
      label_en: "Diagnostic & Test Kits",
      label_am: "መመርመሪያ እና የመመሪያ ኪት",
    },
    {
      id: "mother-baby-care",
      label_en: "Mother & Baby Care",
      label_am: "የናቶች እና ህፃናት እንክብካቤ",
    },
    {
      id: "sexual-reproductive-health",
      label_en: "Sexual & Reproductive Health",
      label_am: "የፃታ እና ሥነ-ተዋልዶ ጤና",
    },
  ];

  // Navigate to page based on selection
  const handleNavigation = (item: any) => {
    setSelected(item.id);

    if (item.id === "drugs") {
      router.push("/pharmacy/stock-in/drug/drugs-old");
    } else {
      router.push(`/pharmacy/stock-in/non-drug/${item.id}`);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 p-4">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={1}
      />
      {/* Drugs Stock-In */}
      <Card
        className={`cursor-pointer hover:shadow-xl transition ${theme === "light" ? "bg-gray-50" : "bg-gray-800"}`}
      >
        <CardContent
          onClick={() => handleNavigation({ id: "drugs" })}
          className={`p-6 flex items-center gap-4 rounded-2xl ${
            selected === "drugs" ? "ring-2 ring-primary" : ""
          }`}
        >
          <Pill className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-lg font-semibold">
              {lang === "en" ? "Drug Stock-In" : "መዳኒት ማስገባት"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === "en"
                ? "Tablets, capsules, syrups, injectables "
                : "ኪኒኖች፣ እንክብሎች፣ ሽሮፕች፣ መርፌዎች"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Non-Drug Stock-In */}
      <Card
        className={`hover:shadow-xl transition ${theme === "light" ? "bg-white" : "bg-gray-800"}`}
      >
        <CardContent className="p-6 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <Package className="h-7 w-7 text-primary" />
            <h2 className="text-lg font-semibold">
              {lang === "en" ? "Non‑Drug Stock‑In" : "መዳኒት ያልሆኑ ማስገባት"}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-3">
            {nonDrugItems.map((item) => (
              <Button
                key={item.id}
                variant={selected === item.id ? "default" : "outline"}
                className="justify-start"
                onClick={() => handleNavigation(item)}
              >
                {lang === "en" ? item.label_en : item.label_am}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
