"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting.theme;
  return (
    <div className="flex gap-3">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          lang === "en"
            ? "Search by unique ID,  item name, brand, or specification"
            : "በልዩ መለያ፣ በአይነት ስም፣ በምርት ስም ወይም ዝርዝር ይፈልጉ"
        }
        className={`flex-1 rounded border ${theme === "light" ? "border-gray-600" : "border-gray-200"} px-3 py-1.5`}
      />
    </div>
  );
}
