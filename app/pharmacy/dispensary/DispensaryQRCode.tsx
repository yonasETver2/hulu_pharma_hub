// components/DispensaryQRCode.tsx
"use client";
import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useRef } from "react";

type DispensaryQRCodeProps = {
  data: string; // JSON string or URL
};

export default function DispensaryQRCode({ data }: DispensaryQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { status } = useGlobalState();
  const lang = status.setting?.lang;

  useEffect(() => {
    if (!canvasRef.current) return;

    // Load qrcode.min.js via CDN
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/qrcode/build/qrcode.min.js";
    script.onload = () => {
      // @ts-ignore
      window.QRCode.toCanvas(canvasRef.current, data, { width: 200 });
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [data]);

  return (
    <div className="flex flex-col items-center mt-4">
      <canvas ref={canvasRef} />
      <p
        className={`mt-2  text-sm text-center ${status.setting.theme === "light" ? "text-gray-600" : "text-gray-300"}`}
      >
        {lang === "en"
          ? "Scan this QR code with your device to get the item information"
          : "የእቃውን መረጃ ለማግኘት ይህን የQR ኮድ ይቃኙ"}
      </p>
    </div>
  );
}
