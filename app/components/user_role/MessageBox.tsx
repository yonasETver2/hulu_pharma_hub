"use client";

interface Message {
  text: string;
  type?: "success" | "error" | "info"; // optional, fallback to gray
}

interface MessageBoxProps {
  message?: Message | null;
}

export default function MessageBox({ message }: MessageBoxProps) {
  if (!message?.text) return null;

  const bgColor =
    message.type === "success"
      ? "bg-green-500"
      : message.type === "error"
      ? "bg-red-500"
      : "bg-gray-500";

  return <p className={`mb-4 p-2 rounded text-white ${bgColor}`}>{message.text}</p>;
}
