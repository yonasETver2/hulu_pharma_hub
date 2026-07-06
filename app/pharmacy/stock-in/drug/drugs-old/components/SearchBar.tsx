"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";

interface Props {
  theme: string;
  value: string;
  onChange: (v: string) => void;
  onAdd: () => void;
}

export default function SearchBar({ theme, value, onChange, onAdd }: Props) {
  const {status} = useGlobalState()
  const lang = status.setting?.lang
  return (
    <div className="flex gap-3">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`${lang === "en" ? "Search by brand, generic or dosage form" : "በምርት፣ በጋራ ስም ፣  ወይም በቅመም መጠን ይፈልጉ"}`}
        className={`flex-1 rounded ${theme === "light" ? "border-gray-400" : "border-gray-200"} border px-3 py-2`}
      />

      <button
        onClick={onAdd}
        className="cursor-pointer rounded bg-blue-600 px-4 py-2 text-white"
      >
       {lang === "en" ? "+ Add New Drug" : "+ አዲስ መዳኒት ይጨምሩ"}
      </button>
    </div>
  );
}
