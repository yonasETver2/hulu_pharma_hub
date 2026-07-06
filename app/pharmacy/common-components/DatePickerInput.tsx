"use client";

import React, { useEffect, useRef, useState } from "react";
import InputField from "@/app/pharmacy/common-components/InputField";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import {
  ethiopianToGregorian,
  gregorianToEthiopianDate,
} from "@/tools/constants";
import EthiopianCalendarMenu from "@/app/components/CustomCalenderPicker/EthiopianDatePicker";
import GregorianCalendarMenu from "@/app/components/CustomCalenderPicker/GregorianCalendarPicker";
import { createPortal } from "react-dom";

interface DatePickerInputProps {
  label: string;
  valueEth: any;
  valueGregorian: string;
  onSelectEth: (eth: any) => void;
  onSelectGregorian: (greg: string) => void;
  displayEth?: boolean;
}

export default function DatePickerInput({
  label,
  valueEth,
  valueGregorian,
  onSelectEth,
  onSelectGregorian,
  displayEth = true,
}: DatePickerInputProps) {
  const { status } = useGlobalState();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const calendarRef = useRef<HTMLDivElement | null>(null);
  const [openCalendar, setOpenCalendar] = useState(false);
  const [calendarPosition, setCalendarPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const CALENDAR_WIDTH = 320;
  const CALENDAR_HEIGHT = status?.setting?.lang === "en" ? 222 : 260;
  const GAP = 4;

  const formatLocalDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const formatDateForInput = (ethDate: any) => {
    if (!ethDate) return "";
    if (displayEth && status?.setting?.lang === "en") {
      return formatLocalDate(ethiopianToGregorian(ethDate));
    }
    return `${ethDate.year}-${String(ethDate.month).padStart(2, "0")}-${String(ethDate.day).padStart(2, "0")}`;
  };

  const handleEthSelect = (ethDate: any) => {
    const greg = ethiopianToGregorian(ethDate);
    onSelectEth(ethDate);
    onSelectGregorian(formatLocalDate(greg));
    setOpenCalendar(false);
  };

  const handleGregSelect = (date: Date) => {
    const eth = gregorianToEthiopianDate(date);
    onSelectEth(eth);
    onSelectGregorian(formatLocalDate(date));
    setOpenCalendar(false);
  };

  // Calculate calendar position
  const updateCalendarPosition = () => {
    if (!containerRef.current || !openCalendar) return;

    const rect = containerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top: number;

    if (spaceBelow < CALENDAR_HEIGHT && spaceAbove > spaceBelow) {
      // Open upwards
      top = rect.top - CALENDAR_HEIGHT - GAP;
      if (top < GAP) top = GAP;
    } else {
      // Open downwards
      top = rect.bottom + GAP;
      if (top + CALENDAR_HEIGHT > viewportHeight - GAP) {
        top = viewportHeight - CALENDAR_HEIGHT - GAP;
      }
    }

    let left = rect.left;
    if (left + CALENDAR_WIDTH > viewportWidth - GAP) {
      left = viewportWidth - CALENDAR_WIDTH - GAP;
    }

    setCalendarPosition({ top, left });
  };

  // Update position on open, scroll, and resize
  useEffect(() => {
    if (!openCalendar) return;

    updateCalendarPosition();
    window.addEventListener("scroll", updateCalendarPosition);
    window.addEventListener("resize", updateCalendarPosition);

    return () => {
      window.removeEventListener("scroll", updateCalendarPosition);
      window.removeEventListener("resize", updateCalendarPosition);
    };
  }, [openCalendar]);

  // Close calendar on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        calendarRef.current?.contains(target)
      )
        return;
      setOpenCalendar(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayValue = displayEth
    ? formatDateForInput(valueEth)
    : valueGregorian;

  return (
    <div ref={containerRef} className="relative">
      <InputField
        value={displayValue}
        onClick={() => setOpenCalendar((prev) => !prev)}
        readOnly
        label={label}
        type="text"
      />

      {openCalendar &&
        calendarPosition &&
        createPortal(
          <div
            ref={calendarRef}
            className="z-9999 px-2 py-0.5"
            style={{
              position: "fixed",
              top: calendarPosition.top,
              left: calendarPosition.left,
              width: CALENDAR_WIDTH,
            }}
          >
            {displayEth && status?.setting?.lang !== "en" ? (
              <EthiopianCalendarMenu
                selected={valueEth}
                onSelect={handleEthSelect}
              />
            ) : (
              <GregorianCalendarMenu
                selected={
                  valueGregorian ? new Date(valueGregorian) : new Date()
                }
                onSelect={handleGregSelect}
              />
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
