"use client";
import React from "react";
import Image from "next/image";

export default function PasswordInput({
  type,
  name,
  value,
  onChange,
  placeholder,
  visible,
  toggleVisible,
  theme,
}: any) {
  return (
    <div className="flex justify-between w-full border rounded">
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full p-2"
      />

      <Image
        onClick={toggleVisible}
        className="mr-2 cursor-pointer"
        src={
          visible
            ? theme === "light"
              ? "/assets/icons/eye_fill.svg"
              : "/assets/icons/eye_fill_white.svg"
            : theme === "light"
            ? "/assets/icons/eye_slash_fill.svg"
            : "/assets/icons/eye_slash_fill_white.svg"
        }
        alt="eye"
        width={18}
        height={12}
      />
    </div>
  );
}
