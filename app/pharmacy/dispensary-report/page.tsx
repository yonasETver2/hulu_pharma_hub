"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import React, { useEffect, useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { QRCodeCanvas } from "qrcode.react";
import SideMenu from "@/app/components/menu/SideMenu";
import { useSession } from "next-auth/react";

type DispatchItem = {
  productId: number;

  variant_id?: number;

  batch_id?: number;
  batch_no?: string;

  name: string;
  tradName: string;

  sellingPriceUnit: number;

  category: string;
  type: string;
  dosageForm: string;

  quantity: number;
};

type User = {
  sign_up_id: number;
  user_name: string;
};

export default function DispatchReport() {
  const { status, menuVisible, setMenuVisible } = useGlobalState();
  const { data: session } = useSession();
  const storemanId = session?.user.id;
  const lang = status.setting?.lang;
  const theme = status.setting?.theme;
  const [users, setUsers] = useState<User[]>([]);

  const [items, setItems] = useState<DispatchItem[]>([]);
  const [workerId, setWorkerId] = useState("");
  const [workerMode, setWorkerMode] = useState<"manual" | "qr">("manual");
  const [reportId, setReportId] = useState<number | null>(null);
  const [approved, setApproved] = useState(false);
  const [loading, setLoading] = useState(false);
  const isSubmitting = useRef(false);
  const requestIdRef = useRef<string>("");

  if (!requestIdRef.current) {
    requestIdRef.current = crypto.randomUUID();
  }

  const reportRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const data = localStorage.getItem("reportItems");
    if (data) setItems(JSON.parse(data));
  }, []);

  const submitReport = async () => {
    const controller = new AbortController();
    if (isSubmitting.current) return;
    isSubmitting.current = true;

    setLoading(true);

    try {
      // ✅ MERGE FIRST
      // const mergedItems = Object.values(
      //   items.reduce((acc: any, item) => {
      //     const key = String(item.variant_id ?? item.productId);

      //     if (!acc[key]) {
      //       acc[key] = { ...item };
      //     } else {
      //       acc[key].quantity += item.quantity;
      //     }

      //     return acc;
      //   }, {}),
      // );

      // console.log("MERGED ITEMS:", mergedItems); // 🔍 debug

      const res = await fetch("/api/dispatchReport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items, // ✅ IMPORTANT FIX
          storemanId,
          workerId,
          requestId: requestIdRef.current,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setReportId(data.reportId);
        localStorage.removeItem("reportItems");
        localStorage.removeItem("stock_dispatch_data");
        setItems([]);
        alert(
          lang === "en" ? "Dispatch submitted successfully" : "በተሳካ ሁኔታ ተልኳል",
        );
      }
    } finally {
      setLoading(false);
      isSubmitting.current = false;
    }
    return () => controller.abort();
  };

  const exportToPDF = async () => {
    if (!reportRef.current) return;

    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const img = canvas.toDataURL("image/png");

    const pdf = new jsPDF();
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;

    pdf.addImage(img, "PNG", 0, 0, width, height);
    pdf.save("dispatch-report.pdf");
  };

  // ✅ Live approval check
  useEffect(() => {
    const controller = new AbortController();
    if (!reportId) return;

    let isActive = true;

    const interval = setInterval(async () => {
      if (!isActive) return;

      try {
        const res = await fetch(`/api/getDispatch?reportId=${reportId}`);
        const data = await res.json();

        if (data.status === "verified") {
          setApproved(true);
          isActive = false;
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    }, 3000);

    return () => {
      isActive = false;
      clearInterval(interval);
      controller.abort();
    };
  }, [reportId]);

  // Generate QR value (temporary if reportId not ready)
  const qrValue = reportId
    ? `${window.location.origin}/scan?reportId=${reportId}`
    : `${window.location.origin}/scan?tempWorkerId=${workerId || "unknown"}`;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        if (data.length > 0) setWorkerId(data[0].sign_up_id.toString());
      })
      .catch((err) => console.error(err));
    return () => controller.abort();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <SideMenu
        menuVisible={menuVisible}
        setMenuVisible={setMenuVisible}
        count={2}
      />

      <div
        className={`text-3xl sticky top-14 z-40 py-2 ${
          theme === "light"
            ? "bg-white text-gray-800"
            : "bg-black text-gray-500"
        } shadow-sm `}
      >
        {/* Header */}
        <h1 className="text-2xl font-bold">
          {lang === "en" ? "Dispatch Verification" : "የማውጫ ማረጋገጫ"}
        </h1>
      </div>

      <div ref={reportRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT SIDE */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div
            className={`shadow rounded-xl border-2 ${
              theme === "light" ? "border-gray-300" : "border-gray-500"
            } p-4 overflow-auto max-h-[400px]`}
          >
            <div className="flex justify-between">
              <h2 className="font-semibold mb-3">
                {lang === "en" ? "Items" : "እቃዎች"}
              </h2>

              <div>
                <div className="flex justify-end">
                  <p className="font-semibold">{items.length}</p>
                  <p className="underline text-blue-600">
                    [{items.reduce((sum, it) => sum + it.quantity, 0)}]
                  </p>
                </div>

                <p>
                  {lang === "en" ? "ETB" : "ብር"}{" "}
                  <span className="font-italic text-blue-600">
                    {items.reduce((sum, it) => sum + it.sellingPriceUnit, 0)}
                  </span>
                </p>
              </div>
            </div>

            {/* ✅ SCROLL WRAPPER FOR STICKY HEADER */}
            <div className="max-h-[320px] overflow-auto">
              <table
                className={`w-full text-sm border ${
                  theme === "light" ? "border-gray-300" : "border-gray-500"
                } rounded-lg`}
              >
                <thead
                  className={`sticky top-0 z-30 ${
                    theme === "light" ? "bg-gray-200" : "bg-gray-500"
                  }`}
                >
                  <tr>
                    <th className="p-2 text-left">
                      {lang === "en" ? "SN" : "ተቁ"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Item" : "አይነት"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Trade Name" : "የንግድ ስም"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Category" : "ምድብ"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Drug Type" : "የመዳኒት አይነት"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Dosage Form" : "የቅመም መጠን"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Batch Number" : "የባች ቁጥር"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Price" : "ዋጋ"}
                    </th>
                    <th className="p-2 text-left">
                      {lang === "en" ? "Qty" : "መጠን"}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item, i) => (
                    <tr
                      key={i}
                      className={`border ${
                        theme === "light"
                          ? "border-gray-300"
                          : "border-gray-500"
                      }`}
                    >
                      <td className="p-2">{i + 1}</td>

                      <td className="p-2">{item.name}</td>

                      <td className="p-2">{item.tradName}</td>

                      <td className="p-2">{item.category}</td>

                      <td className="p-2">{item.type || "-"}</td>

                      <td className="p-2">{item.dosageForm || "-"}</td>

                      <td className="p-2">{item.batch_no || "-"}</td>

                      <td className="p-2">{item.sellingPriceUnit}</td>

                      <td className="p-2">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Worker */}
          <div
            className={`shadow rounded-xl p-4 space-y-4 ${theme === "light" ? "bg-gray-50" : "bg-gray-600"}`}
          >
            <h2 className="font-semibold">
              {lang === "en" ? "Worker Verification" : "የሰራተኛ ማረጋገጫ"}
            </h2>
            {workerMode === "manual" && (
              <select
                value={workerId}
                onChange={(e) => setWorkerId(e.target.value)}
                className="w-full border rounded-lg p-2 text-sm"
              >
                <option value="">
                  {lang === "en" ? "Select Worker" : "ሰራተኛ ይምረጡ"}
                </option>
                {users.length > 0 ? (
                  users.map((user) => (
                    <option
                      key={user.sign_up_id}
                      value={user.sign_up_id.toString()}
                    >
                      {user.user_name} ({user.sign_up_id})
                    </option>
                  ))
                ) : (
                  <option disabled>
                    {lang === "en" ? "No users found" : "ሰራተኞች አልተገኙም"}
                  </option>
                )}
              </select>
            )}

            {workerId && (
              <div
                className={`p-3 ${
                  theme === "light" ? "bg-green-200" : "bg-green-400"
                } border rounded text-sm`}
              >
                {lang === "en" ? "Dispensary worker" : "የመዳኒት ቤት ሰራተኛ"}:{" "}
                <b>
                  {users.find((u) => u.sign_up_id.toString() === workerId)
                    ?.user_name || workerId}
                </b>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE (QR CARD) */}
        <div className="space-y-4">
          <div
            className={`relative overflow-hidden rounded-2xl shadow-xl p-6 flex flex-col items-center text-center ${
              theme === "light"
                ? "bg-gradient-to-br from-white to-gray-100"
                : "bg-gradient-to-br from-gray-800 to-gray-900"
            }`}
          >
            {/* Badge */}
            <div className="absolute top-3 right-3 text-xs px-2 py-1 rounded-full bg-yellow-100 text-yellow-700">
              ● {lang === "en" ? "Live" : "ቀጥታ"}
            </div>

            <h2 className="text-lg font-semibold mb-1">
              {" "}
              {lang === "en" ? "Scan QR" : "QR ን ይቃኙ"}
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              {lang === "en"
                ? "Dispensary scans to approve"
                : "ለማረጋገጥ በመዳኒት ቤት ይቃኙ"}
            </p>

            <div className="bg-white p-4 rounded-xl shadow-inner">
              <QRCodeCanvas value={qrValue} size={170} />
            </div>

            <p className="mt-4 text-blue-600 font-mono text-lg">
              #{reportId || "Temporary"}
            </p>

            {reportId && (
              <div className="mt-4 text-sm">
                {approved ? (
                  <span className="text-green-600 font-semibold">
                    ✅ {lang === "en" ? "Approved" : "ተረጋግጧል"}
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-gray-500 text-xs">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>

                    {lang === "en"
                      ? "Waiting for approval..."
                      : "ማረጋገጫ በመጠባበቅ ላይ..."}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          onClick={exportToPDF}
          className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-500  cursor-pointer  text-white rounded-md"
        >
          {lang === "en" ? "Export PDF" : "ወደ PDF ይለውጡ"}
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={submitReport}
          className="px-3 py-1 text-sm bg-green-600 hover:bg-green-400 cursor-pointer text-white rounded-md"
        >
          {lang === "en" ? "Submit Report" : "ሪፖርት ያስገቡ"}
        </button>
      </div>
    </div>
  );
}
