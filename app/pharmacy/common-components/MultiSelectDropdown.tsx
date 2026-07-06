"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";

export type DropdownSection = {
  id: string; // ✅ added for stable key
  title: { en: string; am: string };
  items: { en: string; am: string }[];
};

type MultiSelectDropdownProps = {
  label: string;
  sections: DropdownSection[];
  value: string[];
  onChange: (val: string[]) => void;
  lang: "en" | "am"; // ✅ required
};

export default function MultiSelectDropdown({
  label = "Select",
  sections,
  value,
  onChange,
  lang, // ✅ use it
}: MultiSelectDropdownProps) {
  const { status } = useGlobalState();
  const [open, setOpen] = useState(false);

  // ✅ always use EN internally
  const toggleItem = (itemEn: string) => {
    onChange(
      value.includes(itemEn)
        ? value.filter((i) => i !== itemEn)
        : [...value, itemEn]
    );
  };

  const selectAll = (items: { en: string; am: string }[]) => {
    const itemValues = items.map((i) => i.en);

    if (isAllSelected(items)) {
      onChange(value.filter((i) => !itemValues.includes(i)));
    } else {
      const others = value.filter((i) => !itemValues.includes(i));
      onChange([...others, ...itemValues]);
    }
  };

  const isAllSelected = (items: { en: string; am: string }[]) => {
    const itemValues = items.map((i) => i.en);
    return itemValues.every((item) => value.includes(item));
  };

  return (
    <div className="relative w-80 z-50">
      {/* Trigger */}
      <button
        onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center justify-between px-4 py-1.5 border rounded-md cursor-pointer ${
          status.setting?.theme === "light"
            ? "bg-white hover:bg-gray-50 border-black"
            : "bg-black hover:bg-gray-900 border-gray-400"
        } transition`}
      >
        <span className="text-sm font-medium">{label}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      <div
        className={`absolute z-10 mt-2 w-full overflow-hidden rounded-md border ${
          status.setting?.theme === "light"
            ? "bg-gray-100 border-black"
            : "bg-gray-800 text-gray-200 border-gray-400"
        } shadow-lg transition-all duration-300 ease-out
        ${open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}
        `}
      >
        <div className="p-4 space-y-4">
          {sections.map((section) => (
            <Section
              key={section.id} // ✅ FIXED
              section={section}
              value={value}
              toggleItem={toggleItem}
              selectAll={selectAll}
              isAllSelected={isAllSelected}
              lang={lang} // ✅ pass lang
            />
          ))}
        </div>
      </div>
    </div>
  );
}

type SectionProps = {
  section: DropdownSection;
  value: string[];
  toggleItem: (item: string) => void;
  selectAll: (items: { en: string; am: string }[]) => void;
  isAllSelected: (items: { en: string; am: string }[]) => boolean;
  lang: "en" | "am"; // ✅ added
};

function Section({
  section,
  value,
  toggleItem,
  selectAll,
  isAllSelected,
  lang,
}: SectionProps) {
  const { status } = useGlobalState();

  return (
    <div>
      {/* Section Title */}
      <label className="flex items-center gap-2 font-semibold text-sm">
        <input
          type="checkbox"
          className="accent-blue-600"
          checked={isAllSelected(section.items)}
          onChange={() => selectAll(section.items)}
        />
        {section.title[lang]} {/* ✅ FIXED */}
      </label>

      {/* Items */}
      <div className="ml-6 mt-2 space-y-1">
        {section.items.map((item) => (
          <label
            key={item.en} // ✅ FIXED
            className={`flex items-center gap-2 text-sm ${
              status.setting?.theme === "light"
                ? "text-gray-700"
                : "text-gray-400"
            }`}
          >
            <input
              type="checkbox"
              className="accent-blue-600"
              checked={value.includes(item.en)} // ✅ FIXED
              onChange={() => toggleItem(item.en)} // ✅ FIXED
            />
            {item[lang]} {/* ✅ FIXED */}
          </label>
        ))}
      </div>
    </div>
  );
}