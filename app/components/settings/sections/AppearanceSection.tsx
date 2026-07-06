"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";

export default function AppearanceSection({
  lang,
  status,
  changeTheme,
}: any) {
  return (
    <SectionBlock
      title={lang === "en" ? "Appearance" : "ገፅታ"}
      desc={
        lang === "en"
          ? "Theme, layout, and display options."
          : "ገጽታ፣ አቀማመጥ እና የማሳያ አማራጮች።"
      }
    >
      <div className="flex gap-4 items-center">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={status.setting?.theme === "light"}
            onChange={() => changeTheme("light")}
          />
          {lang === "en" ? "Light Mode" : "የቀን ገፅታ"}
        </label>

        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={status.setting?.theme === "dark"}
            onChange={() => changeTheme("dark")}
          />
          {lang === "en" ? "Dark Mode" : "የምሽት ገፅታ"}
        </label>
      </div>
    </SectionBlock>
  );
}