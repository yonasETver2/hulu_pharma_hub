"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";

export default function SecuritySection({
  lang,
  status,
  updateSecurity,
  securitySettings
}: any) {

  return (
    <SectionBlock
      title={lang === "en" ? "Security" : "ደህንነት"}
      desc={lang === "en" ? "Protect your account." : "መለያዎትን ይጠብቁ።"}
    >
      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={securitySettings.twoFactor}
            onChange={() => updateSecurity("twoFactor")}
          />
          {lang === "en"
                ? "Two-Factor Authentication (2FA)"
                : "ባለ ሁለት ደረጃ ማረጋገጫ (2FA)"}
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={securitySettings.strongPassword}
            onChange={() => updateSecurity("strongPassword")}
          />
          {lang === "en" ? "Require Strong Password" : "ጠንካራ የይለፍ ቃል ይጠይቁ"}
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={securitySettings.newDeviceLogin}
            onChange={() => updateSecurity("newDeviceLogin")}
          />
          {lang === "en"
                ? "Notify on Login from New Device"
                : "ከአዲስ መሣሪያ በመግቢያ ጊዜ አሳውቅ"}
        </label>
      </div>
    </SectionBlock>
  );
}