"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/app/components/ui/card";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { formatEthiopianDate } from "@/tools/constants";

type UnpaidCheck = {
  id: number;
  supplier: string;
  endDate: string;
  remainingDate: number;
  amount: number;
  paid: number;
};

function ToggleIcon({ open }: { open: boolean }) {
  return open ? (
    <ChevronDown className="w-5 h-5" />
  ) : (
    <ChevronRight className="w-5 h-5" />
  );
}

export default function UnpaidDrug() {
  const { status } = useGlobalState();
  const unpaidDays = status.setting.reminders.unpaid;
  const theme = status.setting?.theme;
  const lang = status.setting?.lang;

  const [showChecks, setShowChecks] = useState(false);
  const [data, setData] = useState<UnpaidCheck[]>([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (date?: string | null) => {
    if (!date) return "-";

    const d = new Date(date);
    if (isNaN(d.getTime())) return "-";

    return new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(d);
  };
  // =========================
  // FETCH FROM DB
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/alerts/unpaidChecks", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            unpaidDays: status.setting.reminders.unpaid,
          }),
        });

        // 🔥 SAFE CHECK BEFORE PARSING JSON
        if (!res.ok) {
          setData([]);
          return;
        }

        const text = await res.text();
        const json = text ? JSON.parse(text) : [];

        setData(Array.isArray(json) ? json : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [status.setting.reminders.unpaid]);

  return (
    <div>
      <Card className={`${theme === "light" ? "bg-gray-100" : "bg-gray-700"}`}>
        <CardContent className="p-4">
          {/* HEADER */}
          <div
            onClick={() => setShowChecks(!showChecks)}
            className="flex justify-between items-center cursor-pointer"
          >
            <h2 className="font-semibold text-orange-600">
              {lang === "en" ? "Unpaid Checks" : "ያልተከፈሉ ቼኮች"} ({data.length})
            </h2>
            <ToggleIcon open={showChecks} />
          </div>

          {/* LOADING */}
          {loading && (
            <p className="text-sm text-gray-500 mt-2">
              {lang === "en" ? "Loading..." : "በመጫን ላይ..."}
            </p>
          )}

          {/* LIST */}
          {showChecks && !loading && (
            <div className="mt-3">
              <p className="flex justify-end italic text-sm text-gray-500">
                {lang === "en"
                  ? `Reminder: Unpaid check before due date ${unpaidDays}`
                  : `ማሳሰቢያ፡ ያልተከፈሉ የቼክ ክፍያዎች ከ${unpaidDays} ቀን የክፍያ ማብቂያ በፊት`}
              </p>
              {data.length === 0 ? (
                <p className="text-green-600 text-sm">
                  {lang === "en"
                    ? "No unpaid checks due soon"
                    : "ምንም የሚቀሩ ቼኮች የሉም"}
                </p>
              ) : (
                data.map((c) => (
                  <div
                    key={c.id}
                    className="flex justify-between border-b py-2"
                  >
                    {/* SUPPLIER */}
                    <span>{c.supplier}</span>

                    {/* TABLE */}
                    <table className="border-separate border-spacing-x-3 text-end">
                      <thead>
                        <tr className="text-sm">
                          <th>
                            {lang === "en" ? "Check Pay Day" : "ቼክ መክፈያ ቀን"}
                          </th>
                          <th>{lang === "en" ? "Remaining Day" : "ቀሪ ቀናት"}</th>
                        </tr>
                      </thead>

                      <tbody>
                        <tr className="font-serif">
                          <td>
                            {" "}
                            {lang === "en"
                              ? new Date(c.endDate).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  },
                                )
                              : formatEthiopianDate(new Date(c.endDate))}
                          </td>
                          <td className="font-semibold text-orange-600">
                            {c.remainingDate}
                          </td>
                        </tr>

                        <tr>
                          <td colSpan={2} className="font-bold text-red-600">
                            {Number(c.amount).toLocaleString()}{" "}
                            {lang === "en" ? "ETB" : "ብር"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
