"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls } from "@/components/ui";
import Link from "next/link";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "CUSTOMER", language: "en", licenseNumber: "" });
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setOk("");
    const r = await fetch("/api/v1/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form), credentials: "include" });
    const j = await r.json();
    if (!j.success) { setErr(j.error); return; }
    setOk("Account created! Redirecting to dashboard…");
    setTimeout(() => window.location.href = "/dashboard", 800);
  }
  return (
    <div className="max-w-lg mx-auto px-4 py-10">
      <Card>
        <h1 className="text-3xl font-extrabold">Create account</h1>
        <p className="text-slate-600 mt-1">Customer, Captain or Parking Partner. Captains need verification before trips.</p>
        {err && <p role="alert" className="mt-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3">{err}</p>}
        {ok && <p className="mt-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3">{ok}</p>}
        <form onSubmit={submit} className="mt-5">
          <Field label="Full name" htmlFor="name"><input id="name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} /></Field>
          <Field label="Email" htmlFor="email"><input id="email" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputCls} /></Field>
          <Field label="Phone" htmlFor="phone"><input id="phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputCls} /></Field>
          <Field label="Password (min 6)" htmlFor="password"><input id="password" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className={inputCls} /></Field>
          <Field label="I am a" htmlFor="role"><select id="role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className={inputCls}><option value="CUSTOMER">Customer / Family</option><option value="CAPTAIN">Captain</option><option value="PARTNER">Parking Partner</option></select></Field>
          {form.role === "CAPTAIN" && <Field label="License number" htmlFor="lic"><input id="lic" value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} className={inputCls} placeholder="e.g. MH-12-AB-1234" /></Field>}
          <Field label="Preferred language" htmlFor="lang"><select id="lang" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} className={inputCls}><option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option></select></Field>
          <Btn type="submit" className="w-full">Register</Btn>
        </form>
        <p className="mt-4 text-center">Already registered? <Link href="/login" className="font-bold text-teal-800 underline">Login</Link></p>
      </Card>
    </div>
  );
}
