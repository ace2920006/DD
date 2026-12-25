"use client";
import { useState } from "react";
import { Card, Btn, Field, inputCls } from "@/components/ui";
export default function Contact() {
  const [form, setForm] = useState({ type: "General", description: "" });
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/v1/safety", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: form.type, description: form.description, severity: form.type === "Emergency" ? "CRITICAL" : "MEDIUM" }), credentials: "include" });
    const j = await r.json();
    setMsg(j.success ? "Report sent. Our team will contact you shortly." : j.error + " (Please login first, or call 1800-XXX-XXXX)");
  }
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-extrabold">Contact & Support</h1>
      <p className="mt-2 text-slate-600">24×7 support in English, हिन्दी, मराठी. For emergencies, call immediately — do not wait for form.</p>
      <Card className="mt-6">
        <p className="font-bold text-lg">📞 1800-XXX-XXXX (toll-free)</p>
        <p>✉️ support@dadi-dada-drop.in</p>
      </Card>
      <Card className="mt-4">
        <h2 className="font-bold text-xl">Send a message / safety report</h2>
        {msg && <p className="mt-2 bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">{msg}</p>}
        <form onSubmit={submit} className="mt-4">
          <Field label="Type" htmlFor="type"><select id="type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={inputCls}><option>General</option><option>Emergency</option><option>Complaint</option><option>Feedback</option></select></Field>
          <Field label="Message" htmlFor="desc"><textarea id="desc" required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className={`${inputCls} min-h-[120px]`} /></Field>
          <Btn type="submit">Send</Btn>
        </form>
      </Card>
    </div>
  );
}
