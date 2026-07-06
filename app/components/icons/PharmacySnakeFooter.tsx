"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type Drug = {
  name: string;
  tradeName: string;
  drugType: string;
  dosageForm: string;
  packSize: string;
  stock: number;
};

type Props = {
  drugs: Drug[];
};

export default function PharmacySnakeFooter({ drugs }: Props) {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!drugs.length) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % drugs.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [drugs.length]);

  if (!drugs.length) return null;

  const currentDrug = drugs[index];

  const getColor = (stock: number) => {
    if (stock === 0) return "#ef4444";
    if (stock < 10) return "#f59e0b";
    return "#22c55e";
  };

  const color = getColor(currentDrug.stock);

  return (
    <div className="w-full flex justify-center items-center py-10">

      {/* =========================
          🐍 SINGLE SCANNER UI
      ========================= */}
      <div
        className={`relative w-[420px] h-[220px] rounded-3xl overflow-hidden backdrop-blur-xl border
        ${theme === "light" ? "bg-gray-200/20 border-gray-300" : "bg-gray-800/30 border-gray-700"}`}
      >

        {/* 🧠 CENTRAL DRUG DISPLAY (INSIDE SNAKE ZONE) */}
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="absolute top-6 left-1/2 -translate-x-1/2 text-center"
        >
          <h2 className="text-lg font-bold">{currentDrug.name}</h2>

          <p className="text-xs opacity-70 mt-1">
            {currentDrug.tradeName} • {currentDrug.drugType}
          </p>

          <p className="text-xs mt-1">
            {currentDrug.dosageForm} • {currentDrug.packSize}
          </p>

          <div
            className="mt-2 text-sm font-semibold"
            style={{ color }}
          >
            {lang === "en" ? "Stock" : "ክምችት"}: {currentDrug.stock}
          </div>
        </motion.div>

        {/* =========================
            🐍 SNAKE ANIMATION
        ========================= */}
        <svg width="420" height="220" viewBox="0 0 420 220">

          <defs>
            <linearGradient id="snakeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>

            <filter id="glow">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* base path */}
          <path
            d="M50 140 Q210 40 370 140"
            stroke="url(#snakeGrad)"
            strokeWidth="3"
            fill="transparent"
            opacity={0.3}
          />

          {/* moving snake */}
          <motion.g
            animate={{ x: index * 40 }}
            transition={{ type: "spring", stiffness: 80, damping: 14 }}
          >

            {/* body */}
            <path
              d="M80 120
                 C60 130, 100 140, 80 150
                 C60 160, 100 170, 80 180"
              stroke="url(#snakeGrad)"
              strokeWidth="5"
              fill="transparent"
              strokeLinecap="round"
              filter="url(#glow)"
            />

            {/* head */}
            <circle cx="80" cy="120" r="7" fill={color} />

            {/* eyes */}
            <circle cx="78" cy="118" r="1" fill="#000" />
            <circle cx="82" cy="118" r="1" fill="#000" />

          </motion.g>

        </svg>

        {/* 🟢 SCAN LIGHT EFFECT */}
        <motion.div
          className="absolute inset-0 bg-blue-400/10"
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
    </div>
  );
}