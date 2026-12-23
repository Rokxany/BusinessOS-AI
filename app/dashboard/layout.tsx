import { Suspense } from "react";
import { Manrope } from "next/font/google";
import { DashboardShell } from "./dashboard-shell";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dashboard",
});

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className={manrope.variable}>
      <Suspense fallback={children}>
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
    </div>
  );
}
