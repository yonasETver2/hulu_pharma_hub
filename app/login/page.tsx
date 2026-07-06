"use client";
import React from "react";
import { Suspense } from "react";
import Login from "./login";

export default function LoginPage() {
  return (
    <Suspense fallback={<p>Loading login form...</p>}>
      <Login />
    </Suspense>
  );
}
