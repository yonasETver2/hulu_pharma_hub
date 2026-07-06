"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";

export default function SupportPage() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  return (
    <div
      className={`min-h-screen p-6 ${theme === "light" ? "bg-gray-50" : "bg-gray-800"}`}
    >
      <div className={`max-w-4xl mx-auto ${theme === "light" ? "bg-white" : "bg-gray-700"}   rounded-xl shadow p-6`}>
        <h1 className="text-2xl font-bold mb-4">
          {lang === "en" ? "Support Center" : "የድጋፍ ማዕከል"}
        </h1>

        <p className="text-sm text-gray-600 dark:text-gray-200 mb-6">
          {lang === "en"
            ? "Need help? Contact system developer for assistance."
            : "እርዳታ ከፈለጉ ከስርዓቱ አበልፃጊ ጋር ይገናኙ።"}
        </p>

        <div className="grid gap-4">
          <div className="p-4 border rounded-lg dark:border-gray-600">
            <p className="font-semibold">
              📧 {lang === "en" ? "Email" : "ኢሜል"}
            </p>
            <p className="text-sm">yonastedela63@gmail.com</p>
          </div>

          <div className="p-4 border rounded-lg dark:border-gray-600">
            <p className="font-semibold">
              📞 {lang === "en" ? "Phone" : "ስልክ"}
            </p>
            <p className="text-sm">+251 922 598 191</p>
          </div>

          <div className="p-4 border rounded-lg dark:border-gray-600">
            <p className="font-semibold">
              ⏱ {lang === "en" ? "Response Time" : "የምላሽ ጊዜ"}
            </p>
            <p className="text-sm">
              {lang === "en" ? "Within 24 hours" : "በ24 ሰአት ውስጥ"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
