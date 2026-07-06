"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";

export default function LanguageSection({
  lang,
  status,
  changeLanguage,
}: any) {
  return (
    <SectionBlock
      title={lang === "en" ? "Language" : "ቋንቋ"}
      desc={lang === "en" ? "Choose system language." : "የስራቱን ቋንቋን ይምረጡ።"}
    >
      <div className="flex gap-4 items-center">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={status.setting.lang === "en"}
            onChange={() => changeLanguage("en")}
          />
          {lang === "en" ? "English" : "አንግሊዘኛ"}
        </label>

        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={status.setting.lang === "am"}
            onChange={() => changeLanguage("am")}
          />
          {lang === "en" ? "Amharic" : "አማርኛ"}
        </label>
      </div>
    </SectionBlock>
  );
}