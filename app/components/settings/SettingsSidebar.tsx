import { useGlobalState } from "@/app/globalContext/GlobalState";
import { label } from "framer-motion/client";
export default function SettingsSidebar({
  active,
  setActive,
}: {
  active: string;
  setActive: (v: string) => void;
}) {
  
  

  const { status } = useGlobalState();
  const lang = status.setting?.lang
  const items = [
    { id: "appearance", label: lang === "en"  ? "Appearance" : "ገፅታ" },
    { id: "language",  label: lang === "en"  ? "Language" : "ቋንቋ" },
    { id: "notifications", label:  lang === "en"  ? "Notifications" : "ማሳወቂያዎች"},
    { id: "account", label:  lang === "en"  ? "Account" : "መለያ"},
    { id: "security", label:  lang === "en"  ? "Security" : "ደህንነት" },
    { id: "backup", label:  lang === "en"  ? "Backup" : "ቅጂ መያዝ" },
    { id: "assignRole", label:  lang === "en"  ? "Role"  : "ሃላፊነት"},
  ];
  return (
    <aside
      className={`rounded-xl  p-3 w-1/2  sm:w-64 ${status.setting?.theme === "light" ? "bg-gray-100" : "bg-gray-800"}`}
    >
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => setActive(item.id)}
          className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm transition
            ${
              active === item.id
                ? "bg-blue-600 text-white"
                : ` cursor-pointer  ${status.setting?.theme === "light" ? "hover:bg-gray-200" : "hover:bg-gray-700"}`
            }`}
        >
          {item.label}
        </button>
      ))}
    </aside>
  );
}
