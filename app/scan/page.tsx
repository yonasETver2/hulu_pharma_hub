import { Suspense } from "react";
import ScanClient from "./ScanClient";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ScanClient />
    </Suspense>
  );
}
