"use client";

import { useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { ChevronDown } from "lucide-react";

interface Props {
  label: string;
  name: string;
  options: string[];
  value: string; // must pass from parent
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export default function SelectField({ label, name, options, value, onChange }: Props) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <label
        className={`text-sm font-medium ${
          status.setting?.theme === "light" ? "text-gray-700" : "text-gray-500"
        }`}
      >
        {label}
      </label>

      <div className="relative w-full">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className={`flex w-full items-center justify-between rounded-lg border border-gray-300 px-3 py-2 text-left text-sm ${
            status.setting?.theme === "light" ? "text-gray-900" : "text-gray-500"
          }`}
        >
          <span className={value ? "" : "text-gray-500"}>
            {value || ` ${lang === "en" ? "Select" : ""} ${label} ${
              lang === "am" ? "ይምረጡ" : ""
            } `}
          </span>
          <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <ul
            className={`absolute z-20 mt-1 max-h-32 w-full overflow-y-auto rounded-lg border border-gray-300 ${
              status.setting?.theme === "light" ? "bg-white" : "bg-gray-700"
            } shadow-md`}
          >
            {options.map((opt) => (
              <li
                key={opt}
                onClick={() => {
                  onChange?.({
                    target: { value: opt },
                  } as React.ChangeEvent<HTMLSelectElement>);
                  setOpen(false);
                }}
                className={`cursor-pointer px-3 py-2 text-sm ${
                  status.setting?.theme === "light"
                    ? "hover:bg-blue-100 text-gray-900"
                    : "hover:bg-blue-500 text-gray-400"
                }`}
              >
                {opt}
              </li>
            ))}
          </ul>
        )}
      </div>

      <input type="hidden" name={name} value={value} />
    </div>
  );
}