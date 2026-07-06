"use client";
import { useGlobalState } from "@/app/globalContext/GlobalState";
export default function Footer() {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  return (
    <footer
      className={`z-999 ${status.setting?.theme === "light" ? "bg-[#0fb2bb]" : "bg-gray-900"}`}
    >
      <div
        className={`mx-auto flex  flex-col items-center justify-between gap-2 px-4 py-4 text-center text-sm ${status.setting?.theme === "light" ? "text-gray-200" : "text-gray-200"} sm:flex-row sm:text-left`}
      >
        <p>© {new Date().getFullYear()} HuluPharmaHub. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="/footerLink/privacy" className="hover:text-blue-600">
            {lang === "en" ? "Privacy" : "ግላዊነት"}
          </a>
          <a href="/footerLink/terms" className="hover:text-blue-600">
            {lang === "en" ? "Terms" : "ውሎች"}
          </a>
          <a href="/footerLink/support" className="hover:text-blue-600">
            {lang === "en" ? "Support" : "ድጋፍ"}
          </a>
        </div>
      </div>
    </footer>
  );
}
