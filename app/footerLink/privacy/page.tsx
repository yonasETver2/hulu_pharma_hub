"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { ShieldCheck, Database, Lock, User } from "lucide-react";

export default function PrivacyPage() {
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
          <div className="p-3 rounded-xl bg-blue-500 text-white shadow">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {lang === "en" ? "Privacy Policy" : "የግላዊነት ፖሊሲ"}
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
            <Database className="text-blue-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "We collect and store user data such as login information, sales records, stock activities, and system logs to operate the pharmacy system efficiently."
                : "የፋርማሲ ስርዓቱን በብቃት ለማከናወን እንደ የመግቢያ መረጃ፣ የሽያጭ መዝገቦች፣ የአክሲዮን እንቅስቃሴዎች እና የስርዓት ምዝግብ ማስታወሻዎችን እንሰበስባለን።"}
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
            <Lock className="text-green-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "This data is used only for internal operations including reporting, inventory management, and security monitoring."
                : "ይህ መረጃ ሪፖርት፣ ክምችት አስተዳደር እና የደህንነት ክትትል ለውስጥ ስራዎች ብቻ ይጠቀማል።"}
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
            <ShieldCheck className="text-purple-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "The system does not share your data with third parties. All data is stored securely in your private database."
                : "ስርዓቱ የእርስዎን መረጃ ከሶስተኛ ወገን ጋር አያጋራም። ሁሉም መረጃ በግል ዳታቤዝ ውስጥ ይቀመጣል።"}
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
            <User className="text-orange-500 mt-1" size={20} />
            <p className={`${isLight ? "text-gray-700" : "text-gray-200"}`}>
              {lang === "en"
                ? "Users can request data review or deletion through system administration."
                : "ተጠቃሚዎች በስርዓት አስተዳደር በኩል የመረጃ ግምገማ ወይም ስረዛ መጠየቅ ይችላሉ።"}
            </p>
          </div>
        </div>

        {/* FOOTER NOTE */}
        <div className="mt-8 text-xs text-center opacity-70">
          © {new Date().getFullYear()} HuluPharmaHub
        </div>
      </div>
    </div>
  );
}