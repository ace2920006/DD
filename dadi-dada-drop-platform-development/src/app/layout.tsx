import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Phone, ShieldCheck, Accessibility } from "lucide-react";

export const metadata: Metadata = {
  title: "Dadi-Dada Drop — Park Far. Care More.",
  description: "Human-assisted mobility for elderly and limited-mobility passengers. Verified captains, safe handovers, legal parking to destination.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#f6fbfa] text-slate-900 antialiased">
        <Navbar />
        <main id="main">{children}</main>
        <footer className="mt-16 bg-teal-950 text-teal-50">
          <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8">
            <div>
              <p className="font-extrabold text-lg flex items-center gap-2"><Accessibility /> Dadi-Dada Drop</p>
              <p className="mt-2 text-teal-100">Park Far. Care More. We'll Bring Them Safely.</p>
              <p className="mt-2 text-sm text-teal-200">Non-medical mobility assistance only. Medical transport via qualified providers.</p>
            </div>
            <div>
              <p className="font-bold">Support</p>
              <p className="mt-2 flex items-center gap-2"><Phone size={16} /> 1800-XXX-XXXX (24×7)</p>
              <p className="text-sm text-teal-200">Emergency: press SOS in dashboard. Captains never leave passengers unattended.</p>
            </div>
            <div>
              <p className="font-bold flex items-center gap-2"><ShieldCheck size={18} /> Safety promise</p>
              <ul className="mt-2 text-sm space-y-1 text-teal-100 list-disc pl-5">
                <li>Verified & trained captains only</li>
                <li>Consent before every escort</li>
                <li>QR + OTP verified handover</li>
                <li>Printed trip cards supported</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-teal-800 text-center text-xs py-4 text-teal-300">© 2026 Dadi-Dada Drop • Accessible by design • EN / हिन्दी / मराठी</div>
        </footer>
      </body>
    </html>
  );
}
