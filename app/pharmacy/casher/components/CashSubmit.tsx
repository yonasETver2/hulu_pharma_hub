"use client";
import { useEffect, useState } from "react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useSession } from "next-auth/react";

export default function CashSubmit() {
  const { status } = useGlobalState();
  const lang = status.setting?.lang;
  const theme = status.setting?.theme || "light";

  const { data: session } = useSession();
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!session?.user?.id) return;

    const fetchTotal = async () => {
      const res = await fetch(
        `/api/cash/totalToSubmit?cashier_id=${session.user.id}`
      );

      const data = await res.json();

      if (data.success) {
        setTotal(data.total);
      }
    };

    fetchTotal();
  }, [session?.user?.id]); // ✅ IMPORTANT FIX

 const handleSubmit = async () => {
  if (!session?.user?.id) return;

  const res = await fetch("/api/cash/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      cashier_id: session.user.id,
      total: total, // ✅ PASS TOTAL DIRECTLY
    }),
  });

  const data = await res.json();

  if (data.success) {
    alert("Cash Submitted Successfully!");
    setTotal(0);
  }
};
  return (
    <div
      className={`p-4 rounded-xl shadow space-y-3 ${
        theme === "light"
          ? "bg-white text-black"
          : "bg-gray-800 text-white"
      }`}
    >
      <h2 className="text-xl font-semibold">
        {lang === "en" ? "Submit Cash" : "ጥሬ ብር ያስገቡ"}
      </h2>

      <p className="text-lg font-bold">
        {lang === "en" ? "Total to Submit:" : "አጠቃላይ የሚገባው:"} {total} ETB
      </p>

      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          className="bg-blue-300 hover:bg-blue-100 cursor-pointer px-6 py-2 rounded-lg transition"
        >
          {lang === "en" ? "Submit Daily Cash" : "የእለት ገንዘብ ያስገቡ"}
        </button>
      </div>
    </div>
  );
}