import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dashboard",
});

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return <div className={manrope.variable}>{children}</div>;
}
