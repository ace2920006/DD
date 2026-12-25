"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Accessibility, Menu, X, Globe, Bell } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [notifs, setNotifs] = useState(0);

  async function load() {
    try {
      const r = await fetch("/api/v1/auth/me", { credentials: "include" });
      const j = await r.json();
      if (j.success) setUser(j.data.user);
      const n = await fetch("/api/v1/notifications", { credentials: "include" });
      const nj = await n.json();
      if (nj.success) setNotifs(nj.data.filter((x: any) => !x.isRead).length);
    } catch {}
  }
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);

  async function logout() {
    await fetch("/api/v1/auth/me", { method: "POST", credentials: "include" });
    setUser(null); window.location.href = "/";
  }

  const links = [
    { href: "/", label: lang === "hi" ? "होम" : lang === "mr" ? "मुख्यपृष्ठ" : "Home" },
    { href: "/about", label: lang === "hi" ? "हमारे बारे में" : lang === "mr" ? "आमच्याबद्दल" : "About" },
    { href: "/how-it-works", label: lang === "hi" ? "कैसे काम करता है" : lang === "mr" ? "कसे काम करते" : "How It Works" },
    { href: "/book", label: lang === "hi" ? "बुक करें" : lang === "mr" ? "बुक करा" : "Book a Captain" },
    { href: "/contact", label: lang === "hi" ? "संपर्क" : lang === "mr" ? "संपर्क" : "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-teal-100">
      <a href="#main" className="skip-link">Skip to main content</a>
      <nav className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3" aria-label="Main navigation">
        <Link href="/" className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-teal-700 text-white grid place-items-center" aria-hidden="true"><Accessibility size={26} /></span>
          <span>
            <span className="block font-extrabold text-lg leading-none text-teal-900">Dadi-Dada Drop</span>
            <span className="block text-xs text-slate-600">Park Far. Care More.</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => <Link key={l.href} href={l.href} className="px-3 py-2 rounded-lg font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800">{l.label}</Link>)}
        </div>
        <div className="hidden md:flex items-center gap-2">
          <label className="flex items-center gap-1 text-sm font-medium">
            <Globe size={16} aria-hidden="true" />
            <select aria-label="Language" value={lang} onChange={e => setLang(e.target.value)} className="border rounded-lg px-2 py-2">
              <option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option>
            </select>
          </label>
          {user ? (
            <>
              <Link href="/dashboard" className="px-4 py-2 rounded-xl bg-teal-700 text-white font-semibold">Dashboard ({user.name.split(" ")[0]})</Link>
              <span className="relative" aria-label={`${notifs} unread notifications`}><Bell size={22} />{notifs > 0 && <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full w-5 h-5 grid place-items-center">{notifs}</span>}</span>
              <button onClick={logout} className="px-4 py-2 rounded-xl border-2 border-slate-300 font-semibold">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 rounded-xl border-2 border-teal-700 text-teal-800 font-semibold">Login</Link>
              <Link href="/register" className="px-4 py-2 rounded-xl bg-teal-700 text-white font-semibold">Register</Link>
            </>
          )}
        </div>
        <button className="md:hidden p-2" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-2 bg-white border-t">
          {links.map(l => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 px-3 rounded-lg bg-teal-50 font-medium">{l.label}</Link>)}
          {user ? <><Link href="/dashboard" className="py-3 px-3 rounded-lg bg-teal-700 text-white font-semibold text-center">Dashboard</Link><button onClick={logout} className="py-3 rounded-lg border font-semibold">Logout</button></> : <><Link href="/login" className="py-3 text-center rounded-lg border-2 border-teal-700 font-semibold">Login</Link><Link href="/register" className="py-3 text-center rounded-lg bg-teal-700 text-white font-semibold">Register</Link></>}
        </div>
      )}
    </header>
  );
}
