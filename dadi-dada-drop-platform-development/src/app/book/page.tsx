"use client";
import { useEffect, useState } from "react";
import { Card, Btn, Field, inputCls, StatusBadge } from "@/components/ui";
import { MapPin, CreditCard, QrCode } from "lucide-react";

export default function Book() {
  const [parks, setParks] = useState<any[]>([]);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ parkingId: "", destination: "", assistanceType: "WALKING_SUPPORT", passengerName: "", passengerAge: "", passengerPhone: "", emergencyName: "", emergencyPhone: "", authorizedRecipientName: "", authorizedRecipientPhone: "" });
  const [result, setResult] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetch("/api/v1/parking", { credentials: "include" }).then(r => r.json()).then(j => { if (j.success) setParks(j.data); }); }, []);

  const selected = parks.find(p => p.id === form.parkingId);
  const fare = selected ? 99 + selected.pricePerHour * 2 + (form.assistanceType === "WHEELCHAIR" ? 50 : 0) : 0;

  async function confirm() {
    setLoading(true); setErr("");
    const r = await fetch("/api/v1/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ ...form, passengerAge: form.passengerAge ? Number(form.passengerAge) : undefined }) });
    const j = await r.json(); setLoading(false);
    if (!j.success) { setErr(j.error); return; }
    setResult(j.data);
  }

  async function pay() {
    const r = await fetch("/api/v1/payments", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ bookingId: result.booking.id }) });
    const j = await r.json();
    if (!j.success) { setErr(j.error); return; }
    // Simulate Razorpay test verification (server-side verified, never trust frontend)
    const v = await fetch("/api/v1/payments", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ action: "verify", razorpayOrderId: j.data.payment.razorpayOrderId, razorpayPaymentId: `pay_test_${Date.now()}`, razorpaySignature: "test_signature" }) });
    const vj = await v.json();
    if (vj.success) alert("Payment verified (TEST mode). Thank you!");
    else alert(vj.error);
  }

  if (result) return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Card>
        <h1 className="text-3xl font-extrabold">Booking confirmed 🎉</h1>
        <p className="mt-2">Trip code: <strong>{result.booking.tripCode}</strong> • Status: <StatusBadge status={result.booking.status} /></p>
        <div className="mt-4 grid md:grid-cols-2 gap-4">
          <div className="border rounded-xl p-4">
            <p className="font-bold flex items-center gap-2"><QrCode /> Your trip QR (show to captain)</p>
            <img src={result.qrDataUrl} alt="Trip QR code" className="mt-2 w-48 h-48 mx-auto" />
            <p className="text-center mt-2">OTP: <strong className="text-2xl tracking-widest">{result.otp}</strong></p>
            <p className="text-sm text-slate-600 text-center">Single-use, expires in 2 hours. QR alone is not ID — captain will also check OTP & recipient.</p>
          </div>
          <div>
            <p className="font-bold">Details</p>
            <ul className="mt-2 space-y-1 text-slate-700">
              <li>Passenger: {result.booking.passengerName}</li>
              <li>To: {result.booking.destination}</li>
              <li>Assistance: {result.booking.assistanceType}</li>
              <li>Fare: ₹{result.booking.fare} (TEST mode)</li>
            </ul>
            <div className="mt-4 flex flex-col gap-2">
              <Btn onClick={pay}><CreditCard /> Pay ₹{result.booking.fare} (Razorpay TEST)</Btn>
              <a href="/dashboard" className="min-h-[48px] px-6 py-3 rounded-xl border-2 border-teal-700 text-center font-bold text-teal-800">Track trip →</a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-extrabold">New booking</h1>
      <p className="text-slate-600 mt-1">Step {step} of 3 • Large buttons, simple language.</p>
      {err && <p role="alert" className="mt-4 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3">{err}</p>}
      <div className="mt-6 flex gap-2" aria-label="Progress">
        {[1, 2, 3].map(n => <div key={n} className={`flex-1 h-2 rounded-full ${step >= n ? "bg-teal-600" : "bg-slate-200"}`} />)}
      </div>

      {step === 1 && (
        <Card className="mt-6">
          <h2 className="font-bold text-xl flex items-center gap-2"><MapPin /> 1. Choose parking & destination</h2>
          <Field label="Approved parking location" htmlFor="parking">
            <select id="parking" required value={form.parkingId} onChange={e => setForm({ ...form, parkingId: e.target.value })} className={inputCls}>
              <option value="">Select parking…</option>
              {parks.map(p => <option key={p.id} value={p.id}>{p.name} — {p.address} (₹{p.pricePerHour}/hr)</option>)}
            </select>
          </Field>
          {selected && <div className="bg-teal-50 rounded-xl p-3 mb-4"><p className="font-semibold">Meeting point: {selected.meetingPointName}</p><p className="text-sm">Capacity {selected.capacity} • Amenities: {(selected.amenities || []).join(", ") || "—"}</p><iframe title="Parking map" className="w-full h-40 mt-2 rounded-lg border" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=72.87%2C19.07%2C72.89%2C19.09&layer=mapnik`} /></div>}
          <Field label="Destination (e.g. City Mall Main Gate)" htmlFor="dest"><input id="dest" required value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} className={inputCls} placeholder="Where are you going?" /></Field>
          <Field label="Assistance needed" htmlFor="assist">
            <select id="assist" value={form.assistanceType} onChange={e => setForm({ ...form, assistanceType: e.target.value })} className={inputCls}>
              <option value="WALKING_SUPPORT">Walking support</option><option value="WHEELCHAIR">Wheelchair</option><option value="WALKER">Walker</option><option value="ARM_SUPPORT">Arm support</option><option value="GUIDE">Guide</option>
            </select>
          </Field>
          <Btn onClick={() => { if (!form.parkingId || !form.destination) { setErr("Please choose parking and destination."); return; } setErr(""); setStep(2); }}>Continue →</Btn>
        </Card>
      )}

      {step === 2 && (
        <Card className="mt-6">
          <h2 className="font-bold text-xl">2. Passenger & safety details</h2>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <Field label="Passenger name" htmlFor="pn"><input id="pn" required value={form.passengerName} onChange={e => setForm({ ...form, passengerName: e.target.value })} className={inputCls} /></Field>
            <Field label="Passenger age" htmlFor="pa"><input id="pa" type="number" value={form.passengerAge} onChange={e => setForm({ ...form, passengerAge: e.target.value })} className={inputCls} /></Field>
            <Field label="Passenger phone" htmlFor="pp"><input id="pp" value={form.passengerPhone} onChange={e => setForm({ ...form, passengerPhone: e.target.value })} className={inputCls} /></Field>
            <Field label="Emergency contact name" htmlFor="en"><input id="en" value={form.emergencyName} onChange={e => setForm({ ...form, emergencyName: e.target.value })} className={inputCls} /></Field>
            <Field label="Emergency contact phone" htmlFor="ep"><input id="ep" value={form.emergencyPhone} onChange={e => setForm({ ...form, emergencyPhone: e.target.value })} className={inputCls} /></Field>
            <Field label="Authorized recipient (for handover)" htmlFor="ar"><input id="ar" value={form.authorizedRecipientName} onChange={e => setForm({ ...form, authorizedRecipientName: e.target.value })} className={inputCls} placeholder="Who will receive the passenger?" /></Field>
          </div>
          <div className="flex gap-3 mt-2"><Btn variant="secondary" onClick={() => setStep(1)}>← Back</Btn><Btn onClick={() => { if (!form.passengerName) { setErr("Passenger name required."); return; } setErr(""); setStep(3); }}>Review →</Btn></div>
        </Card>
      )}

      {step === 3 && (
        <Card className="mt-6">
          <h2 className="font-bold text-xl">3. Review & confirm</h2>
          <ul className="mt-3 space-y-2 text-slate-700">
            <li><strong>Parking:</strong> {selected?.name}</li>
            <li><strong>Destination:</strong> {form.destination}</li>
            <li><strong>Assistance:</strong> {form.assistanceType}</li>
            <li><strong>Passenger:</strong> {form.passengerName} {form.passengerAge ? `(${form.passengerAge})` : ""}</li>
            <li><strong>Emergency:</strong> {form.emergencyName || "—"} {form.emergencyPhone || ""}</li>
            <li><strong>Recipient:</strong> {form.authorizedRecipientName || "—"}</li>
            <li className="text-xl font-bold">Fare: ₹{fare} <span className="text-sm font-normal">(Razorpay TEST mode)</span></li>
          </ul>
          <p className="mt-3 text-sm bg-amber-50 border border-amber-200 rounded-xl p-3">By confirming, you agree: captains will ask for consent before escort. Handover needs QR + OTP + recipient match. Medical care is not included.</p>
          <div className="flex gap-3 mt-4"><Btn variant="secondary" onClick={() => setStep(2)}>← Back</Btn><Btn onClick={confirm} disabled={loading}>{loading ? "Booking…" : "Confirm booking ✓"}</Btn></div>
        </Card>
      )}
    </div>
  );
}
