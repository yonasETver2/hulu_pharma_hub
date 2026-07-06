"use client";
import React from "react";

export default function TextInput({ name, value, onChange, placeholder }: any) {
  return (
    <input
      type="text"
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full p-2 border rounded"
    />
  );
}
