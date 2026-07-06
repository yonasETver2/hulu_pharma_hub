"use client";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useSession } from "next-auth/react";
import { xAxisDefaultProps } from "recharts/types/cartesian/XAxis";

export default function PaymentPanel() {
  const { status, casherCart, setCasherCart, dailySales, setDailySales } =
    useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const total = casherCart.reduce((sum, item) => sum + item.total, 0);
  const { data: session } = useSession();
  const casherId = session?.user.id;

  const handlePayment = async (method: string) => {
    if (casherCart.length === 0) return;

    const payload = {
      items: casherCart,
      method,
      cashierId: casherId,
      cashierName: casherId,
    };

    const res = await fetch("/api/sale/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (data.success) {
      alert("Payment successful!");
      setCasherCart([]);
    } else {
      alert(data.message || "Payment failed");
    }
  };

  return (
    <div
      className={` ${theme === "light" ? "bg-white" : "bg-gray-600"} p-4 rounded-xl shadow space-y-4 `}
    >
      <h2 className="text-xl font-semibold">
        {" "}
        {lang === "en" ? "Payment" : "ክፍያ"}
      </h2>

      <div className="text-2xl font-bold text-center">
        {total}
        {lang === "en" ? "ETB" : "ብር"}
      </div>

      <div className="grid grid-cols-1 gap-3">
        <button
          onClick={() => handlePayment("CASH")}
          className="bg-green-600 hover:bg-green-400 cursor-pointer  text-white py-2 rounded-lg"
        >
          {lang === "en" ? "Pay Cash" : "በጥሬ ይክፈሉ"}
        </button>

        <button
          onClick={() => handlePayment("CBE")}
          className="bg-blue-600 hover:bg-blue-400 cursor-pointer text-white py-2 rounded-lg"
        >
          {lang === "en" ? "Pay CBE" : "በንግድ ባንክ ይክፈሉ"}
        </button>

        <button
          onClick={() => handlePayment("TELEBIRR")}
          className="bg-yellow-500  hover:bg-yellow-300 cursor-pointer text-white py-2 rounded-lg"
        >
          {lang === "en" ? "Pay Telebirr" : "በቴሌ ብር ይክፈሉ"}
        </button>
        <button
          onClick={() => handlePayment("OTHERBANK")}
          className="bg-blue-300 hover:bg-blue-200 cursor-pointer text-white py-2 rounded-lg"
        >
          {lang === "en" ? "  Pay Other Mony Transfer" : "በሌላ ገንዘብ አዘዋዋሪ ይክፈሉ"}
        </button>
      </div>
    </div>
  );
}
