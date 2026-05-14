import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, ShieldCheck, User, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/lib/types";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const { login, signup, user, loading, error } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<Role>("CITIZEN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate(user.role === "AUTHORITY" ? "/authority" : "/home");
    }
  }, [loading, navigate, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter an email");
      return;
    }

    setSubmitting(true);
    console.log("LOGIN_CLICKED");
    try {
      if (mode === "login") {
        const result = await login(email, password);
        if (!result.ok) {
          toast.error(result.message);
          return;
        }

        const target = result.role === "AUTHORITY" ? "/authority" : "/home";
        toast.success("Welcome back!");
        navigate(target);
        return;
      }

      const result = await signup({
        fullName: name || email,
        email,
        password,
        role,
      });

      if (!result.ok) {
        toast.error(result.message);
        return;
      }

      toast.success("Account created successfully. Sign in to continue.");
      setMode("login");
      setPassword("");
    } catch (submitError) {
      toast.error("Unable to complete sign-in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (r: Role) => {
    setRole(r);
    if (r === "AUTHORITY") {
      setEmail("authority@civiclens.gov");
      setPassword("authority123");
    } else {
      setEmail("citizen@example.com");
      setPassword("citizen123");
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — branding */}
      <div className="relative hidden lg:flex flex-col justify-between bg-gradient-hero p-12 text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <Shield className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Urban Sentinel</span>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">
            A smarter city,<br />reported by its people.
          </h1>
          <p className="text-primary-foreground/80 leading-relaxed">
            Civic issue lifecycle and decision-support — bringing citizens and authorities together in real time.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { n: "12k+", l: "Issues Resolved" },
              { n: "48", l: "Wards" },
              { n: "24/7", l: "Monitoring" },
            ].map((s) => (
              <div key={s.l}>
                <div className="text-2xl font-bold">{s.n}</div>
                <div className="text-xs text-primary-foreground/70">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Urban Sentinel · Civic Tech Initiative
        </div>
      </div>

      {/* Right — form */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold">Urban Sentinel</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "login" ? "Sign in to continue to your portal." : "Join thousands building a better city."}
          </p>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

          {/* Role toggle */}
          <div className="mt-6 grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
            {(["CITIZEN", "AUTHORITY"] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                  role === r ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {r === "CITIZEN" ? <User className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                {r === "CITIZEN" ? "Citizen" : "Authority"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-primary hover:opacity-90 transition-opacity h-10"
            >
              {mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <Card className="mt-5 p-3 bg-accent/40 border-accent">
            <p className="text-xs font-medium text-accent-foreground mb-2">Quick demo access</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={() => quickFill("CITIZEN")}>
                <User className="h-3.5 w-3.5 mr-1.5" /> As Citizen
              </Button>
              <Button variant="outline" size="sm" onClick={() => quickFill("AUTHORITY")}>
                <ShieldCheck className="h-3.5 w-3.5 mr-1.5" /> As Authority
              </Button>
            </div>
          </Card>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to Urban Sentinel?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="font-medium text-primary hover:underline"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
