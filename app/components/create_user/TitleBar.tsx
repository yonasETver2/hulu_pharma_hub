"use client";
import React from "react";

export default function TitleBar({ theme, lang }: any) {
  return (
    <div
      className={`fixed top-0 left-0 w-full flex justify-center z-40 pt-27 pb-4 ${
        theme === "light" ? "bg-white" : "bg-black"
      }`}
    >
      <p className="text-lg sm:text-2xl font-semibold">
        {lang === "en" ? "Create Office User" : "የቢሮ ተጠቃሚ ይፍጠሩ"}
      </p>
    </div>
  );
}
