import { Wallet, Mail, Lock, User, ArrowRight, Globe2, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export const AuthCard = () => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/`, data: { display_name: name || email.split("@")[0] } },
        });
        if (error) throw error;
        toast({ title: "Check your inbox", description: "We sent you a verification link." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.toLowerCase().includes("email not confirmed"))
            throw new Error("Please verify your email first — check your inbox.");
          throw error;
        }
      }
    } catch (err: any) {
      toast({ title: "Authentication error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md animate-scale-in">
      <div className="relative glass glow-ring rounded-[2rem] p-8 sm:p-10 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-primary-glow/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-orange-400/30 blur-3xl" />

        <div className="relative flex flex-col items-center mb-7 text-center">
          <div className="relative mb-5">
            <div className="absolute inset-0 bg-gradient-primary blur-xl opacity-70 rounded-2xl" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Wallet className="w-8 h-8 text-primary-foreground" strokeWidth={2.4} />
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass mb-3 text-[11px] uppercase tracking-widest text-white/80">
            <Globe2 className="w-3 h-3" /> Travel · Save · Explore
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-shine">Smart Trip Budgeting</h1>
        </div>

        <div className="relative flex p-1 rounded-full glass mb-6">
          <div className="absolute top-1 bottom-1 w-1/2 rounded-full bg-gradient-primary shadow-glow transition-all duration-500 ease-out"
            style={{ left: mode === "login" ? "0.25rem" : "calc(50% - 0.25rem)" }} />
          {(["login", "signup"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)}
              className={`relative z-10 flex-1 py-2 text-sm font-semibold capitalize transition-colors ${mode === m ? "text-white" : "text-white/60 hover:text-white/90"}`}>
              {m === "login" ? "Welcome back" : "Get started"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-4">
          {mode === "signup" && (
            <InputField icon={User} type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <InputField icon={Mail} type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <InputField icon={Lock} type="password" placeholder="••••••••" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" variant="hero" size="lg" disabled={loading} className="group w-full mt-2 rounded-xl text-base font-semibold">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (mode === "login" ? "Login" : "Create account")}
            {!loading && <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
          </Button>
        </form>
        <p className="relative text-center text-xs text-white/60 mt-6">By continuing you agree to our Terms & Privacy</p>
      </div>
    </div>
  );
};

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon: React.ComponentType<{ className?: string }>;
}
const InputField = ({ icon: Icon, ...props }: InputFieldProps) => (
  <div className="group relative">
    <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50 group-focus-within:text-white transition-colors" />
    <input {...props} className="w-full h-12 pl-11 pr-4 rounded-xl glass text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-primary-glow focus:border-transparent transition-all" />
  </div>
);
