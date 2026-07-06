"use client";

import { useGlobalState } from "@/app/globalContext/GlobalState";
import { useEffect, useRef } from "react";

type Props = {
  onScan: (data: string) => void;
};

export default function LotScanner({ onScan }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const {status} = useGlobalState()
  const lang = status.setting?.lang

  useEffect(() => {
    let active = true;

    const startScanner = async () => {
      if (!navigator.mediaDevices || !videoRef.current) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });

        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true"); // mobile support
        await videoRef.current.play();

        const scanLoop = () => {
          if (!active) return;

          // Use BarcodeDetector if available
          if ("BarcodeDetector" in window) {
            const detector = new (window as any).BarcodeDetector({
              formats: ["qr_code"],
            });

            detector
              .detect(videoRef.current!)
              .then((barcodes: any[]) => {
                if (barcodes.length) {
                  onScan(barcodes[0].rawValue); // 🔹 scanned result
                  active = false;

                  // Stop camera
                  const tracks = (videoRef.current!.srcObject as MediaStream).getTracks();
                  tracks.forEach((t) => t.stop());
                } else {
                  requestAnimationFrame(scanLoop);
                }
              })
              .catch(() => requestAnimationFrame(scanLoop));
          } else {
            // fallback: retry
            requestAnimationFrame(scanLoop);
          }
        };

        scanLoop();
      } catch (err) {
        console.error( lang === "en" ? "Camera error:" : "የካሜራ ስተት", err);
      }
    };

    startScanner();

    return () => {
      active = false;
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach((t) => t.stop());
      }
    };
  }, [onScan]);

  return (
    <video
      ref={videoRef}
      className="w-full h-64 rounded-lg border border-gray-300 object-cover"
    />
  );
}