import { Sparkles, Receipt, Repeat, Database, Split, AlertTriangle, BarChart3, ArrowRightLeft, X } from "lucide-react";
import { useState } from "react";

const STEPS = [
  { Icon: Receipt,        title: "Add expenses manually",      desc: "Tap Expenses → New expense to log a cost. Pick category, payer and date." },
  { Icon: Repeat,         title: "Automatic expense entry",    desc: "Set Recurring (daily / weekly / monthly) and the system auto-creates them every hour." },
  { Icon: Database,       title: "Stored safely in your database", desc: "Every trip, member, expense and split is saved in your Lovable Cloud database with row-level security." },
  { Icon: Split,          title: "Split expenses automatically", desc: "Choose Equal (all), Equal (selected) or Custom amounts — splits are calculated and saved instantly." },
  { Icon: Sparkles,       title: "Live group dashboard",       desc: "Budget bar, remaining amount, per-member balance and category totals update the moment anyone adds an expense." },
  { Icon: AlertTriangle,  title: "Budget limit checks & alerts", desc: "When spending crosses your alert threshold, an in-app warning shows and email alerts go to all members." },
  { Icon: BarChart3,      title: "Reports",                    desc: "The Reports tab breaks down spending by category with progress bars." },
  { Icon: ArrowRightLeft, title: "Settlements",                desc: "The Settle tab uses a smart algorithm to suggest the fewest payments needed to settle up." },
];

export const FeatureWalkthrough = ({ onDismiss }: { onDismiss: () => void }) => {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-2xl p-5 relative">
      <button
        onClick={() => { setOpen(false); onDismiss(); }}
        className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-lg">Your trip is ready — here's what it can do</h3>
      </div>
      <p className="text-sm text-muted-foreground mb-4">All these features are already wired up for this group.</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {STEPS.map(({ Icon, title, desc }) => (
          <div key={title} className="bg-card/70 backdrop-blur rounded-xl p-3 border border-border/50 flex gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Icon className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
