"use client";
import { useRef, useEffect, useState } from "react";

type QrScannerNativeProps = {
  onScan: (code: string, param?: any) => void;
  param?: any;
};

export default function QrScannerNative({
  onScan,
  param,
}: QrScannerNativeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      if (!navigator.mediaDevices || !window.BarcodeDetector) return;

      const video = videoRef.current;
      if (!video) return;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });

      video.srcObject = stream;
      await video.play();

      const barcodeDetector = new (window as any).BarcodeDetector({
        formats: ["qr_code"],
      });

      const detect = async () => {
        if (!video || scanned) return;

        try {
          const barcodes = await barcodeDetector.detect(video);

          if (barcodes.length > 0) {
            setScanned(true);
            onScan(barcodes[0].rawValue, param);
          }
        } catch (err) {
          console.error(err);
        }

        requestAnimationFrame(detect);
      };

      detect();
    };

    startCamera();
  }, [onScan, param, scanned]);

  return (
    <div className="relative w-full max-w-md mx-auto">
      <video ref={videoRef} className="w-full rounded-2xl shadow-xl border" />

      <div className="absolute inset-0 rounded-2xl bg-black/20 pointer-events-none"></div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-64 h-64 border-4 border-white rounded-xl">
          <div className="absolute left-0 right-0 h-1 bg-green-400 animate-pulse top-1/2"></div>
        </div>
      </div>

      <p className="text-center mt-4 text-gray-500 text-sm">
        Align the QR code within the frame to scan
      </p>
    </div>
  );
}
