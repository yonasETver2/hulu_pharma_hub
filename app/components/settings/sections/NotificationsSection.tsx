"use client";

import SectionBlock from "@/components/settings-ui/SectionBlock";

export default function NotificationsSection({
  lang,
  status,
  updateNotification,
  notificationSettings,
  reminderSettings,
  updateReminder,
}: any) {
  return (
    <SectionBlock
      title={lang === "en" ? "Notifications" : "ማሳወቂያዎች"}
      desc={
        lang === "en"
          ? "Manage alerts and reminders."
          : "ማንቂያዎችን እና ማስታወሻዎችን ያስተዳድሩ።"
      }
    >
      <div className="space-y-4">
        {/* =========================
            EXPIRE DATE
        ========================= */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={notificationSettings.expireDate}
              onChange={() => updateNotification("expireDate")}
            />

            {lang === "en"
              ? "Expire Date Alerts"
              : "ጊዜ ያለፈበት ቀን ማሳሰቢያ"}
          </label>
        </div>

        {/* =========================
            UNPAID CHECK
        ========================= */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={notificationSettings.unpaidCheck}
              onChange={() => updateNotification("unpaidCheck")}
            />

            {lang === "en"
              ? "Unpaid Check Alerts"
              : "ያልተከፈለ ቼክ ማሳሰቢያ"}
          </label>

          {/* REMINDER DAYS */}
          <div className="ml-6 mt-2 flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {lang === "en" ? "Remind before" : "ከቀኑ በፊት አሳስብ"}
            </span>

            <input
              type="number"
              min="1"
              max="365"
              value={reminderSettings.unpaid}
              onChange={(e) =>
                updateReminder("unpaid", Number(e.target.value))
              }
              className={`w-20 rounded border px-2 py-1 text-sm outline-none ${
                status.setting?.theme === "light"
                  ? "bg-white border-gray-300"
                  : "bg-gray-800 border-gray-600"
              }`}
            />

            <span className="text-sm text-gray-500">
              {lang === "en" ? "days" : "ቀናት"}
            </span>
          </div>
        </div>

        {/* =========================
            LONG NO SELL
        ========================= */}
        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={notificationSettings.longNotSell}
              onChange={() => updateNotification("longNotSell")}
            />

            {lang === "en"
              ? "Long Not-Sell Alerts"
              : "ረጅም ጊዜ ያልተሸጠ ማሳሰቢያ"}
          </label>

          {/* REMINDER DAYS */}
          <div className="ml-6 mt-2 flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {lang === "en" ? "No sell for" : "ያልተሸጠ ለ"}
            </span>

            <input
              type="number"
              min="1"
              max="365"
              value={reminderSettings.longNoSell}
              onChange={(e) =>
                updateReminder("longNoSell", Number(e.target.value))
              }
              className={`w-20 rounded border px-2 py-1 text-sm outline-none ${
                status.setting?.theme === "light"
                  ? "bg-white border-gray-300"
                  : "bg-gray-800 border-gray-600"
              }`}
            />

            <span className="text-sm text-gray-500">
              {lang === "en" ? "days & more" : "ቀናት እና በላይ"}
            </span>
          </div>
        </div>
      </div>
    </SectionBlock>
  );
}