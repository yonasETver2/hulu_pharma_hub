"use client";

import { useEffect, useState, useRef } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import SettingsPanel from "@/app/components/settings/SettingsPanel";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import MenuToggleButton from "../menu/MenuToggleButton";
import AlertBell from "./alertComponent/AlertBell";
import { motion } from "framer-motion";
import { LogOut, Settings, ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

type ExpiredItem = {
  location: string;
  product_name: string;
  trade_name: string;
  drug_type: string;
  dosage_form: string;
  specification: string;
  batch_id: number;
  batch_number: string;
  expiry_date: string;
  total_quantity: number;
  loss_value: number;
  expiry_status: string;
};

export default function Header() {
  const [openSettings, setOpenSettings] = useState(false);
  const router = useRouter();
  const { status, menuVisible, setMenuVisible, setStatus } = useGlobalState();

  const { data: session, status: authStatus } = useSession();

  const isLoggedIn = !!session;

  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const alerts = status.setting.alerts;
  const pathname = usePathname();
  const navigatingHistory = useRef(false);

  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const canGoBack = historyIndex > 0;
  const canGoForward = historyIndex < historyStack.length - 1;

  const handleLogout = async () => {
    await signOut({ redirect: false });
    window.location.href = "/login";
  };

  const notifications = status.setting.notifications;
  const [data, setData] = useState<ExpiredItem[]>([]);
  const [loading, setLoading] = useState(true);

  //for navigation icon visibility;
  useEffect(() => {
    // Don't modify the stack when using Back/Forward
    if (navigatingHistory.current) {
      navigatingHistory.current = false;
      return;
    }

    setHistoryStack((prev) => {
      // Ignore duplicate pages
      if (prev[prev.length - 1] === pathname) return prev;

      return [...prev, pathname];
    });

    setHistoryIndex((prev) => prev + 1);
  }, [pathname]);

  //expire count
  useEffect(() => {
    if (!notifications.expireDate) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/expired/get");
        const json = await res.json();

        const raw = Array.isArray(json) ? json : [];

        const safeData = raw.map((item: any) => ({
          ...item,
          total_quantity: Number(item.total_quantity ?? 0),
          loss_value: Number(item.loss_value ?? 0),
        }));

        setData(safeData);

        setStatus((prev) => ({
          ...prev,
          setting: {
            ...prev.setting,
            alerts: {
              ...prev.setting.alerts,
              expired: safeData.length,
            },
          },
        }));
      } catch (err) {
        console.error("Expired fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [notifications.expireDate]);

  //unpaid cheack
  useEffect(() => {
    if (!notifications.unpaidCheck) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/alerts/unpaidChecks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            unpaidDays: status.setting.reminders.unpaid,
          }),
        });

        const json = await res.json();

        setData(Array.isArray(json) ? json : []);

        setStatus((prev) => ({
          ...prev,
          setting: {
            ...prev.setting,
            alerts: {
              ...prev.setting.alerts,
              unpaid: Array.isArray(json) ? json.length : 0,
            },
          },
        }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [notifications.unpaidCheck, status.setting.reminders.unpaid]);

  //long no sell drug
  useEffect(() => {
    if (!notifications.longNotSell) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await fetch("/api/alerts/longNoSell", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            longNoSellDays: status.setting.reminders.longNoSell,
          }),
        });

        const json = await res.json();

        setData(Array.isArray(json) ? json : []);

        setStatus((prev) => ({
          ...prev,
          setting: {
            ...prev.setting,
            alerts: {
              ...prev.setting.alerts,
              longNoSell: Array.isArray(json) ? json.length : 0,
            },
          },
        }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [notifications.longNotSell, status.setting.reminders.longNoSell]);

  return (
    <>
      <header
        className={`sticky top-0 z-50   ${theme === "light" ? "bg-[#0fb2bb]" : "bg-gray-900"}`}
      >
        <div className="mx-auto flex  items-center justify-between px-4 pt-3 pb-0.5 sm:px-2">
          <div className="flex justify-center gap-1">
            {/* Back */}
            <motion.button
              onClick={() => {
                if (!canGoBack) return;

                navigatingHistory.current = true;

                const newIndex = historyIndex - 1;
                setHistoryIndex(newIndex);

                router.push(historyStack[newIndex]);
              }}
              disabled={!canGoBack}
              className={`h-11 w-9 flex items-center justify-center rounded-md transition-colors ${canGoBack ? "cursor-pointer" : "cursor-not-allowed opacity-40"}`}
            >
              <ChevronLeft
                size={26}
                className={
                  theme === "light"
                    ? "text-gray-800 hover:text-gray-500"
                    : "text-white hover:text-gray-400"
                }
              />
            </motion.button>

            <MenuToggleButton
              menuVisible={menuVisible}
              setMenuVisible={setMenuVisible}
              status={status}
            />
          </div>

          {/* Navigation */}
          <nav className="hidden gap-6 md:flex">
            {/* Logo */}
            <button
              onClick={() => {
                if (!isLoggedIn) {
                  router.push("/login");
                  return;
                }

                router.push("/home_menu");
              }}
              className="cursor-pointer text-xl font-extrabold tracking-tight text-blue-700 dark:text-blue-400"
            >
              Hulu
              <span
                className={`   ${theme === "light" ? "text-gray-900" : "text-gray-400"}`}
              >
                Pharma
              </span>
              Hub
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-4">
              <AlertBell
                count={alerts.expired + alerts.unpaid + alerts.longNoSell}
              />
              <motion.button
                whileHover={{ rotate: 20 }}
                transition={{ type: "spring", stiffness: 300 }}
                onClick={() => {
                  if (isLoggedIn) {
                    setOpenSettings(true);
                  }
                }}
                className={`cursor-pointer p-2 rounded-md border ${
                  theme === "light"
                    ? "border-[#6be5e7] text-gray-700 hover:bg-[#00bbbd]"
                    : "border-gray-400 text-gray-300 hover:bg-gray-800"
                }`}
              >
                <Settings size={20} />
              </motion.button>

              {/**Logout */}

              {isLoggedIn && (
                <motion.button
                  onClick={handleLogout}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Logout"
                  className="p-2 rounded-md cursor-pointer bg-blue-600 text-white hover:bg-blue-700"
                >
                  <LogOut size={20} />
                </motion.button>
              )}
            </div>
            {/* Forward */}
            <motion.button
              onClick={() => {
                if (!canGoForward) return;

                navigatingHistory.current = true;

                const newIndex = historyIndex + 1;
                setHistoryIndex(newIndex);

                router.push(historyStack[newIndex]);
              }}
              disabled={!canGoForward}
              className={`h-11 w-9 flex items-center justify-center rounded-md transition-colors ${canGoForward ? "cursor-pointer" : "cursor-not-allowed opacity-40"}`}
            >
              <ChevronRight
                size={26}
                className={
                  theme === "light"
                    ? "text-gray-800 hover:text-gray-500"
                    : "text-white hover:text-gray-400"
                }
              />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      <SettingsPanel open={openSettings} setOpen={setOpenSettings} />
    </>
  );
}
