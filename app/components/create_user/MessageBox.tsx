"use client";
import React from "react";

export default function MessageBox({ type, text }: any) {
  if (!text) return null;

  return (
    <p
      className={`mb-4 p-2 rounded text-white ${
        type === "success" ? "bg-green-500" : "bg-red-500"
      }`}
    >
      {text}
    </p>
  );
}
