"use client";

import { useSettingsLogic } from "./hooks/useSettingsLogic";

import AppearanceSection from "./sections/AppearanceSection";
import LanguageSection from "./sections/LanguageSection";
import NotificationsSection from "./sections/NotificationsSection";
import AccountSection from "./sections/AccountSection";
import SecuritySection from "./sections/SecuritySection";
import BackupSection from "./sections/BackupSection";
import AssignRoleSection from "./sections/AssignRoleSection";

type Props = {
  active: string;
};

export default function SettingsContent({ active }: Props) {
  const logic = useSettingsLogic(active);

  return (
    <section
      className={`flex-1 rounded-xl p-2 ${
        logic.theme === "light" ? "bg-gray-100 p-4" : "bg-gray-800"
      }`}
    >
      {active === "appearance" && (
        <AppearanceSection {...logic} />
      )}

      {active === "language" && (
        <LanguageSection {...logic} />
      )}

      {active === "notifications" && (
        <NotificationsSection {...logic} />
      )}

      {active === "account" && (
        <AccountSection {...logic} />
      )}

      {active === "security" && (
        <SecuritySection {...logic} />
      )}

      {active === "backup" && (
        <BackupSection {...logic} />
      )}

      {active === "assignRole" && logic.canAccessAssignRole && (
        <AssignRoleSection {...logic} />
      )}
    </section>
  );
}