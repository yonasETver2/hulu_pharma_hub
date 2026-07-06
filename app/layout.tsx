"use client";

import "./globals.css";
import Header from "@/app/components/layout/Header";
import Footer from "@/app/components/layout/Footer";
import { Providers } from "./Providers";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <LayoutContent>{children}</LayoutContent>
        </Providers>
      </body>
    </html>
  );
}

// Separate client component that uses useSession safely
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Redirect unauthenticated users if they try to access /pharmacy
  useEffect(() => {
    if (status === "unauthenticated" && pathname.startsWith("/pharmacy")) {
      router.push("/components/login");
    }
  }, [status, pathname, router]);

  // Show nothing while loading
  if (status === "loading" && pathname.startsWith("/pharmacy")) return null;

  return (
    <div className="flex flex-col min-h-screen">
      {(!pathname.startsWith("/login") && session) ||
      !pathname.startsWith("/pharmacy") ? (
        <Header />
      ) : null}

      <main className="flex-grow pb-3">{children}</main>
      <Footer />
    </div>
  );
}
