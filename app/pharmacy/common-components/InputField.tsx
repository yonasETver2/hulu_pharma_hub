import { InputHTMLAttributes } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string; // ✅ add this
}

export default function InputField({
  label,
  helperText,
  ...props
}: Props) {
  const { status } = useGlobalState();

  return (
    <div className="flex flex-col gap-1">
      <label
        className={`text-sm font-medium ${
          status.setting?.theme === "light"
            ? "text-gray-700"
            : "text-gray-500"
        }`}
      >
        {label}
      </label>

      <input
        {...props}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm
        focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />

      {helperText && (
        <span
          className={`text-xs ${
            status.setting?.theme === "light"
              ? "text-gray-500"
              : "text-gray-400"
          }`}
        >
          {helperText}
        </span>
      )}
    </div>
  );
}
