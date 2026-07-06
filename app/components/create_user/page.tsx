"use client";

import React, { useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";

import TitleBar from "./TitleBar";
import TextInput from "./TextInput";
import PasswordInput from "./PasswordInput";
import MessageBox from "./MessageBox";

export default function CreateOfficeUser() {
  const [form, setForm] = useState({
    email_adress: "",
    user_name: "",
    usr_password: "",
    confirm_password: "",
    user_type: "admin",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const { status } = useGlobalState();
  const lang = status.setting?.lang;

  const [passVisible, setPassVisible] = useState(false);
  const [passTwoVisible, setPassTwoVisible] = useState(false);
  const [passType, setPassType] = useState("password");
  const [passTypeTwo, setPassTypeTwo] = useState("password");

  const handleChange = (e: any) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (password: string) => {
    const minLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    return minLength && hasUpper && hasNumber && hasSpecial;
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    // ✅ check password match
    if (form.usr_password !== form.confirm_password) {
      setMessage({
        type: lang === "en" ? "error" : "ስህተት",
        text: lang === "en" ? "Passwords do not match" : "የይለፍ ቃሎች አይመሳሰሉም",
      });
      return;
    }

    // ✅ check strong password ONLY if enabled
    if (status.setting.security?.strongPassword) {
      if (!validatePassword(form.usr_password)) {
        setMessage({
          type: lang === "en" ? "error" : "ስህተት",
          text:
            lang === "en"
              ? "Password must be 8+ chars, include uppercase, number, and symbol"
              : "የይለፍ ቃል 8+ መሆን አለበት፣ አቢይ ሆሄያት፣ ቁጥር እና ምልክት ያካቱ",
        });
        return;
      }
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/officeUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      setMessage({
        type: res.ok
          ? lang === "en"
            ? "success"
            : "ስኬት"
          : lang === "en"
            ? "error"
            : "ስህተት",
        text:
          data.message || lang === "en" ? "Unexpected error" : "ያልተጠበቀ ስህተት",
      });
    } catch {
      setMessage({
        type: lang === "en" ? "error" : "ስተት",
        text: lang === "en" ? "Server error" : "የሰርቨር ስህተት",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      <div
        className={`max-w-md mx-auto p-6 ${
          status.setting?.theme === "light" ? "bg-gray-50" : "bg-gray-700"
        } shadow rounded`}
      >
        <MessageBox type={message.type} text={message.text} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <TextInput
            name="email_adress"
            value={form.email_adress}
            onChange={handleChange}
            placeholder={status.setting?.lang === "en" ? "Email" : "ኢሜል"}
          />

          <TextInput
            name="user_name"
            value={form.user_name}
            onChange={handleChange}
            placeholder={
              status.setting?.lang === "en" ? "Username" : "የተጠቃሚ ስም"
            }
          />

          {/* Password One */}
          <PasswordInput
            name="usr_password"
            type={passType}
            value={form.usr_password}
            onChange={handleChange}
            placeholder={status.setting?.lang === "en" ? "Password" : "የይለፍ ቃል"}
            visible={passVisible}
            toggleVisible={() => {
              setPassVisible(!passVisible);
              setPassType(passVisible ? "password" : "text");
            }}
            theme={status.setting?.theme}
          />
          {status.setting.security?.strongPassword && (
            <p className="text-xs text-gray-500">
              Password must contain: 8+ chars, uppercase, number, symbol
            </p>
          )}

          {/* Password Two */}
          <PasswordInput
            name="confirm_password"
            type={passTypeTwo}
            value={form.confirm_password}
            onChange={handleChange}
            placeholder={
              status.setting?.lang === "en"
                ? "confirm_password"
                : "የይለፍ ቃል ያረጋቅጡ"
            }
            visible={passTwoVisible}
            toggleVisible={() => {
              setPassTwoVisible(!passTwoVisible);
              setPassTypeTwo(passTwoVisible ? "password" : "text");
            }}
            theme={status.setting?.theme}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5376f6] text-white p-2 rounded hover:bg-[#5376f6d7] cursor-pointer"
          >
            {loading
              ? status.setting?.lang === "en"
                ? "Creating..."
                : "በመፍጠር ላይ..."
              : status.setting?.lang === "en"
                ? "Create User"
                : "ተጠቃሚ ይፍጠሩ"}
          </button>
        </form>
      </div>
    </div>
  );
}
