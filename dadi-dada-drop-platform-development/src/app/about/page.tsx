import { Card } from "@/components/ui";
export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-extrabold">About Dadi-Dada Drop</h1>
      <p className="mt-4 text-lg text-slate-700">Elderly passengers and people with limited mobility often struggle to walk from remote legal parking to crowded destinations. Drivers avoid distant parking and park on main roads, causing congestion. We solve this with human assistance — not by replacing humans with technology.</p>
      <div className="mt-8 grid md:grid-cols-2 gap-5">
        <Card><h2 className="font-bold text-xl">Our mission</h2><p className="mt-2 text-slate-600">Connect legal parking with commercial destinations through trained, verified captains who provide walking support or mobility equipment assistance.</p></Card>
        <Card><h2 className="font-bold text-xl">Our limits (clearly stated)</h2><p className="mt-2 text-slate-600">Non-medical mobility assistance only. We do not provide medical care or medical transport. We never lift without training & equipment. We never leave a passenger unattended.</p></Card>
      </div>
      <Card className="mt-5"><h2 className="font-bold text-xl">Values</h2><ul className="mt-2 list-disc pl-6 space-y-1 text-slate-700"><li>Dignity & choice — consent is mandatory</li><li>Safety — verified handover, audit logs, supervisor escalation</li><li>Accessibility — large buttons, screen-reader support, EN/हिन्दी/मराठी</li><li>Privacy — data minimization, restricted access</li></ul></Card>
    </div>
  );
}
