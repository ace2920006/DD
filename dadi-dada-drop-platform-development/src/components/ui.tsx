"use client";
import React from "react";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white shadow-[0_8px_30px_rgba(15,118,110,0.08)] border border-teal-100 p-5 ${className}`}>{children}</div>;
}
export function Btn({ children, onClick, variant = "primary", disabled, type = "button", className = "" }: any) {
  const base = "min-h-[48px] px-6 py-3 rounded-xl font-semibold text-base transition inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles = variant === "primary" ? "bg-teal-700 text-white hover:bg-teal-800" : variant === "secondary" ? "bg-white text-teal-800 border-2 border-teal-700 hover:bg-teal-50" : variant === "danger" ? "bg-red-600 text-white hover:bg-red-700" : "bg-amber-500 text-white hover:bg-amber-600";
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles} ${className}`}>{children}</button>;
}
export function Badge({ children, tone = "green" }: any) {
  const map: any = { green: "bg-emerald-100 text-emerald-800 border-emerald-300", orange: "bg-amber-100 text-amber-800 border-amber-300", red: "bg-red-100 text-red-800 border-red-300", teal: "bg-teal-100 text-teal-800 border-teal-300", gray: "bg-slate-100 text-slate-700 border-slate-300" };
  return <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-sm font-semibold ${map[tone] || map.gray}`}>{children}</span>;
}
export function Field({ label, children, htmlFor }: any) {
  return <div className="mb-4"><label htmlFor={htmlFor} className="block text-base font-semibold text-slate-800 mb-1">{label}</label>{children}</div>;
}
export const inputCls = "w-full min-h-[48px] rounded-xl border-2 border-slate-300 px-4 py-3 text-base focus:border-teal-600 bg-white";
export function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (["COMPLETED", "VERIFIED", "APPROVED", "PAID", "DROPPED"].includes(s)) return <Badge tone="green">✓ {status}</Badge>;
  if (["CANCELLED", "FAILED", "REJECTED", "CRITICAL", "SUSPENDED"].includes(s)) return <Badge tone="red">● {status}</Badge>;
  if (["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "MEETING", "ARRIVED"].includes(s)) return <Badge tone="teal">● {status}</Badge>;
  return <Badge tone="orange">◐ {status}</Badge>;
}
