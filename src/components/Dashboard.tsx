import { useEffect, useState, useCallback } from "react";
import {
  Wallet, Plane, TrendingDown, PiggyBank, Plus, LogOut, Users, Receipt,
  AlertTriangle, ArrowRightLeft, Repeat, Trash2, BarChart3, Loader2, Copy,
  KeyRound, Pencil, CheckCircle2, PauseCircle, PlayCircle, Download,
  Calendar, DollarSign, TrendingUp, Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";
import { FeatureWalkthrough } from "@/components/FeatureWalkthrough";
import { useTrips, type Trip, type TripStatus } from "@/hooks/useTrips";

type Group = Trip;
type Member = { id: string; group_id: string; user_id: string | null; display_name: string; email: string | null };
type Expense = { id: string; group_id: string; payer_member_id: string; amount: number; category: string; description: string | null; expense_date: string; split_type: string; is_auto: boolean };
type Split = { id: string; expense_id: string; member_id: string; amount: number };
type Recurring = { id: string; group_id: string; payer_member_id: string; amount: number; category: string; description: string | null; frequency: string; next_run_date: string; active: boolean };
type Settlement = { id: string; group_id: string; from_member_id: string; to_member_id: string; amount: number; note: string | null; settled_at: string };

const CATEGORIES = ["food", "stays", "transport", "activities", "shopping", "other"];
const CURRENCIES = ["USD", "EUR", "GBP", "JPY", "INR", "AUD", "CAD", "SGD", "AED", "THB"];
const COVER_EMOJIS = ["✈️", "🏖️", "🏔️", "🌍", "🗺️", "🎒", "🚂", "🛳️", "🏕️", "🌴", "🗼", "🎡"];
const PIE_COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#8b5cf6"];

const exportCSV = (expenses: Expense[], members: Member[], group: Group) => {
  const mn = (id: string) => members.find(m => m.id === id)?.display_name ?? "?";
  const rows = [["Date","Description","Category","Paid By","Amount","Currency","Auto"], ...expenses.map(e => [e.expense_date, e.description ?? "", e.category, mn(e.payer_member_id), Number(e.amount).toFixed(2), group.currency, e.is_auto ? "Yes" : "No"])];
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${group.name}-expenses.csv`; a.click();
};

// ─── Dashboard ────────────────────────────────────────────────────────────────
export const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { loading, fetchTrips, deleteTrip } = useTrips();
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    const data = await fetchTrips();
    setGroups(data);
    if (data.length && !activeGroupId) setActiveGroupId(data[0].id);
  }, [fetchTrips, activeGroupId]);

  useEffect(() => { loadGroups(); }, []); // eslint-disable-line

  const activeGroup = groups.find(g => g.id === activeGroupId) ?? null;

  const handleDelete = async (id: string) => {
    await deleteTrip(id);
    const rest = groups.filter(g => g.id !== id);
    setGroups(rest); setActiveGroupId(rest[0]?.id ?? null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-bg text-primary-foreground">
        <div className="container py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center"><Wallet className="w-5 h-5" /></div>
            <div><p className="text-xs opacity-70">Welcome back</p><p className="font-semibold text-sm">{user?.email}</p></div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground">
            <LogOut className="w-4 h-4 mr-1.5" /> Logout
          </Button>
        </div>
        <div className="container pb-6">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <h1 className="text-xl font-bold flex items-center gap-2"><Plane className="w-5 h-5" /> Your Trips</h1>
            <div className="flex gap-2">
              <JoinByCodeDialog onJoined={(gid) => { loadGroups(); setActiveGroupId(gid); }} />
              <NewGroupDialog onCreated={(id) => { loadGroups(); setActiveGroupId(id); }} />
            </div>
          </div>
          {loading ? <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 animate-spin" /></div>
            : groups.length === 0 ? <p className="text-white/70 text-sm">No trips yet — create your first one!</p>
            : (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {groups.map(g => (
                  <button key={g.id} onClick={() => setActiveGroupId(g.id)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${activeGroupId === g.id ? "bg-white text-primary shadow-glow" : "bg-white/15 hover:bg-white/25"}`}>
                    <span>{g.cover_emoji ?? "✈️"}</span>{g.name}
                    {g.status && g.status !== "planning" && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${g.status === "active" ? "bg-emerald-500/80 text-white" : "bg-white/30 text-white/80"}`}>{g.status}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
        </div>
      </header>
      <main className="container py-6">
        {activeGroup ? <GroupView group={activeGroup} onChanged={loadGroups} onDelete={() => handleDelete(activeGroup.id)} /> : null}
      </main>
    </div>
  );
};

// ─── New Group Dialog ─────────────────────────────────────────────────────────
const NewGroupDialog = ({ onCreated }: { onCreated: (id: string) => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(""); const [destination, setDestination] = useState(""); const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("1000"); const [currency, setCurrency] = useState("USD"); const [threshold, setThreshold] = useState("80");
  const [startDate, setStartDate] = useState(""); const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<TripStatus>("planning"); const [coverEmoji, setCoverEmoji] = useState("✈️");
  const { createTrip } = useTrips();
  const reset = () => { setName(""); setDestination(""); setDescription(""); setBudget("1000"); setStartDate(""); setEndDate(""); setStatus("planning"); setCoverEmoji("✈️"); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trip = await createTrip({ name, destination: destination || undefined, description: description || undefined, currency, total_budget: Number(budget), alert_threshold_pct: Number(threshold), cover_emoji: coverEmoji, start_date: startDate || null, end_date: endDate || null, status });
    if (!trip) return; setOpen(false); reset(); onCreated(trip.id);
  };
  return (
    <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) reset(); }}>
      <DialogTrigger asChild><Button variant="hero" size="sm"><Plus className="w-4 h-4 mr-1" /> New trip</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Create a new trip</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-1">
          <div><Label className="mb-1 block">Cover</Label>
            <div className="flex flex-wrap gap-2">{COVER_EMOJIS.map(e => (<button key={e} type="button" onClick={() => setCoverEmoji(e)} className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${coverEmoji === e ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"}`}>{e}</button>))}</div>
          </div>
          <div><Label>Trip name *</Label><Input required value={name} onChange={e => setName(e.target.value)} placeholder="Tokyo Adventure" /></div>
          <div><Label>Destination</Label><Input value={destination} onChange={e => setDestination(e.target.value)} placeholder="Japan" /></div>
          <div><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="A quick note…" rows={2} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Start date</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
            <div><Label>End date</Label><Input type="date" value={endDate} min={startDate || undefined} onChange={e => setEndDate(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Total budget *</Label><Input type="number" min="0" step="0.01" required value={budget} onChange={e => setBudget(e.target.value)} /></div>
            <div><Label>Currency</Label><Select value={currency} onValueChange={setCurrency}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Status</Label><Select value={status} onValueChange={v => setStatus(v as TripStatus)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="planning">🗓️ Planning</SelectItem><SelectItem value="active">🟢 Active</SelectItem><SelectItem value="completed">✅ Completed</SelectItem></SelectContent></Select></div>
            <div><Label>Alert at (%)</Label><Input type="number" min="1" max="100" value={threshold} onChange={e => setThreshold(e.target.value)} /></div>
          </div>
          <Button type="submit" variant="hero" className="w-full">Create trip</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ─── Edit Trip Dialog ─────────────────────────────────────────────────────────
const EditTripDialog = ({ group, onUpdated }: { group: Group; onUpdated: () => void }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(group.name); const [destination, setDestination] = useState(group.destination ?? "");
  const [budget, setBudget] = useState(String(group.total_budget)); const [currency, setCurrency] = useState(group.currency);
  const [threshold, setThreshold] = useState(String(group.alert_threshold_pct));
  const [startDate, setStartDate] = useState(group.start_date ?? ""); const [endDate, setEndDate] = useState(group.end_date ?? "");
  const [status, setStatus] = useState<TripStatus>(group.status ?? "planning"); const [coverEmoji, setCoverEmoji] = useState(group.cover_emoji ?? "✈️");
  const { updateTrip } = useTrips();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await updateTrip(group.id, { name, destination: destination || null, currency, total_budget: Number(budget), alert_threshold_pct: Number(threshold), cover_emoji: coverEmoji, start_date: startDate || null, end_date: endDate || null, status });
    if (!updated) return;
    if (Number(budget) > group.total_budget) await supabase.from("budget_alerts_sent").delete().eq("group_id", group.id);
    setOpen(false); onUpdated();
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline" size="sm"><Pencil className="w-3.5 h-3.5 mr-1" /> Edit</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Edit trip</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-1">
          <div><Label className="mb-1 block">Cover</Label>
            <div className="flex flex-wrap gap-2">{COVER_EMOJIS.map(e => (<button key={e} type="button" onClick={() => setCoverEmoji(e)} className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${coverEmoji === e ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"}`}>{e}</button>))}</div>
          </div>
          <div><Label>Trip name *</Label><Input required value={name} onChange={e => setName(e.target.value)} /></div>
          <div><Label>Destination</Label><Input value={destination} onChange={e => setDestination(e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Start date</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
            <div><Label>End date</Label><Input type="date" value={endDate} min={startDate || undefined} onChange={e => setEndDate(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Total budget *</Label><Input type="number" min="0" step="0.01" required value={budget} onChange={e => setBudget(e.target.value)} /></div>
            <div><Label>Currency</Label><Select value={currency} onValueChange={setCurrency}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CURRENCIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Status</Label><Select value={status} onValueChange={v => setStatus(v as TripStatus)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="planning">🗓️ Planning</SelectItem><SelectItem value="active">🟢 Active</SelectItem><SelectItem value="completed">✅ Completed</SelectItem></SelectContent></Select></div>
            <div><Label>Alert at (%)</Label><Input type="number" min="1" max="100" value={threshold} onChange={e => setThreshold(e.target.value)} /></div>
          </div>
          <Button type="submit" variant="hero" className="w-full">Save changes</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ─── Group View ───────────────────────────────────────────────────────────────
const GroupView = ({ group, onChanged, onDelete }: { group: Group; onChanged: () => void; onDelete: () => void }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [splits, setSplits] = useState<Split[]>([]);
  const [recurring, setRecurring] = useState<Recurring[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [m, e, s, r, st] = await Promise.all([
      supabase.from("group_members").select("*").eq("group_id", group.id),
      supabase.from("expenses").select("*").eq("group_id", group.id).order("expense_date", { ascending: false }),
      supabase.from("expense_splits").select("*, expenses!inner(group_id)").eq("expenses.group_id", group.id),
      supabase.from("recurring_expenses").select("*").eq("group_id", group.id).order("created_at", { ascending: false }),
      supabase.from("settlements").select("*").eq("group_id", group.id).order("settled_at", { ascending: false }),
    ]);
    setMembers((m.data as Member[]) ?? []);
    setExpenses((e.data as Expense[]) ?? []);
    setSplits((s.data as Split[]) ?? []);
    setRecurring((r.data as Recurring[]) ?? []);
    setSettlements((st.data as Settlement[]) ?? []);
    setLoading(false);
  }, [group.id]);

  useEffect(() => { load(); }, [load]);

  const totalSpent = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const remaining = Number(group.total_budget) - totalSpent;
  const pct = group.total_budget > 0 ? Math.min(100, (totalSpent / Number(group.total_budget)) * 100) : 0;
  const overThreshold = pct >= (group.alert_threshold_pct ?? 80);

  useEffect(() => {
    if (overThreshold && expenses.length > 0)
      supabase.functions.invoke("check-budget-alert", { body: { group_id: group.id } }).catch(() => {});
  }, [overThreshold, expenses.length, group.id]);

  const balances: Record<string, number> = {};
  members.forEach(m => (balances[m.id] = 0));
  expenses.forEach(e => { balances[e.payer_member_id] = (balances[e.payer_member_id] ?? 0) + Number(e.amount); });
  splits.forEach(s => { balances[s.member_id] = (balances[s.member_id] ?? 0) - Number(s.amount); });
  settlements.forEach(s => { balances[s.from_member_id] = (balances[s.from_member_id] ?? 0) + Number(s.amount); balances[s.to_member_id] = (balances[s.to_member_id] ?? 0) - Number(s.amount); });

  const suggestions: { from: string; to: string; amount: number }[] = [];
  const debtors = members.map(m => ({ id: m.id, bal: balances[m.id] ?? 0 })).filter(b => b.bal < -0.01).sort((a, b) => a.bal - b.bal);
  const creditors = members.map(m => ({ id: m.id, bal: balances[m.id] ?? 0 })).filter(b => b.bal > 0.01).sort((a, b) => b.bal - a.bal);
  let di = 0, ci = 0;
  while (di < debtors.length && ci < creditors.length) {
    const amt = Math.min(-debtors[di].bal, creditors[ci].bal);
    suggestions.push({ from: debtors[di].id, to: creditors[ci].id, amount: amt });
    debtors[di].bal += amt; creditors[ci].bal -= amt;
    if (Math.abs(debtors[di].bal) < 0.01) di++;
    if (Math.abs(creditors[ci].bal) < 0.01) ci++;
  }

  const memberName = (id: string) => members.find(m => m.id === id)?.display_name ?? "?";
  const byCategory: Record<string, number> = {};
  expenses.forEach(e => { byCategory[e.category] = (byCategory[e.category] ?? 0) + Number(e.amount); });

  const trendData = (() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => { const d = e.expense_date.slice(0, 10); map[d] = (map[d] ?? 0) + Number(e.amount); });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).slice(-30).map(([date, amount]) => ({
      date: new Date(date + "T00:00:00").toLocaleDateString("en", { month: "short", day: "numeric" }),
      amount: Number(amount.toFixed(2)),
    }));
  })();

  const pieData = Object.entries(byCategory).map(([name, value]) => ({ name, value: Number(value.toFixed(2)) }));
  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  const showWalkthrough = typeof window !== "undefined" && sessionStorage.getItem(`trip-walkthrough-${group.id}`) === "show";

  return (
    <div className="space-y-5">
      {showWalkthrough && <FeatureWalkthrough onDismiss={() => sessionStorage.removeItem(`trip-walkthrough-${group.id}`)} />}

      {/* Budget card */}
      <div className="bg-card rounded-2xl p-5 shadow-soft border border-border/50">
        <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{group.destination ?? "—"}</p>
            <p className="text-2xl font-bold">{group.cover_emoji ?? "✈️"} {group.name}</p>
            {(group.start_date || group.end_date) && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {group.start_date ? new Date(group.start_date + "T00:00:00").toLocaleDateString() : "—"} → {group.end_date ? new Date(group.end_date + "T00:00:00").toLocaleDateString() : "ongoing"}
              </p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className={group.status === "active" ? "border-emerald-400 text-emerald-600 bg-emerald-50" : group.status === "completed" ? "border-slate-400 text-slate-600 bg-slate-50" : "border-blue-400 text-blue-600 bg-blue-50"}>
                {group.status === "active" ? "🟢 Active" : group.status === "completed" ? "✅ Completed" : "🗓️ Planning"}
              </Badge>
              <button type="button" onClick={() => { navigator.clipboard.writeText(group.join_code); toast({ title: "Code copied!", description: "Share with friends to join." }); }}
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition font-mono font-bold tracking-widest">
                <KeyRound className="w-3 h-3" /> {group.join_code} <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className={`text-2xl font-bold ${remaining < 0 ? "text-destructive" : ""}`}>{group.currency} {remaining.toFixed(2)}</p>
            </div>
            <div className="flex gap-2">
              <EditTripDialog group={group} onUpdated={onChanged} />
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10"><Trash2 className="w-3.5 h-3.5 mr-1" /> Delete</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader><AlertDialogTitle>Delete "{group.name}"?</AlertDialogTitle><AlertDialogDescription>This permanently deletes the trip, all expenses, members, and settlements.</AlertDialogDescription></AlertDialogHeader>
                  <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction></AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
        <Progress value={pct} className="h-3" />
        <div className="flex justify-between text-xs mt-1.5 text-muted-foreground">
          <span>{group.currency} {totalSpent.toFixed(2)} of {group.currency} {Number(group.total_budget).toFixed(2)}</span>
          <span className={overThreshold ? "text-destructive font-semibold" : ""}>{pct.toFixed(0)}%</span>
        </div>
        {overThreshold && (
          <div className="mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>⚠️ You've hit {pct.toFixed(0)}% of your budget! Email alerts sent to all members.</span>
          </div>
        )}
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[{ icon: Receipt, label: "Expenses", value: expenses.length }, { icon: Users, label: "Members", value: members.length }, { icon: DollarSign, label: "Avg/member", value: `${group.currency} ${(totalSpent / Math.max(members.length, 1)).toFixed(0)}` }].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-muted/50 rounded-xl p-3 text-center"><Icon className="w-4 h-4 mx-auto mb-1 text-primary" /><p className="text-xs text-muted-foreground">{label}</p><p className="font-bold text-sm">{value}</p></div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses">
        <TabsList className="grid w-full grid-cols-5 text-xs">
          <TabsTrigger value="expenses"><Receipt className="w-3.5 h-3.5 mr-1 hidden sm:inline" />Expenses</TabsTrigger>
          <TabsTrigger value="members"><Users className="w-3.5 h-3.5 mr-1 hidden sm:inline" />Members</TabsTrigger>
          <TabsTrigger value="recurring"><Repeat className="w-3.5 h-3.5 mr-1 hidden sm:inline" />Recurring</TabsTrigger>
          <TabsTrigger value="settle"><ArrowRightLeft className="w-3.5 h-3.5 mr-1 hidden sm:inline" />Settle</TabsTrigger>
          <TabsTrigger value="reports"><BarChart3 className="w-3.5 h-3.5 mr-1 hidden sm:inline" />Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-3 mt-4">
          <div className="flex justify-end"><NewExpenseDialog group={group} members={members} onCreated={load} /></div>
          {expenses.length === 0 ? <div className="text-center py-12 text-muted-foreground"><Receipt className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>No expenses yet.</p></div>
            : expenses.map(e => {
              const eSplits = splits.filter(s => s.expense_id === e.id);
              return (
                <div key={e.id} className="bg-card rounded-xl p-4 border border-border/50 hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold truncate">{e.description || e.category}</p>
                        {e.is_auto && <Badge variant="secondary" className="text-[10px] py-0">🔁 auto</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">{e.category} · paid by {memberName(e.payer_member_id)} · {new Date(e.expense_date + "T00:00:00").toLocaleDateString()}</p>
                      {eSplits.length > 0 && <p className="text-xs text-muted-foreground mt-1">Split: {eSplits.map(s => `${memberName(s.member_id)} ${group.currency}${Number(s.amount).toFixed(2)}`).join(", ")}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <p className="font-bold">{group.currency} {Number(e.amount).toFixed(2)}</p>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={async () => { await supabase.from("expenses").delete().eq("id", e.id); load(); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                </div>
              );
            })}
        </TabsContent>

        <TabsContent value="members" className="space-y-3 mt-4">
          <AddMemberForm groupId={group.id} onAdded={load} />
          {members.map(m => (
            <div key={m.id} className="bg-card rounded-xl p-4 border border-border/50 flex justify-between items-center">
              <div><p className="font-semibold">{m.display_name}</p>{m.email && <p className="text-xs text-muted-foreground">{m.email}</p>}<p className="text-xs text-muted-foreground mt-0.5">Paid: {group.currency} {expenses.filter(e => e.payer_member_id === m.id).reduce((s, e) => s + Number(e.amount), 0).toFixed(2)}</p></div>
              <div className="text-right">
                <p className={`font-bold text-lg ${(balances[m.id] ?? 0) < 0 ? "text-destructive" : "text-emerald-600"}`}>{(balances[m.id] ?? 0) >= 0 ? "+" : ""}{group.currency} {(balances[m.id] ?? 0).toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">{(balances[m.id] ?? 0) >= 0 ? "gets back" : "owes"}</p>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="recurring" className="space-y-3 mt-4">
          <div className="flex justify-end"><NewRecurringDialog group={group} members={members} onCreated={load} /></div>
          {recurring.length === 0 ? <div className="text-center py-12 text-muted-foreground"><Repeat className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>No recurring expenses. Schedule one to auto-add expenses!</p></div>
            : recurring.map(r => (
              <div key={r.id} className="bg-card rounded-xl p-4 border border-border/50">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2"><p className="font-semibold">{r.description || r.category}</p><Badge variant={r.active ? "default" : "secondary"} className="text-[10px] py-0">{r.active ? "active" : "paused"}</Badge></div>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">{r.frequency} · paid by {memberName(r.payer_member_id)} · next: {new Date(r.next_run_date + "T00:00:00").toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <p className="font-bold">{group.currency} {Number(r.amount).toFixed(2)}</p>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0" title={r.active ? "Pause" : "Resume"} onClick={async () => { await supabase.from("recurring_expenses").update({ active: !r.active }).eq("id", r.id); load(); }}>
                      {r.active ? <PauseCircle className="w-4 h-4 text-amber-500" /> : <PlayCircle className="w-4 h-4 text-emerald-500" />}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive" onClick={async () => { await supabase.from("recurring_expenses").delete().eq("id", r.id); load(); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </div>
            ))}
        </TabsContent>

        <TabsContent value="settle" className="space-y-3 mt-4">
          <div className="bg-card rounded-xl p-4 border border-border/50">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Suggested settlements</h3>
            {suggestions.length === 0 ? <p className="text-muted-foreground text-sm">🎉 Everyone is settled up!</p>
              : suggestions.map((s, i) => <SettlementSuggestion key={i} groupId={group.id} from={s.from} to={s.to} amount={s.amount} currency={group.currency} memberName={memberName} onSettled={load} />)}
          </div>
          {settlements.length > 0 && (
            <div className="bg-card rounded-xl p-4 border border-border/50">
              <h3 className="font-semibold mb-3 text-sm text-muted-foreground">Past settlements</h3>
              {settlements.map(s => (
                <div key={s.id} className="flex justify-between items-center text-sm py-1.5 border-b border-border/30 last:border-0">
                  <span>{memberName(s.from_member_id)} <span className="text-muted-foreground">→</span> {memberName(s.to_member_id)}</span>
                  <div className="text-right"><span className="font-semibold">{group.currency} {Number(s.amount).toFixed(2)}</span><span className="text-muted-foreground text-xs ml-2">{new Date(s.settled_at).toLocaleDateString()}</span></div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4 mt-4">
          <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => exportCSV(expenses, members, group)}><Download className="w-4 h-4 mr-1.5" /> Export CSV</Button></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[{ icon: Receipt, label: "Total expenses", value: expenses.length }, { icon: Users, label: "Members", value: members.length }, { icon: TrendingDown, label: "Total spent", value: `${group.currency} ${totalSpent.toFixed(2)}` }, { icon: TrendingUp, label: "Avg/member", value: `${group.currency} ${(totalSpent / Math.max(members.length, 1)).toFixed(2)}` }].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-card rounded-xl p-4 border border-border/50 text-center"><Icon className="w-5 h-5 mx-auto mb-1 text-primary" /><p className="text-xs text-muted-foreground">{label}</p><p className="font-bold">{value}</p></div>
            ))}
          </div>
          {trendData.length > 1 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Daily spending trend</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trendData}>
                  <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => [`${group.currency} ${v}`, "Spent"]} />
                  <Area type="monotone" dataKey="amount" stroke="#6366f1" fill="url(#sg)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          {pieData.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-card rounded-2xl p-5 border border-border/50">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><PiggyBank className="w-4 h-4 text-primary" /> By category</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">{pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Tooltip formatter={(v: number) => [`${group.currency} ${v}`, ""]} /><Legend /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-card rounded-2xl p-5 border border-border/50">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" /> Breakdown</h3>
                <div className="space-y-3">{Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
                  const cPct = totalSpent > 0 ? (amt / totalSpent) * 100 : 0;
                  return (<div key={cat}><div className="flex justify-between text-sm mb-1"><span className="capitalize">{cat}</span><span className="font-semibold">{group.currency} {amt.toFixed(2)} <span className="text-muted-foreground font-normal">({cPct.toFixed(0)}%)</span></span></div><Progress value={cPct} className="h-2" /></div>);
                })}</div>
              </div>
            </div>
          )}
          {expenses.length === 0 && <div className="text-center py-12 text-muted-foreground"><BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>Add expenses to see reports.</p></div>}
        </TabsContent>
      </Tabs>
    </div>
  );
};

// ─── Add Member Form ──────────────────────────────────────────────────────────
const AddMemberForm = ({ groupId, onAdded }: { groupId: string; onAdded: () => void }) => {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.from("group_members").insert({ group_id: groupId, display_name: name.trim(), email: email.trim() || null });
    setBusy(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: `${name} added!` }); setName(""); setEmail(""); onAdded();
  };
  return (
    <form onSubmit={submit} className="bg-card rounded-xl p-4 border border-border/50 flex gap-2 flex-wrap items-end">
      <div className="flex-1 min-w-[120px]"><Label className="text-xs mb-1 block">Name *</Label><Input required placeholder="Alice" value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="flex-1 min-w-[160px]"><Label className="text-xs mb-1 block">Email (optional)</Label><Input type="email" placeholder="alice@example.com" value={email} onChange={e => setEmail(e.target.value)} /></div>
      <Button type="submit" variant="hero" disabled={busy}><Plus className="w-4 h-4 mr-1" /> Add member</Button>
    </form>
  );
};

// ─── New Expense Dialog ───────────────────────────────────────────────────────
const NewExpenseDialog = ({ group, members, onCreated }: { group: Group; members: Member[]; onCreated: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false); const [amount, setAmount] = useState(""); const [description, setDescription] = useState("");
  const [category, setCategory] = useState("food"); const [expenseDate, setExpenseDate] = useState(new Date().toISOString().slice(0, 10));
  const [payer, setPayer] = useState(""); const [splitType, setSplitType] = useState<"equal_all" | "equal_selected" | "custom">("equal_all");
  const [selected, setSelected] = useState<Record<string, boolean>>({}); const [customAmts, setCustomAmts] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open && members.length && !payer) {
      const me = members.find(m => m.user_id === user?.id);
      setPayer(me?.id ?? members[0].id);
      const sel: Record<string, boolean> = {}; members.forEach(m => (sel[m.id] = true)); setSelected(sel);
    }
  }, [open, members, user, payer]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast({ title: "Enter a valid amount", variant: "destructive" });
    setBusy(true);
    let splitRows: { member_id: string; amount: number }[] = [];
    if (splitType === "equal_all") { const each = amt / members.length; splitRows = members.map(m => ({ member_id: m.id, amount: Number(each.toFixed(2)) })); }
    else if (splitType === "equal_selected") {
      const sel = members.filter(m => selected[m.id]);
      if (!sel.length) { setBusy(false); return toast({ title: "Select at least one member", variant: "destructive" }); }
      const each = amt / sel.length; splitRows = sel.map(m => ({ member_id: m.id, amount: Number(each.toFixed(2)) }));
    } else {
      splitRows = members.map(m => ({ member_id: m.id, amount: Number(customAmts[m.id] ?? 0) })).filter(r => r.amount > 0);
      const sum = splitRows.reduce((a, b) => a + b.amount, 0);
      if (Math.abs(sum - amt) > 0.01) { setBusy(false); return toast({ title: `Splits must total ${amt}`, description: `Currently ${sum.toFixed(2)}`, variant: "destructive" }); }
    }
    const { data: exp, error } = await supabase.from("expenses").insert({ group_id: group.id, created_by: user.id, payer_member_id: payer, amount: amt, currency: group.currency, category, description: description || null, expense_date: expenseDate, split_type: splitType }).select().single();
    if (error || !exp) { setBusy(false); return toast({ title: "Error", description: error?.message, variant: "destructive" }); }
    const { error: sErr } = await supabase.from("expense_splits").insert(splitRows.map(r => ({ ...r, expense_id: exp.id })));
    setBusy(false);
    if (sErr) return toast({ title: "Split error", description: sErr.message, variant: "destructive" });
    toast({ title: "Expense added!" }); setOpen(false); setAmount(""); setDescription(""); onCreated();
  };

  return (
    <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) { setAmount(""); setDescription(""); setPayer(""); } }}>
      <DialogTrigger asChild><Button variant="hero" size="sm"><Plus className="w-4 h-4 mr-1" /> Add expense</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>New expense</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Amount ({group.currency}) *</Label><Input required type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></div>
            <div><Label>Category</Label><Select value={category} onValueChange={setCategory}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Description</Label><Input value={description} onChange={e => setDescription(e.target.value)} placeholder="Dinner at Sushi place" /></div>
            <div><Label>Date</Label><Input type="date" value={expenseDate} onChange={e => setExpenseDate(e.target.value)} /></div>
          </div>
          <div><Label>Paid by</Label><Select value={payer} onValueChange={setPayer}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{members.map(m => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Split type</Label><Select value={splitType} onValueChange={v => setSplitType(v as "equal_all" | "equal_selected" | "custom")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="equal_all">Equal — all members</SelectItem><SelectItem value="equal_selected">Equal — selected members</SelectItem><SelectItem value="custom">Custom amounts</SelectItem></SelectContent></Select></div>
          {splitType === "equal_selected" && <div className="space-y-2 bg-muted/40 rounded-lg p-3">{members.map(m => (<label key={m.id} className="flex items-center gap-2 text-sm cursor-pointer"><Checkbox checked={!!selected[m.id]} onCheckedChange={v => setSelected({ ...selected, [m.id]: !!v })} />{m.display_name}</label>))}</div>}
          {splitType === "custom" && <div className="space-y-2 bg-muted/40 rounded-lg p-3"><p className="text-xs text-muted-foreground font-medium">Must total {amount || "0"}:</p>{members.map(m => (<div key={m.id} className="flex items-center gap-2"><span className="text-sm flex-1">{m.display_name}</span><Input type="number" min="0" step="0.01" placeholder="0.00" className="w-28" value={customAmts[m.id] ?? ""} onChange={e => setCustomAmts({ ...customAmts, [m.id]: e.target.value })} /></div>))}</div>}
          <Button type="submit" variant="hero" className="w-full" disabled={busy}>{busy ? "Adding…" : "Add expense"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ─── New Recurring Dialog ─────────────────────────────────────────────────────
const NewRecurringDialog = ({ group, members, onCreated }: { group: Group; members: Member[]; onCreated: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false); const [amount, setAmount] = useState(""); const [description, setDescription] = useState("");
  const [category, setCategory] = useState("stays"); const [frequency, setFrequency] = useState("monthly");
  const [payer, setPayer] = useState(""); const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10)); const [endDate, setEndDate] = useState(""); const [busy, setBusy] = useState(false);

  useEffect(() => { if (open && members.length && !payer) { const me = members.find(m => m.user_id === user?.id); setPayer(me?.id ?? members[0].id); } }, [open, members, user, payer]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return; setBusy(true);
    const { error } = await supabase.from("recurring_expenses").insert({ group_id: group.id, created_by: user.id, payer_member_id: payer, amount: Number(amount), category, description: description || null, frequency, next_run_date: startDate, end_date: endDate || null });
    setBusy(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Recurring expense scheduled!" }); setOpen(false); setAmount(""); setDescription(""); setPayer(""); onCreated();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="hero" size="sm"><Plus className="w-4 h-4 mr-1" /> New recurring</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule recurring expense</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Amount ({group.currency}) *</Label><Input required type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></div>
            <div><Label>Frequency</Label><Select value={frequency} onValueChange={setFrequency}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="daily">Daily</SelectItem><SelectItem value="weekly">Weekly</SelectItem><SelectItem value="monthly">Monthly</SelectItem></SelectContent></Select></div>
          </div>
          <div><Label>Category</Label><Select value={category} onValueChange={setCategory}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Hotel per night…" rows={2} /></div>
          <div><Label>Paid by</Label><Select value={payer} onValueChange={setPayer}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{members.map(m => <SelectItem key={m.id} value={m.id}>{m.display_name}</SelectItem>)}</SelectContent></Select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Start date</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
            <div><Label>End date (optional)</Label><Input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} /></div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700"><Bell className="w-3.5 h-3.5 inline mr-1" /> Auto-added every {frequency}. Pause or delete anytime.</div>
          <Button type="submit" variant="hero" className="w-full" disabled={busy}>{busy ? "Scheduling…" : "Schedule"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// ─── Settlement Suggestion ────────────────────────────────────────────────────
const SettlementSuggestion = ({ groupId, from, to, amount, currency, memberName, onSettled }: { groupId: string; from: string; to: string; amount: number; currency: string; memberName: (id: string) => string; onSettled: () => void }) => {
  const { user } = useAuth(); const [busy, setBusy] = useState(false);
  const settle = async () => {
    if (!user) return; setBusy(true);
    const { error } = await supabase.from("settlements").insert({ group_id: groupId, from_member_id: from, to_member_id: to, amount, created_by: user.id });
    setBusy(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Marked as settled! ✅" }); onSettled();
  };
  return (
    <div className="flex justify-between items-center py-3 border-b border-border/30 last:border-0">
      <div><p className="font-medium text-sm"><span className="text-destructive">{memberName(from)}</span><span className="text-muted-foreground mx-2">owes</span><span className="text-emerald-600">{memberName(to)}</span></p><p className="font-bold">{currency} {amount.toFixed(2)}</p></div>
      <Button onClick={settle} disabled={busy} size="sm" variant="hero">{busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Mark settled"}</Button>
    </div>
  );
};

// ─── Join by Code Dialog ──────────────────────────────────────────────────────
const JoinByCodeDialog = ({ onJoined }: { onJoined: (groupId: string) => void }) => {
  const [open, setOpen] = useState(false); const [code, setCode] = useState(""); const [busy, setBusy] = useState(false);
  const { joinTripByCode } = useTrips();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (clean.length !== 6) return toast({ title: "Codes are 6 characters", variant: "destructive" });
    setBusy(true); const groupId = await joinTripByCode(clean); setBusy(false);
    if (!groupId) return; setOpen(false); setCode(""); onJoined(groupId);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"><KeyRound className="w-4 h-4 mr-1" /> Join by code</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Join a trip</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4 pt-1">
          <div>
            <Label>Enter 6-character invite code</Label>
            <Input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="ABC123" maxLength={6} required autoFocus className="text-center text-2xl font-mono tracking-[0.5em] uppercase h-14 mt-1" />
            <p className="text-xs text-muted-foreground mt-2">Ask the trip creator for the code shown on their trip card.</p>
          </div>
          <Button type="submit" variant="hero" className="w-full" disabled={busy}>{busy ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Joining…</> : "Join trip"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
