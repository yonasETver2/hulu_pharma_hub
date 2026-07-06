"use client";

import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";

type Props = {
  count: number;
};

export default function AlertBell({ count }: Props) {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();

  const isLoggedIn = !!session;

  return (
    <motion.button
      onClick={() => {
        if (isLoggedIn) {
          router.push("/components/alert");
          return;
        }
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="relative p-1 rounded-full bg-yellow-100 hover:bg-yellow-200 transition cursor-pointer"
    >
      {/* 🔔 Bell Animation */}
      <motion.div
        animate={
          count > 0 ? { rotate: [0, -15, 15, -10, 10, 0] } : { rotate: 0 }
        }
        transition={{
          duration: 0.6,
          repeat: count > 0 ? Infinity : 0,
          repeatDelay: 2,
        }}
      >
        <Bell className="w-6 h-6 text-yellow-700" />
      </motion.div>

      {/* 🔴 Badge Animation */}
      {count > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500 }}
          className="absolute -top-1 -right-1 bg-red-600 text-white text-xs px-1.5 rounded-full"
        >
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </motion.button>
  );
}
