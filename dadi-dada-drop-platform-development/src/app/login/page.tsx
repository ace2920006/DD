"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls } from "@/components/ui";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const r = await fetch("/api/v1/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), credentials: "include" });
    const j = await r.json(); setLoading(false);
    if (!j.success) { setErr(j.error); return; }
    window.location.href = "/dashboard";
  }
  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <Card>
        <h1 className="text-3xl font-extrabold">Login</h1>
        <p className="text-slate-600 mt-1">Welcome back. Your trips are waiting.</p>
        {err && <p role="alert" className="mt-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3">{err}</p>}
        <form onSubmit={submit} className="mt-5">
          <Field label="Email" htmlFor="email"><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className={inputCls} autoComplete="email" /></Field>
          <Field label="Password" htmlFor="password"><input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className={inputCls} autoComplete="current-password" /></Field>
          <Btn type="submit" disabled={loading} className="w-full">{loading ? "Logging in…" : "Login"}</Btn>
        </form>
        <p className="mt-4 text-center">New here? <Link href="/register" className="font-bold text-teal-800 underline">Create account</Link></p>
        <div className="mt-4 bg-teal-50 rounded-xl p-3 text-sm">
          <p className="font-bold">Demo accounts (after seed):</p>
          <p>customer@demo.in / demo123 • captain@demo.in / demo123 • admin@demo.in / demo123 • partner@demo.in / demo123</p>
        </div>
      </Card>
    </div>
  );
}
