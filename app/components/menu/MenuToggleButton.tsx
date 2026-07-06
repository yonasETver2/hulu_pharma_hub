"use client";

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

type MenuToggleProps = {
  menuVisible: boolean;
  setMenuVisible: React.Dispatch<React.SetStateAction<boolean>>;
  status: any; // for theme
};

export default function MenuToggle({
  menuVisible,
  setMenuVisible,
  status,
}: MenuToggleProps) {
  const { data: session } = useSession();
  const isLoggedIn = !!session;

  return (
    <button
      onClick={() => {
        if (!isLoggedIn) return; // ✅ Prevent toggle if not logged in
        setMenuVisible(!menuVisible);
      }}
      aria-label={menuVisible ? "Close menu" : "Open menu"}
      disabled={!isLoggedIn} // optional: makes it look disabled
      className={`p-2 rounded-md shadow-md transition ${
        status.setting?.theme === "light"
          ? "border border-[#00bbbd] text-gray-700 hover:bg-[#00bbbd]"
          : "border border-gray-600 text-gray-300 hover:bg-gray-800"
      } ${!isLoggedIn ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <motion.svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        initial={false}
        animate={menuVisible ? "open" : "closed"}
      >
        {/* Top line */}
        <motion.line
          x1="3"
          y1="6"
          x2="21"
          y2="6"
          stroke="currentColor"
          strokeWidth="2"
          variants={{
            closed: { rotate: 0, y: 0 },
            open: { rotate: 45, y: 6 },
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Middle line */}
        <motion.line
          x1="3"
          y1="12"
          x2="21"
          y2="12"
          stroke="currentColor"
          strokeWidth="2"
          variants={{
            closed: { opacity: 1 },
            open: { opacity: 0 },
          }}
          transition={{ duration: 0.2 }}
        />

        {/* Bottom line */}
        <motion.line
          x1="3"
          y1="18"
          x2="21"
          y2="18"
          stroke="currentColor"
          strokeWidth="2"
          variants={{
            closed: { rotate: 0, y: 0 },
            open: { rotate: -45, y: -6 },
          }}
          transition={{ duration: 0.3 }}
        />
      </motion.svg>
    </button>
  );
}