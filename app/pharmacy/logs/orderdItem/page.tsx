"use client";

import SideMenu from "@/app/components/menu/SideMenu";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useState } from "react";
import DatePickerInput from "../../common-components/DatePickerInput";
import { formatEthDateTimeNoMonthName } from "@/tools/constants";
import { Eye, EyeOff } from "lucide-react";

type Item = {
  id: number;
  row_id: string;
  name: string;
  brand_name: string;
  quantity: number;

  // 🔥 drug details
  item_type?: string;
  dosage_form?: string;
  drug_type?: string;
  specification?: string;
};

type Order = {
  id: number;
  created_at: string;
  items: Item[];
};

export default function OrdersPage() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const [fromEth, setFromEth] = useState<any>(null);
  const [toEth, setToEth] = useState<any>(null);
  const [resetKey, setResetKey] = useState(0);

  const fetchOrders = async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams();

      if (fromDate) params.append("from", fromDate);
      if (toDate) params.append("to", toDate);

      const res = await fetch(`/api/logs/orders?${params.toString()}`);

      if (!res.ok) {
        setOrders([]);
        return;
      }

      const text = await res.text();

      if (!text) {
        setOrders([]);
        return;
      }

      const data = JSON.parse(text);

      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchOrders();
    return () => controller.abort();
  }, []);

  const toggle = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div
      className={`p-6 ${
        theme === "light" ? "bg-gray-50" : "bg-black"
      } min-h-screen`}
    >
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={3}
      />

      {/* HEADER */}
      <div
        className={`sticky top-14 z-40 p-4 ${
          theme === "light" ? "bg-white" : "bg-black"
        }`}
      >
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-semibold">
              {" "}
              {lang === "en" ? "Orders" : "ትዛዞች"}
            </h1>
            <p>
              {lang === "en"
                ? "Track low-stock ordered items"
                : "በዝቅተኛ ክምችት የታዘዙ ዕቃዎችን ይከታተሉ"}
            </p>
          </div>
          {/* FILTER */}
          <div
            className={`${
              theme === "light" ? "bg-white" : "bg-gray-700"
            } p-5 rounded-2xl shadow-sm border flex flex-col md:flex-row gap-3 md:items-end`}
          >
            <div className="flex flex-col">
              <label className="text-sm text-gray-500">
                {lang === "en" ? "From" : "ከ"}
              </label>
              <DatePickerInput
                key={`from-${resetKey}`}
                label=""
                valueEth={fromEth}
                valueGregorian={fromDate}
                onSelectEth={setFromEth}
                onSelectGregorian={setFromDate}
                displayEth={true}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm text-gray-500">
                {lang === "en" ? "To" : "እስከ"}
              </label>
              <DatePickerInput
                key={`to-${resetKey}`}
                label=""
                valueEth={toEth}
                valueGregorian={toDate}
                onSelectEth={setToEth}
                onSelectGregorian={setToDate}
                displayEth={true}
              />
            </div>

            <button
              onClick={fetchOrders}
              className="bg-blue-600 hover:bg-blue-400 text-white px-4 py-2 rounded-lg"
            >
              {lang === "en" ? "Filter" : "ማጣሪያ"}
            </button>
          </div>
        </div>
      </div>

      {/* LIST */}
      <div className="mt-4">
        <div
          className={`${theme === "light" ? "bg-white" : "bg-gray-700"} rounded-2xl shadow-sm border divide-y`}
        >
          {loading ? (
            <div className="p-6 text-gray-500">
              {lang === "en" ? "Loading..." : "በመጫን ላይ"}
            </div>
          ) : orders.length === 0 ? (
            <div className="p-6 text-center text-gray-400">
              {" "}
              {lang === "en" ? "No orders found" : "ምንም ሽያጭ አልተገኘም"}
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id}>
                {/* ORDER HEADER */}
                <div
                  onClick={() => toggle(order.id)}
                  className={`p-4 flex justify-between items-center cursor-pointer transition rounded-2xl ${theme === "light" ? "hover:bg-gray-50 " : "hover:bg-gray-600"}`}
                >
                  <div>
                    <p className="font-medium">
                      {lang === "en" ? "Order" : "ትዛዝ"} #{order.id}
                    </p>
                    <p className="text-sm text-gray-500">
                      {lang === "en"
                        ? new Date(order.created_at).toLocaleString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                            hour12: true, // optional (AM/PM)
                          })
                        : formatEthDateTimeNoMonthName(order.created_at)}
                    </p>
                  </div>

                  <div
                    className={` ${theme === "light" ? "text-blue-600 hover:text-blue-400" : "text-blue-400 hover:text-blue-200"} text-sm font-medium`}
                  >
                    <div
                      className={`${theme === "light" ? "text-blue-600 hover:text-blue-400" : "text-blue-400 hover:text-blue-200"} `}
                    >
                      {expandedId === order.id ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </div>
                  </div>
                </div>

                {/* ITEMS */}
                {expandedId === order.id && (
                  <div
                    className={`${theme === "light" ? "bg-gray-50" : "bg-gray-700"} p-4 space-y-3`}
                  >
                    {order.items.length === 0 ? (
                      <p
                        className={` ${theme === "light" ? "text-gray-400" : "text-gray-200"}`}
                      >
                        {theme === "light"
                          ? "No items found"
                          : "ምንም አይነት አልተገኘም"}
                      </p>
                    ) : (
                      order.items.map((item) => (
                        <div
                          key={item.id}
                          className={`${theme === "light" ? "bg-white" : "bg-gray-600"} p-3 rounded-xl border flex justify-between`}
                        >
                          {/* LEFT */}
                          <div className="space-y-1">
                            <p className="font-medium">{item.name}</p>

                            <p
                              className={`text-xs  ${theme === "light" ? "text-gray-500" : "text-gray-400"}`}
                            >
                              {item.brand_name}
                            </p>

                            {/* DRUG DETAILS */}
                            <div className="flex gap-2 text-xs flex-wrap">
                              {item.item_type && (
                                <span
                                  className={`bg-green-100  text-green-700 px-2 py-0.5 rounded`}
                                >
                                  {item.item_type}
                                </span>
                              )}

                              {item.dosage_form && (
                                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                  {item.dosage_form}
                                </span>
                              )}

                              {item.drug_type && (
                                <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                                  {item.drug_type}
                                </span>
                              )}
                            </div>

                            {item.specification && (
                              <p className="text-xs text-gray-400">
                                {item.specification}
                              </p>
                            )}
                          </div>

                          {/* RIGHT */}
                          <div className="font-semibold">x{item.quantity}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
