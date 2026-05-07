import { useState } from "react";
import {
  Smartphone, Send, FileText, Plane, Gift, ShieldCheck,
  Search, Bell, ScanLine, QrCode, ChevronRight, LogOut, Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dashboard } from "@/components/Dashboard";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

type TileKey = "recharge" | "send" | "bills" | "trip" | "rewards" | "insurance";

const TILES: { key: TileKey; label: string; Icon: any; color: string }[] = [
  { key: "recharge",  label: "Recharge",            Icon: Smartphone,  color: "bg-violet-100 text-violet-700" },
  { key: "send",      label: "Send Money",          Icon: Send,        color: "bg-indigo-100 text-indigo-700" },
  { key: "bills",     label: "Bills",               Icon: FileText,    color: "bg-pink-100 text-pink-700" },
  { key: "trip",      label: "Smart Trip Budgeting", Icon: Plane,      color: "bg-emerald-100 text-emerald-700" },
  { key: "rewards",   label: "Rewards",             Icon: Gift,        color: "bg-amber-100 text-amber-700" },
  { key: "insurance", label: "Insurance",           Icon: ShieldCheck, color: "bg-sky-100 text-sky-700" },
];

export const PhonePeHome = () => {
  const { user, signOut } = useAuth();
  const [openTrip, setOpenTrip] = useState(false);

  if (openTrip) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-[#5f259f] text-white">
          <div className="container py-3 flex items-center justify-between">
            <button
              onClick={() => setOpenTrip(false)}
              className="text-sm flex items-center gap-1 opacity-90 hover:opacity-100"
            >
              ← Back to home
            </button>
            <span className="text-sm font-medium">Smart Trip Budgeting</span>
            <span className="w-16" />
          </div>
        </div>
        <Dashboard />
      </div>
    );
  }

  const handleTile = (key: TileKey) => {
    if (key === "trip") return setOpenTrip(true);
    toast({ title: "Coming soon", description: "This feature isn't available yet." });
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Purple header */}
      <header className="bg-gradient-to-b from-[#5f259f] to-[#7e3fc7] text-white pb-20">
        <div className="container pt-5 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur flex items-center justify-center font-bold">
              {user?.email?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div>
              <p className="text-xs opacity-80">Hello,</p>
              <p className="font-semibold text-sm truncate max-w-[180px]">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/15 hover:text-white">
              <Bell className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={signOut} className="text-white hover:bg-white/15 hover:text-white">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Search bar */}
        <div className="container">
          <div className="flex items-center gap-2 bg-white rounded-full px-4 py-2.5 shadow-md">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              placeholder="Pay by name, mobile or UPI ID"
              className="bg-transparent flex-1 text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            <ScanLine className="w-5 h-5 text-[#5f259f]" />
          </div>
        </div>
      </header>

      {/* Quick actions card overlapping header */}
      <div className="container -mt-16 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg p-5 grid grid-cols-4 gap-3">
          {[
            { Icon: QrCode, label: "Scan & Pay" },
            { Icon: Send, label: "To Mobile" },
            { Icon: Wallet, label: "To Self" },
            { Icon: FileText, label: "Check Balance" },
          ].map(({ Icon, label }) => (
            <button
              key={label}
              onClick={() => toast({ title: "Coming soon" })}
              className="flex flex-col items-center gap-2 group"
            >
              <div className="w-12 h-12 rounded-full bg-violet-50 group-hover:bg-violet-100 flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5 text-[#5f259f]" />
              </div>
              <span className="text-[11px] text-slate-700 text-center leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main features section */}
      <section className="container mt-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-800 mb-4">Money Transfers & More</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {TILES.map(({ key, label, Icon, color }) => (
              <button
                key={key}
                onClick={() => handleTile(key)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center group-hover:scale-105 transition-transform shadow-sm relative`}>
                  <Icon className="w-6 h-6" />
                  {key === "trip" && (
                    <span className="absolute -top-1 -right-1 text-[9px] bg-emerald-500 text-white rounded-full px-1.5 py-0.5 font-semibold">
                      LIVE
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-700 text-center leading-tight font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Smart Trip Budgeting card */}
      <section className="container mt-4">
        <button
          onClick={() => setOpenTrip(true)}
          className="w-full bg-gradient-to-r from-[#5f259f] to-[#9b59d4] text-white rounded-2xl p-5 shadow-md flex items-center justify-between text-left hover:shadow-lg transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Plane className="w-6 h-6" />
            </div>
            <div>
              <p className="font-semibold">Smart Trip Budgeting</p>
              <p className="text-xs opacity-85">Plan trips, split bills & track group budgets</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5" />
        </button>
      </section>

      {/* Promotions */}
      <section className="container mt-4 mb-10">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-semibold text-slate-800 mb-3">Recommended for you</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { t: "Earn cashback on bills", c: "bg-pink-50 text-pink-700" },
              { t: "Travel insurance from ₹49", c: "bg-sky-50 text-sky-700" },
              { t: "Refer & get ₹100", c: "bg-amber-50 text-amber-700" },
              { t: "Mutual Funds @0% fee", c: "bg-emerald-50 text-emerald-700" },
            ].map((p) => (
              <button
                key={p.t}
                onClick={() => toast({ title: "Coming soon" })}
                className={`${p.c} rounded-xl p-4 text-left text-sm font-medium hover:opacity-90`}
              >
                {p.t}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
