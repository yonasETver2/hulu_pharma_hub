"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function ScanClient() {
  const params = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [lang, setLang] = useState<"en" | "am">("en");

  useEffect(() => {
    const encoded = params.get("data");

    if (encoded) {
      try {
        const decoded = JSON.parse(atob(encoded));
        setData(decoded);
      } catch (e) {
        console.error("Invalid QR");
      }
    }
  }, [params]);

  if (!data) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-400">
        Invalid QR Code
      </div>
    );
  }

  const t = (en: string, am: string) => (lang === "en" ? en : am);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-white flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-5"
      >
        <div className="flex justify-end">
          <button
            onClick={() => setLang(lang === "en" ? "am" : "en")}
            className="text-xs px-3 py-1 bg-gray-100 rounded-full"
          >
            {lang === "en" ? "አማርኛ" : "English"}
          </button>
        </div>

        <h1 className="text-2xl font-bold text-center text-blue-600">
          {lang === "am" && data.am?.name ? data.am.name : data.name}
        </h1>

        <div className="text-center">
          <span
            className={`px-3 py-1 text-xs rounded-full ${
              data.type === "drug"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}
          >
            {data.type === "drug"
              ? t("Drug", "መዳኒት")
              : t("Non-Drug", "መዳኒት ያልሆነ")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          {data.genericName && (
            <Info label={t("Generic", "የጋራ ስም")} value={data.genericName} />
          )}
          {data.brandName && (
            <Info label={t("Brand", "የምርት ስም")} value={data.brandName} />
          )}
          {data.category && (
            <Info
              label={t("Category", "ምድብ")}
              value={
                lang === "am" && data.am?.category
                  ? data.am.category
                  : data.category
              }
            />
          )}
          {data.dosageForm && (
            <Info label={t("Form", "ቅመም")} value={data.dosageForm} />
          )}
          {data.expireDate && (
            <Info label={t("Expire", "የሚበላሽበት")} value={data.expireDate} />
          )}
        </div>

        <div className="text-center text-2xl font-bold text-green-600">
          {data.total} ETB
        </div>

        <div className="bg-blue-50 text-blue-700 p-3 rounded-xl text-sm text-center">
          💊{" "}
          {lang === "am" && data.am?.recommendation
            ? data.am.recommendation
            : data.recommendation}
        </div>
      </motion.div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}