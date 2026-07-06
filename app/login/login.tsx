"use client";

import React, { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { LABELS } from "@/tools/languages";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

type Lang = "en" | "am";

export default function Login() {
  const router = useRouter();
  const { status } = useGlobalState();
  const lang: Lang = status.setting?.lang || "en";
  const [requires2FA, setRequires2FA] = useState(false);
  const [otp, setOtp] = useState("");
  const [tempUserId, setTempUserId] = useState("");

  const [identifier, setIdentifier] = useState(""); // email or username
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [passEyeOne, setPassEyeOne] = useState(false);
  const [inputTypeOne, setInputTypeOne] = useState("password");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();
  const [userType, setUserType] = useState("admin");

  // useEffect(() => {
  //   const paramUserType = searchParams.get("userType");
  //   const savedUserType =
  //     typeof window !== "undefined" ? localStorage.getItem("userType") : null;

  //   setUserType(paramUserType || savedUserType || "user");
  // }, []);

  useEffect(() => {
    const paramUserType = searchParams.get("userType");

    const savedUserType =
      typeof window !== "undefined" ? localStorage.getItem("userType") : null;

    // console.log("PARAM USER TYPE:", paramUserType);
    // console.log("SAVED USER TYPE:", savedUserType);

    setUserType(paramUserType || savedUserType || "admin");
  }, []);

  // Save userType to localStorage whenever it changes
  useEffect(() => {
    if (userType) {
      localStorage.setItem("userType", userType);
    }
  }, [userType]);

  const handelEyeOne = () => {
    setPassEyeOne((prev) => {
      setInputTypeOne(prev ? "password" : "text");
      return !prev;
    });
  };

  const getDeviceId = () => {
    let deviceId = localStorage.getItem("device_id");

    if (!deviceId) {
      deviceId =
        crypto?.randomUUID?.() ||
        Math.random().toString(36).substring(2) + Date.now().toString();

      localStorage.setItem("device_id", deviceId);
    }

    return deviceId;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    const controller = new AbortController();
    if (e) e.preventDefault();
    if (loading) return;

    if (!identifier || !password) {
      setError(LABELS.errReq[lang]);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const deviceId = getDeviceId();

      const res = await signIn("credentials", {
        redirect: false,
        email: identifier,
        password,
        userType,
        deviceId,
      });

      // ❌ login failed
      if (!res?.ok) {
        setError(
          lang === "en"
            ? "Invalid credentials or user type"
            : "የተሳሳተ የሚስጥር አይነት ወይም የተጠቃሚ አይነት",
        );
        return;
      }

      // ==============================
      // 🔐 OTP / 2FA LOGIC (DISABLED)
      // ==============================
      /*
    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();

    if (session?.requires2FA) {
      setRequires2FA(true);
      setTempUserId(session.tempUserId);
      return;
    }
    */

      // ✅ direct login
      router.push("/home_menu");
    } catch (err) {
      setError(
        lang === "en" ? "Unexpected error occurred" : "ያልተጠበቀ ስህተት ተከስቷል",
      );
      console.error(err);
    } finally {
      setLoading(false);
    }

    return () => controller.abort();
  };

  const handleVerifyOTP = async () => {
    const controller = new AbortController();
    if (!otp) {
      setError(lang === "en" ? "Enter OTP" : "OTP ያስገቡ");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: tempUserId,
          otp,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(lang === "en" ? "Invalid OTP" : "የተሳሳተ OTP");
        return;
      }

      // ✅ NOW ACTUALLY LOG THE USER IN
      const loginRes = await signIn("credentials", {
        redirect: false,
        email: identifier,
        password,
        userType,
        deviceId: getDeviceId(),
        isVerified: "true", // ✅ important
      });

      if (loginRes?.ok) {
        router.push("/home_menu"); // ✅ fixed route
      }
    } catch (err) {
      setError(lang === "en" ? "OTP verification failed" : "የOTP ማረጋገጫ አልተሳካም");
    } finally {
      setLoading(false);
    }
    return () => controller.abort();
  };

  return (
    <div className="flex justify-center mt-16 px-4">
      <div className="w-full max-w-md  border border-gray-300 shadow-md rounded-md p-4 space-y-3">
        <p className="text-center font-bold text-xl">{LABELS.logIn[lang]}</p>

        {!requires2FA ? (
          <form onSubmit={handleSubmit}>
            <input
              id="identifier"
              className="block border border-gray-400 rounded-md w-full p-1 mb-3"
              type="text"
              placeholder={LABELS.userName[lang]}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              aria-required="true"
            />

            <div className="flex justify-between border border-gray-400 rounded-md pr-1 w-full mb-3">
              <input
                id="password"
                className="w-full p-1 mr-1"
                type={inputTypeOne}
                placeholder={LABELS.passWord[lang]}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-required="true"
              />

              {/**passwored visbility */}
              <button
                type="button"
                onClick={handelEyeOne}
                className="flex items-center px-2"
                aria-label={passEyeOne ? "Hide password" : "Show password"}
              >
                {!passEyeOne ? (
                  <EyeOff
                    size={16}
                    className={
                      status.setting?.theme === "light"
                        ? "text-black"
                        : "text-white"
                    }
                  />
                ) : (
                  <Eye
                    size={16}
                    className={
                      status.setting?.theme === "light"
                        ? "text-black"
                        : "text-white"
                    }
                  />
                )}
              </button>
            </div>
            {/**request credential */}
            <p className="mb-3 text-center">
              {" "}
              {status.setting?.lang === "en" ? "If no account" : "አካውንት ከሌለ"}
              <span className="font-bold text-[#5376f6] hover:text-[#5376f6a8] cursor-pointer">
                {status.setting?.lang === "en" ? "Request" : "ይጠይቁ"}
              </span>
            </p>

            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className={`bg-[#5376f6] w-full rounded-md p-1 text-white cursor-pointer hover:bg-[#5376f6a0] ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading
                ? status.setting?.lang === "en"
                  ? "Logging in..."
                  : "እየገባ ነው..."
                : LABELS.logIn[lang]}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-center font-semibold">
              {lang === "en" ? "Enter OTP" : "OTP ያስገቡ"}
            </p>

            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full border border-gray-400 rounded-md p-2"
              placeholder="6-digit code"
            />

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <button
              onClick={handleVerifyOTP}
              disabled={loading}
              className="bg-[#5376f6] w-full rounded-md p-2 text-white"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
