"use client";

import React, { useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useAllowedMenu } from "../hooks/useAllowedMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { getMenuItems } from "@/tools/constants";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  menuVisible: boolean;
  setMenuVisible: (v: boolean) => void; // ✅ needed to hide menu
  count: number;
}

interface MenuItem {
  id: number;
  href: string;
  label: string;
}

export default function SideMenu({ menuVisible, setMenuVisible, count }: Props) {
  const { status } = useGlobalState();
  const { allowedMenuIds, loading } = useAllowedMenu();

  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // ✅ Memoize menu items
  const filtered: MenuItem[] = useMemo(() => {
    const items: MenuItem[] = getMenuItems(status.setting?.lang || "en");
    return items.filter((item) => allowedMenuIds.includes(item.id));
  }, [allowedMenuIds, status.setting?.lang]);

  // ✅ Scroll selected item into view
  useEffect(() => {
    if (!menuVisible) return;

    const index = filtered.findIndex((item) => item.id === count);
    const el = itemRefs.current[index];
    if (!el) return;

    const containerTop = containerRef.current?.scrollTop ?? 0;
    const containerHeight = containerRef.current?.clientHeight ?? 0;

    const elTop = el.offsetTop;
    const elBottom = elTop + el.offsetHeight;
    const containerBottom = containerTop + containerHeight;

    if (elTop < containerTop || elBottom > containerBottom) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [menuVisible, count, filtered]);

  // ✅ Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuVisible(false);
      }
    };

    if (menuVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuVisible, setMenuVisible]);

  return (
    <AnimatePresence>
      {menuVisible && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className={`fixed top-15 left-4 z-50 w-64 p-2 space-y-2 shadow-lg rounded ${
            status.setting?.theme === "light"
              ? "bg-white"
              : "bg-gray-900 text-gray-400"
          }`}
          style={{ maxHeight: "60vh", overflowY: "auto" }}
        >
          {loading ? (
            <p>{status.setting?.lang === "en" ? "Loading..." : "በመጫን ላይ..."}</p>
          ) : filtered.length === 0 ? (
            <p>
              {status.setting?.lang === "en"
                ? "No menu available"
                : "ምንም ማውጫ አልተገኘም"}
            </p>
          ) : (
            filtered.map((item, idx) => (
              <Link key={item.id} href={item.href} onClick={() => setMenuVisible(false)}>
                <button
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={`cursor-pointer w-full py-1 px-2 mb-1 rounded-md ${
                    item.id === count
                      ? `bg-[#5376f6]  ${
                          status.setting?.theme === "light"
                            ? "text-white"
                            : "text-gray-300"
                        }`
                      : status.setting?.theme === "light"
                      ? "bg-gray-200 hover:bg-gray-300 "
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  {item.label}
                </button>
              </Link>
            ))
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
