"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";

export default function AccountSection({
  lang,
  theme,
  accountSettings,
  setAccountSettings,
  handleSubmit,
}: any) {
  return (
    <SectionBlock
      title={lang === "en" ? "Account Settings" : "መለያ"}
      desc={lang === "en" ? "Manage account information." : "የመለያ መረጃን ያስተዳድሩ"}
    >
      <div className="flex flex-col gap-3">
        <input
          value={accountSettings.username}
          onChange={(e) =>
            setAccountSettings((p: any) => ({
              ...p,
              username: e.target.value,
            }))
          }
          className={`w-full rounded-md border   ${theme === "light" ? "border-gray-400" : "border-gray-600"} p-2 `}
          placeholder={lang === "en" ? "Username" : "የተጠቃሚ ስም"}
        />

        <input
          type="password"
          value={accountSettings.password}
          onChange={(e) =>
            setAccountSettings((p: any) => ({
              ...p,
              password: e.target.value,
            }))
          }
          className={`w-full rounded-md border   ${theme === "light" ? "border-gray-400" : "border-gray-600"} p-2 `}
          placeholder={lang === "en" ? "Password" : "የይለፍ ቃል"}
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-500 hover:bg-blue-700 cursor-pointer text-white px-3 py-1 rounded"
        >
          {lang === "en" ? "Save" : "ያስቀምጡ"}
        </button>
      </div>
    </SectionBlock>
  );
}
