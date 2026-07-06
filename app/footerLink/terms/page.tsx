"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { Shield, UserCheck, AlertTriangle, Settings, Clock } from "lucide-react";

export default function TermsPage() {
  const { status } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const isLight = theme === "light";

  return (
    <div
      className={`min-h-screen p-6 ${
        isLight
          ? "bg-gradient-to-br from-gray-50 to-gray-100"
          : "bg-gradient-to-br from-gray-900 to-gray-800"
      }`}
    >
      <div
        className={`max-w-4xl mx-auto rounded-2xl shadow-xl p-6 sm:p-8 backdrop-blur ${
          isLight ? "bg-white/90" : "bg-gray-700/80"
        }`}
      >
        {/* HEADER */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-indigo-500 text-white shadow">
            <Shield size={24} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {lang === "en"
              ? "Terms & Conditions"
              : "ደንቦች እና መመሪያዎች"}
          </h1>
        </div>

        {/* CONTENT */}
        <div className="space-y-4">
          {/* CARD 1 */}
          <div
            className={`flex gap-4 p-4 rounded-xl border transition ${
              isLight
                ? "bg-white hover:shadow-md border-gray-200"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            <UserCheck className="text-blue-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "This system is strictly for authorized pharmacy staff only."
                : "ይህ ስርዓት ለተፈቀደላቸው የፋርማሲ ሰራተኞች ብቻ ነው።"}
            </p>
          </div>

          {/* CARD 2 */}
          <div
            className={`flex gap-4 p-4 rounded-xl border transition ${
              isLight
                ? "bg-white hover:shadow-md border-gray-200"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            <UserCheck className="text-green-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "Users are responsible for any actions performed under their account."
                : "ተጠቃሚዎች በመለያቸው ስር ለሚደረጉ ማንኛቸውም ድርጊቶች ተጠያቂ ናቸው።"}
            </p>
          </div>

          {/* CARD 3 */}
          <div
            className={`flex gap-4 p-4 rounded-xl border transition ${
              isLight
                ? "bg-white hover:shadow-md border-gray-200"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            <AlertTriangle className="text-red-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "Unauthorized modification of stock, sales, or financial records is strictly prohibited."
                : "ያልተፈቀደ የአክሲዮን፣ የሽያጭ ወይም የፋይናንስ መዝገቦችን ማሻሻል በጥብቅ የተከለከለ ነው።"}
            </p>
          </div>

          {/* CARD 4 */}
          <div
            className={`flex gap-4 p-4 rounded-xl border transition ${
              isLight
                ? "bg-white hover:shadow-md border-gray-200"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            <Settings className="text-purple-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "The system administrator reserves the right to modify or restrict access at any time."
                : "የስርዓት አስተዳዳሪው በማንኛውም ጊዜ መዳረሻን የመቀየር ወይም የመገደብ መብቱ የተጠበቀ ነው።"}
            </p>
          </div>

          {/* CARD 5 */}
          <div
            className={`flex gap-4 p-4 rounded-xl border transition ${
              isLight
                ? "bg-white hover:shadow-md border-gray-200"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            <Clock className="text-orange-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "The system may experience downtime for maintenance without prior notice."
                : "ስርዓቱ ያለቅድመ ማስታወቂያ ለጥገና የእረፍት ጊዜ ሊኖረው ይችላል።"}
            </p>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-8 text-xs text-center opacity-70">
          © {new Date().getFullYear()} HuluPharmaHub
        </div>
      </div>
    </div>
  );
}