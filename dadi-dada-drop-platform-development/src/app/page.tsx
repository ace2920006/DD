import Link from "next/link";
import { ShieldCheck, MapPin, Users, HeartHandshake, ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { Card, Btn } from "@/components/ui";

export default function Home() {
  return (
    <div>
      <section className="bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-2 bg-white/15 px-4 py-2 rounded-full font-semibold text-sm">♿ Accessible mobility • Human assistance, not replacement</p>
            <h1 className="mt-5 text-4xl md:text-6xl font-extrabold leading-tight">Park Far.<br />Care More.</h1>
            <p className="mt-4 text-xl text-teal-50">We'll Bring Them Safely. Verified captains walk with your loved ones from legal parking to the destination — and back.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/book" className="min-h-[52px] px-7 py-3 rounded-xl bg-white text-teal-800 font-bold inline-flex items-center gap-2">Book a Captain <ArrowRight /></Link>
              <Link href="/how-it-works" className="min-h-[52px] px-7 py-3 rounded-xl border-2 border-white font-bold">How It Works</Link>
            </div>
            <ul className="mt-6 space-y-2 text-teal-50">
              <li className="flex gap-2"><CheckCircle2 /> No lifting without training & equipment</li>
              <li className="flex gap-2"><CheckCircle2 /> Consent recorded before every trip</li>
              <li className="flex gap-2"><CheckCircle2 /> QR + OTP verified handover</li>
            </ul>
          </div>
          <div className="grid gap-4">
            <Card className="text-slate-800">
              <p className="font-bold flex items-center gap-2"><MapPin className="text-teal-700" /> Live example</p>
              <p className="mt-1 text-slate-600">City Mall Parking → Main Entrance → Destination</p>
              <div className="mt-3 rounded-xl overflow-hidden border">
                <iframe title="Map preview" className="w-full h-48" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=72.87%2C19.07%2C72.89%2C19.09&layer=mapnik&marker=19.08%2C72.88" />
              </div>
              <p className="mt-2 text-sm">GPS is opt-in and only during active trips. Otherwise we show last confirmed status.</p>
            </Card>
            <div className="grid grid-cols-3 gap-3 text-center">
              <Card><p className="text-2xl font-extrabold text-teal-800">120+</p><p className="text-sm">Verified captains</p></Card>
              <Card><p className="text-2xl font-extrabold text-teal-800">4.8★</p><p className="text-sm">Avg rating</p></Card>
              <Card><p className="text-2xl font-extrabold text-teal-800">98%</p><p className="text-sm">On-time</p></Card>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-extrabold text-center">Why families trust Dadi-Dada Drop</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          <Card><ShieldCheck className="text-teal-700" size={32} /><h3 className="mt-2 font-bold text-lg">Verified captains</h3><p className="text-slate-600">Identity, training & reference checks. Unverified captains are never assigned.</p></Card>
          <Card><HeartHandshake className="text-teal-700" size={32} /><h3 className="mt-2 font-bold text-lg">Consent first</h3><p className="text-slate-600">We never force assistance. Age never means lack of decision-making ability.</p></Card>
          <Card><Users className="text-teal-700" size={32} /><h3 className="mt-2 font-bold text-lg">Safe handover</h3><p className="text-slate-600">Single-use QR + OTP, authorized recipient check, supervisor escalation on failure.</p></Card>
        </div>
        <div className="mt-8 rounded-2xl bg-amber-50 border border-amber-200 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-semibold">Need help now? <span className="font-normal">Call support — we answer in English, हिन्दी, मराठी.</span></p>
          <Link href="/contact" className="min-h-[48px] px-6 py-3 rounded-xl bg-teal-700 text-white font-bold inline-flex items-center gap-2"><Phone /> Contact Support</Link>
        </div>
      </section>
    </div>
  );
}
