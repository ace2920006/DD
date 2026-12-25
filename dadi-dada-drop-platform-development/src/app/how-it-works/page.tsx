import { Card } from "@/components/ui";
const steps = [
  ["1. Choose parking", "Pick an approved legal parking location with a designated meeting point."],
  ["2. Choose destination & assistance", "Walking support, wheelchair, walker, arm support or guide. Add passenger & emergency contact."],
  ["3. We assign a verified captain", "Scoring model: competency (40) + rating (25) + proximity (20) + availability (15). Unverified/untrained captains are excluded first."],
  ["4. Captain accepts & meets", "You get trip code, OTP and QR. Captain meets at the meeting point."],
  ["5. Consent & escort", "Passenger consent is recorded. Escort begins. Destination arrival confirmed."],
  ["6. Verified handover", "QR + OTP + authorized recipient check. If verification fails, handover is blocked and supervisor is notified."],
  ["7. Return assistance", "Request return from the app. Return captain assigned. Same verification. Booking closed."],
];
export default function HowItWorks() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-extrabold">How It Works</h1>
      <p className="mt-3 text-slate-600">Simple language, step by step. Every button does something — no decorative controls.</p>
      <div className="mt-8 space-y-4">
        {steps.map(([t, d]) => <Card key={t}><h2 className="font-bold text-lg">{t}</h2><p className="text-slate-600 mt-1">{d}</p></Card>)}
      </div>
      <Card className="mt-6 bg-teal-50"><h2 className="font-bold">No smartphone? No problem.</h2><p className="text-slate-700 mt-1">Printed trip cards and manual OTP verification are supported. A QR code alone is never proof of identity — we always use a second method.</p></Card>
    </div>
  );
}
