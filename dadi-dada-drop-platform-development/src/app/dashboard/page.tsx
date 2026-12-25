"use client";
import { useEffect, useState } from "react";
import { Card, Btn, StatusBadge, Badge, inputCls } from "@/components/ui";
import { ShieldCheck, Star, IndianRupee, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Dashboard() {
  const [me, setMe] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [captainData, setCaptainData] = useState<any>(null);
  const [admin, setAdmin] = useState<any>(null);
  const [adminUsers, setAdminUsers] = useState<any>(null);
  const [partner, setPartner] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [safety, setSafety] = useState<any[]>([]);
  const [notifs, setNotifs] = useState<any[]>([]);
  const [feedback, setFeedback] = useState({ rating: 5, comment: "" });
  const [verify, setVerify] = useState({ bookingId: "", token: "", recipient: "" });
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState("overview");

  async function load() {
    const m = await fetch("/api/v1/auth/me", { credentials: "include" }).then(r => r.json()).catch(() => null);
    if (!m?.success) { window.location.href = "/login"; return; }
    setMe(m.data);
    const b = await fetch("/api/v1/bookings", { credentials: "include" }).then(r => r.json());
    if (b.success) setBookings(b.data);
    const p = await fetch("/api/v1/payments", { credentials: "include" }).then(r => r.json());
    if (p.success) setPayments(p.data);
    const s = await fetch("/api/v1/safety", { credentials: "include" }).then(r => r.json());
    if (s.success) setSafety(s.data);
    const n = await fetch("/api/v1/notifications", { credentials: "include" }).then(r => r.json());
    if (n.success) setNotifs(n.data);
    if (m.data.user.role === "CAPTAIN") {
      const c = await fetch("/api/v1/captains/me", { credentials: "include" }).then(r => r.json());
      if (c.success) setCaptainData(c.data);
    }
    if (m.data.user.role === "ADMIN") {
      const a = await fetch("/api/v1/admin/stats", { credentials: "include" }).then(r => r.json());
      if (a.success) setAdmin(a.data);
      const u = await fetch("/api/v1/admin/users", { credentials: "include" }).then(r => r.json());
      if (u.success) setAdminUsers(u.data);
    }
    if (m.data.user.role === "PARTNER") {
      const pp = await fetch("/api/v1/partners/parking", { credentials: "include" }).then(r => r.json());
      if (pp.success) setPartner(pp.data);
    }
  }
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, []);

  async function action(bookingId: string, act: string, extra: any = {}) {
    const r = await fetch(`/api/v1/bookings/${bookingId}/action`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ action: act, ...extra }) });
    const j = await r.json();
    setMsg(j.success ? `${act} done ✓` : j.error);
    load();
  }

  if (!me) return <div className="p-10 text-center">Loading dashboard…</div>;
  const role = me.user.role;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold">Namaste, {me.user.name} 🙏</h1>
      <p className="text-slate-600">Role: <Badge tone="teal">{role}</Badge> • {me.user.email}</p>
      {msg && <p className="mt-3 bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">{msg}</p>}

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Dashboard tabs">
        {["overview", "trips", "payments", "safety", "notifications", "profile"].map(t => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`min-h-[44px] px-5 py-2 rounded-xl font-semibold capitalize ${tab === t ? "bg-teal-700 text-white" : "bg-white border"}`}>{t}</button>
        ))}
        {role === "ADMIN" && <button onClick={() => setTab("admin")} className={`min-h-[44px] px-5 py-2 rounded-xl font-semibold ${tab === "admin" ? "bg-teal-700 text-white" : "bg-white border"}`}>Admin</button>}
        {role === "CAPTAIN" && <button onClick={() => setTab("captain")} className={`min-h-[44px] px-5 py-2 rounded-xl font-semibold ${tab === "captain" ? "bg-teal-700 text-white" : "bg-white border"}`}>Captain</button>}
        {role === "PARTNER" && <button onClick={() => setTab("partner")} className={`min-h-[44px] px-5 py-2 rounded-xl font-semibold ${tab === "partner" ? "bg-teal-700 text-white" : "bg-white border"}`}>Partner</button>}
      </div>

      {tab === "overview" && (
        <div className="mt-6 grid md:grid-cols-3 gap-4">
          <Card><p className="text-sm text-slate-500">Total bookings</p><p className="text-3xl font-extrabold">{bookings.length}</p></Card>
          <Card><p className="text-sm text-slate-500">Active trips</p><p className="text-3xl font-extrabold">{bookings.filter(b => !["COMPLETED", "CANCELLED"].includes(b.status)).length}</p></Card>
          <Card><p className="text-sm text-slate-500">Notifications</p><p className="text-3xl font-extrabold">{notifs.filter(n => !n.isRead).length} unread</p></Card>
          {role === "CAPTAIN" && captainData && <>
            <Card><p className="text-sm">Verification</p><StatusBadge status={captainData.captain.verificationStatus} /><p className="text-sm mt-1">Training: {captainData.captain.trainingCompleted ? "Completed ✓" : "Pending"}</p></Card>
            <Card><p className="text-sm flex items-center gap-1"><IndianRupee size={16} /> Earnings</p><p className="text-2xl font-extrabold">₹{(captainData.captain.earningsPaise / 100).toFixed(0)}</p><p className="text-sm">{captainData.captain.completedTrips} trips • ★ {captainData.captain.rating}</p></Card>
            <Card><p className="text-sm">Availability</p><p className="font-bold">{captainData.captain.isAvailable ? "Available 🟢" : "Offline 🔴"}</p><Btn variant="secondary" onClick={async () => { await fetch("/api/v1/captains/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ isAvailable: !captainData.captain.isAvailable }) }); load(); }}>Toggle availability</Btn></Card>
          </>}
          {role === "ADMIN" && admin && <>
            <Card><p className="text-sm">Revenue (paid)</p><p className="text-3xl font-extrabold">₹{admin.revenue}</p></Card>
            <Card><p className="text-sm">Pending captains</p><p className="text-3xl font-extrabold">{admin.pendingCaptains}</p></Card>
            <Card><p className="text-sm">Open safety</p><p className="text-3xl font-extrabold">{admin.openSafety}</p></Card>
          </>}
        </div>
      )}

      {tab === "trips" && (
        <div className="mt-6 space-y-4">
          {bookings.length === 0 && <Card>No trips yet. <a href="/book" className="font-bold underline">Book your first trip →</a></Card>}
          {bookings.map(b => (
            <Card key={b.id}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{b.tripCode} • {b.passengerName} → {b.destination}</p>
                  <p className="text-sm text-slate-600">{b.parking?.name} • {b.assistanceType} • ₹{b.fare} {b.captainUser ? `• Captain: ${b.captainUser.name} ★${b.captainUser.rating}` : "• Awaiting captain"}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {role === "CAPTAIN" && b.status === "ASSIGNED" && <><Btn onClick={() => action(b.id, "ACCEPT")}>Accept ✓</Btn><Btn variant="danger" onClick={() => action(b.id, "REJECT")}>Reject</Btn></>}
                {role === "CAPTAIN" && b.status === "ACCEPTED" && <Btn onClick={() => action(b.id, "MEET")}>I have met passenger</Btn>}
                {(role === "CUSTOMER" || role === "CAPTAIN") && b.status === "MEETING" && <Btn onClick={() => action(b.id, "CONSENT", { consentGiven: true })}>Record consent & start escort</Btn>}
                {role === "CAPTAIN" && b.status === "IN_PROGRESS" && <Btn onClick={() => action(b.id, "ARRIVE")}>Confirm arrival</Btn>}
                {role === "CAPTAIN" && b.status === "ARRIVED" && <Btn onClick={() => action(b.id, "DROP")}>Confirm drop-off</Btn>}
                {role === "CUSTOMER" && b.status === "DROPPED" && <><Btn onClick={() => action(b.id, "RETURN_REQUEST")}>Request return assistance</Btn><Btn variant="secondary" onClick={() => action(b.id, "COMPLETE")}>Close booking</Btn></>}
                {role === "CAPTAIN" && b.status === "RETURN_ASSIGNED" && <Btn onClick={() => action(b.id, "RETURN_ACCEPT")}>Accept return trip</Btn>}
                {role === "CAPTAIN" && b.status === "RETURN_IN_PROGRESS" && <Btn onClick={() => action(b.id, "COMPLETE")}>Complete return</Btn>}
                {["REQUESTED", "ASSIGNED", "ACCEPTED"].includes(b.status) && <Btn variant="danger" onClick={() => action(b.id, "CANCEL")}>Cancel</Btn>}
              </div>
              <div className="mt-3 bg-slate-50 rounded-xl p-3">
                <p className="font-semibold text-sm">Verify handover (QR token or OTP + recipient)</p>
                <div className="grid md:grid-cols-3 gap-2 mt-2">
                  <input aria-label="Token or OTP" placeholder="Token / OTP" value={verify.bookingId === b.id ? verify.token : ""} onChange={e => setVerify({ ...verify, bookingId: b.id, token: e.target.value })} className={inputCls} />
                  <input aria-label="Recipient name" placeholder="Recipient name" value={verify.bookingId === b.id ? verify.recipient : ""} onChange={e => setVerify({ ...verify, bookingId: b.id, recipient: e.target.value })} className={inputCls} />
                  <Btn onClick={() => action(b.id, "VERIFY", { token: verify.token, recipientName: verify.recipient })}><ShieldCheck size={18} /> Verify</Btn>
                </div>
                <p className="text-xs text-slate-500 mt-1">If verification fails, handover is blocked, passenger stays supervised, supervisor notified.</p>
              </div>
              {role === "CUSTOMER" && b.status === "COMPLETED" && (
                <div className="mt-3 flex gap-2 items-center">
                  <label className="font-semibold">Rate:</label>
                  <select aria-label="Rating" value={feedback.rating} onChange={e => setFeedback({ ...feedback, rating: Number(e.target.value) })} className="border rounded-lg px-3 py-2"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select>
                  <input aria-label="Feedback comment" placeholder="Your feedback" value={feedback.comment} onChange={e => setFeedback({ ...feedback, comment: e.target.value })} className={`${inputCls} flex-1`} />
                  <Btn variant="secondary" onClick={async () => { const r = await fetch("/api/v1/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ bookingId: b.id, ...feedback }) }); const j = await r.json(); setMsg(j.success ? "Feedback submitted ✓" : j.error); }}>Submit</Btn>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="mt-6 space-y-3">
          {payments.map(p => <Card key={p.id} className="flex flex-wrap justify-between gap-2"><div><p className="font-bold">₹{p.amount} • {p.providerRef}</p><p className="text-sm text-slate-600">Order: {p.razorpayOrderId} • {p.method} • TEST mode</p></div><StatusBadge status={p.status} /></Card>)}
          {payments.length === 0 && <Card>No payments yet.</Card>}
        </div>
      )}

      {tab === "safety" && (
        <div className="mt-6">
          <Card>
            <h2 className="font-bold text-xl flex items-center gap-2"><AlertTriangle className="text-red-600" /> Report safety incident</h2>
            <form onSubmit={async e => { e.preventDefault(); const fd = new FormData(e.target as any); const r = await fetch("/api/v1/safety", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ type: fd.get("type"), description: fd.get("description"), severity: fd.get("severity") }) }); const j = await r.json(); setMsg(j.success ? "Report sent to supervisor ✓" : j.error); load(); }} className="mt-3 grid gap-3">
              <select name="type" aria-label="Report type" className={inputCls}><option>Emergency</option><option>Near miss</option><option>Complaint</option><option>Other</option></select>
              <select name="severity" aria-label="Severity" className={inputCls}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select>
              <textarea name="description" required aria-label="Description" placeholder="Describe what happened…" className={`${inputCls} min-h-[100px]`} />
              <Btn type="submit" variant="danger">Send emergency report</Btn>
            </form>
          </Card>
          <div className="mt-4 space-y-2">{safety.map(s => <Card key={s.id}><p className="font-bold">{s.type} • {s.severity} • {s.status}</p><p className="text-sm">{s.description}</p></Card>)}</div>
        </div>
      )}

      {tab === "notifications" && (
        <div className="mt-6 space-y-2">
          <Btn variant="secondary" onClick={async () => { await fetch("/api/v1/notifications", { method: "PATCH", credentials: "include" }); load(); }}>Mark all read</Btn>
          {notifs.map(n => <Card key={n.id} className={n.isRead ? "opacity-70" : ""}><p className="font-bold">{n.title}</p><p className="text-sm">{n.message}</p><p className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</p></Card>)}
        </div>
      )}

      {tab === "profile" && (
        <Card className="mt-6 max-w-lg">
          <h2 className="font-bold text-xl">Profile</h2>
          <p className="mt-2">Name: {me.user.name}<br />Email: {me.user.email}<br />Phone: {me.user.phone || "—"}<br />Language: {me.user.language}</p>
          <p className="mt-2 text-sm text-slate-600">Privacy: we only share trip info with your assigned captain & authorized recipient.</p>
        </Card>
      )}

      {tab === "captain" && captainData && (
        <div className="mt-6 grid gap-4">
          <Card>
            <h2 className="font-bold text-xl">Verification status: <StatusBadge status={captainData.captain.verificationStatus} /></h2>
            <p className="mt-1 text-sm">You can only receive trips when VERIFIED + training completed + available.</p>
            <h3 className="font-bold mt-4">Training records</h3>
            {captainData.trainings.map((t: any) => <p key={t.id} className="text-sm">✓ {t.title} — {t.provider} {t.verified ? "(verified)" : "(pending)"}</p>)}
            <form onSubmit={async e => { e.preventDefault(); const fd = new FormData(e.target as any); await fetch("/api/v1/captains/me", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ title: fd.get("title"), provider: fd.get("provider") }) }); load(); }} className="mt-3 flex gap-2 flex-wrap">
              <input name="title" aria-label="Training title" placeholder="Training title" className={inputCls} required /><input name="provider" aria-label="Provider" placeholder="Provider" className={inputCls} /><Btn type="submit" variant="secondary">Add training</Btn>
            </form>
          </Card>
          <Card><h3 className="font-bold">Earnings: ₹{(captainData.captain.earningsPaise / 100).toFixed(0)} • {captainData.captain.completedTrips} trips</h3></Card>
        </div>
      )}

      {tab === "admin" && admin && adminUsers && (
        <div className="mt-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Card><h3 className="font-bold">Bookings by status</h3><div className="h-56"><ResponsiveContainer><BarChart data={admin.byStatus}><XAxis dataKey="status" tick={{ fontSize: 10 }} /><YAxis /><Tooltip /><Bar dataKey="c" fill="#0f766e" /></BarChart></ResponsiveContainer></div></Card>
            <Card><h3 className="font-bold">Bookings by day</h3><div className="h-56"><ResponsiveContainer><BarChart data={admin.byDay}><XAxis dataKey="day" tick={{ fontSize: 10 }} /><YAxis /><Tooltip /><Bar dataKey="c" fill="#f59e0b" /></BarChart></ResponsiveContainer></div></Card>
          </div>
          <Card>
            <h3 className="font-bold text-lg">Users & captains</h3>
            <div className="overflow-x-auto mt-2"><table className="w-full text-sm"><thead><tr className="text-left border-b"><th className="py-2">Name</th><th>Role</th><th>Active</th><th>Actions</th></tr></thead><tbody>
              {adminUsers.users.map((u: any) => <tr key={u.id} className="border-b"><td className="py-2">{u.name}<br /><span className="text-slate-500">{u.email}</span></td><td>{u.role}</td><td>{u.isActive ? "Yes" : "No"}</td><td className="flex gap-1 flex-wrap">
                <button className="px-2 py-1 rounded bg-slate-100 text-xs" onClick={async () => { await fetch("/api/v1/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ userId: u.id, isActive: !u.isActive }) }); load(); }}>{u.isActive ? "Suspend" : "Activate"}</button>
                {u.role === "CAPTAIN" && <><button className="px-2 py-1 rounded bg-emerald-100 text-xs" onClick={async () => { await fetch("/api/v1/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ userId: u.id, verificationStatus: "VERIFIED", trainingCompleted: true }) }); load(); }}>Verify+Train</button><button className="px-2 py-1 rounded bg-red-100 text-xs" onClick={async () => { await fetch("/api/v1/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ userId: u.id, verificationStatus: "SUSPENDED" }) }); load(); }}>Suspend</button></>}
              </td></tr>)}
            </tbody></table></div>
          </Card>
          <Card>
            <h3 className="font-bold text-lg">Parking approvals</h3>
            {adminUsers.parking.map((p: any) => <div key={p.id} className="flex flex-wrap justify-between gap-2 border-b py-2"><span>{p.name} — {p.status}</span><span className="flex gap-1"><button className="px-3 py-1 rounded bg-emerald-100 text-xs" onClick={async () => { await fetch("/api/v1/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ userId: me.user.id, parkingId: p.id, parkingStatus: "APPROVED" }) }); load(); }}>Approve</button><button className="px-3 py-1 rounded bg-red-100 text-xs" onClick={async () => { await fetch("/api/v1/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ userId: me.user.id, parkingId: p.id, parkingStatus: "REJECTED" }) }); load(); }}>Reject</button></span></div>)}
          </Card>
        </div>
      )}

      {tab === "partner" && (
        <div className="mt-6 space-y-4">
          <Card>
            <h2 className="font-bold text-xl">Register parking location</h2>
            <form onSubmit={async e => { e.preventDefault(); const fd = new FormData(e.target as any); const r = await fetch("/api/v1/parking", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ name: fd.get("name"), address: fd.get("address"), capacity: Number(fd.get("capacity") || 50), pricePerHour: Number(fd.get("pricePerHour") || 40), meetingPointName: fd.get("meetingPointName") }) }); const j = await r.json(); setMsg(j.success ? "Submitted for approval ✓" : j.error); load(); }} className="mt-3 grid md:grid-cols-2 gap-3">
              <input name="name" aria-label="Parking name" placeholder="Parking name" required className={inputCls} /><input name="address" aria-label="Address" placeholder="Address" required className={inputCls} /><input name="capacity" aria-label="Capacity" type="number" placeholder="Capacity" className={inputCls} /><input name="pricePerHour" aria-label="Price per hour" type="number" placeholder="₹/hour" className={inputCls} /><input name="meetingPointName" aria-label="Meeting point" placeholder="Meeting point" className={inputCls} /><Btn type="submit">Submit</Btn>
            </form>
          </Card>
          {partner.map(p => <Card key={p.id}><p className="font-bold">{p.name} — <StatusBadge status={p.status} /></p><p className="text-sm">{p.address} • Capacity {p.capacity}</p><p className="text-sm">Meeting points: {(p.meetingPoints || []).map((m: any) => m.name).join(", ")}</p></Card>)}
        </div>
      )}
    </div>
  );
}
