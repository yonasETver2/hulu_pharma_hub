"use client";

import { useEffect, useRef, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { HandleThemeChange } from "@/tools/handleThemeChange";
import { HandleLanguageChange } from "@/tools/handleLanguageChange";

export function useSettingsLogic(active: string) {
  const { status, setStatus } = useGlobalState();

  const reminderSettings = status.setting.reminders;
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;

  const [isSighnUp, setIsSighnUp] = useState(true);

  const [accountSettings, setAccountSettings] = useState({
    username: "admin",
    password: "123456",
  });

  const backupSettings = status.setting?.backup || {
    daily: false,
    weekly: false,
    monthly: false,
    dailyTime: "00:00",
    folderPath: "C:\\PharmacyBackup",
  };

  const [selectedType] = useState("daily");
  const [loadingRestore, setLoadingRestore] = useState(false);
  const [backups, setBackups] = useState<any>({});
  const [selectedFile, setSelectedFile] = useState("");
  const [openDropdown, setOpenDropdown] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const [canAccessAssignRole, setCanAccessAssignRole] = useState(false);
  const securitySettings = status.setting.security;
  const notificationSettings = status.setting.notifications;

  // click outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const check = async () => {
      const res = await fetch(`/api/checkAccess?url_id=5`);
      const data = await res.json();
      setCanAccessAssignRole(data.hasAccess);
    };
    check();
  }, []);

  useEffect(() => {
    const fetchAdmin = async () => {
      const res = await fetch("/api/getAdmin");
      const data = await res.json();
      if (data.admin) {
        setAccountSettings((p) => ({
          ...p,
          username: data.admin.user_name,
        }));
      }
    };
    fetchAdmin();
  }, []);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/getBackupSettings");
      const data = await res.json();

      if (data) {
        setStatus((prev) => ({
          ...prev,
          setting: {
            ...prev.setting,
            backup: {
              daily: !!data.daily,
              weekly: !!data.weekly,
              monthly: !!data.monthly,
              dailyTime: data.daily_time?.slice(0, 5) || "00:00",
              folderPath: data.folder_path || "C:\\PharmacyBackup",
            },
          },
        }));
      }
    };

    load();
  }, []);

  const changeTheme = (t: "light" | "dark") => HandleThemeChange(setStatus, t);

  const changeLanguage = (l: "en" | "am") => HandleLanguageChange(setStatus, l);

  const handleSubmit = async () => {
    try {
      const res = await fetch("/api/updateAdmin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: accountSettings.password }),
      });
      const data = await res.json();
      alert(
        data.message || lang === "en"
          ? "Updated successfully!"
          : "በተሳካ ሁኔታ ዘምኗል!",
      );
      setAccountSettings((prev) => ({ ...prev, password: "" })); // clear input
    } catch (err) {
      console.error(err);
      alert(
        lang === "en" ? "Failed to update password" : "የይለፍ ቃል ማዘመን አልተሳካም",
      );
    }
  };

  const updateNotification = (key: keyof typeof notificationSettings) => {
    setStatus((prev) => ({
      ...prev,
      setting: {
        ...prev.setting,
        notifications: {
          ...prev.setting.notifications,
          [key]: !prev.setting.notifications[key],
        },
      },
    }));
  };

  const updateReminder = (
    key: keyof typeof reminderSettings,
    value: number,
  ) => {
    setStatus((prev) => ({
      ...prev,
      setting: {
        ...prev.setting,
        reminders: {
          ...prev.setting.reminders,
          [key]: value,
        },
      },
    }));
  };

  const updateSecurity = (key: keyof typeof securitySettings) => {
    setStatus((prev) => ({
      ...prev,
      setting: {
        ...prev.setting,
        security: {
          ...prev.setting.security,
          [key]: !prev.setting.security[key],
        },
      },
    }));
  };

  const loadBackups = async () => {
    try {
      const res = await fetch("/api/listBackups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folderPath: backupSettings.folderPath,
        }),
      });

      const data = await res.json();

      // ✅ normalize response safely
      const normalized = data?.backups || data?.data || data || {};

      setBackups(normalized);
    } catch (err) {
      console.error("Failed to load backups", err);
      setBackups({});
    }
  };

  const updateBackup = (key: keyof typeof backupSettings) => {
    setStatus((prev) => {
      const newBackup = {
        ...prev.setting.backup,
        [key]: !prev.setting.backup?.[key],
      };

      return {
        ...prev,
        setting: {
          ...prev.setting,
          backup: newBackup,
        },
      };
    });
  };

  const handleSaveBackupSettings = async () => {
    try {
      await fetch("/api/saveBackupSettings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(backupSettings),
      });

      await loadBackups();
    } catch (err) {
      console.error("Save backup settings failed", err);
    }
  };

  const handleTestBackup = async () => {
    try {
      const res = await fetch("/api/runBackup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "manual",
          folderPath: backupSettings.folderPath,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(
          lang === "en"
            ? "✅ Backup created successfully!"
            : "✅ Backup በተሳካ ሁኔታ ተይዟል!",
        );
      } else {
        alert(
          data.error || lang === "en" ? "❌ Backup failed" : "❌ Backup አልተሳካም",
        );
      }
    } catch (err) {
      console.error(err);
      alert(
        lang === "en"
          ? "❌ Error running backup"
          : "❌ Backup ማስጀመር ስህተት ተፈጥሯል",
      );
    }
  };

  const handleRestore = async () => {
    const confirmRestore = confirm(
      lang === "en"
        ? "⚠️ This will overwrite current data. Continue?"
        : "⚠️ ይህ ያለውን ዳታ ይቀይራል። መቀጠል ይፈልጋሉ?",
    );

    if (!confirmRestore) return;

    setLoadingRestore(true);

    try {
      // =========================================
      // 🔥 STEP 1: AUTO BACKUP BEFORE RESTORE
      // =========================================
      await fetch("/api/runBackup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "manual",
          folderPath: backupSettings.folderPath,
        }),
      });

      if (!selectedFile) {
        alert(lang === "en" ? "Please select a backup file" : "እባክዎ ቅጂ ይምረጡ");
        return;
      }

      // =========================================
      // 🔥 STEP 2: RESTORE
      // =========================================
      const res = await fetch("/api/restoreBackup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: selectedType,
          folderPath: backupSettings.folderPath,
          fileName: selectedFile,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(lang === "en" ? "✅ Restore completed!" : "✅ መመለስ ተሳክቷል!");
      } else {
        alert(data.error || "Restore failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error restoring backup");
    } finally {
      setLoadingRestore(false);
    }
  };

  useEffect(() => {
    if (active === "backup") {
      loadBackups();
    }
  }, [active, backupSettings.folderPath]);

  return {
    status,
    setStatus,
    lang,
    theme,

    isSighnUp,
    setIsSighnUp,

    accountSettings,
    setAccountSettings,
    handleSubmit,

    backupSettings,
    selectedType,
    loadingRestore,
    setLoadingRestore,

    backups,
    setBackups,

    selectedFile,
    setSelectedFile,

    openDropdown,
    setOpenDropdown,

    dropdownRef,

    canAccessAssignRole,

    changeTheme,
    changeLanguage,

    updateNotification,
    updateSecurity,
    handleTestBackup,
    updateBackup,
    loadBackups,
    handleRestore,
    handleSaveBackupSettings,
    securitySettings,
    notificationSettings,

    reminderSettings,
    updateReminder,
  };
}
