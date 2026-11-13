import { useLocation } from "wouter";
import { CircleUserRound, Mail, ShieldCheck, ShoppingBag, UserRound, LogOut, ArrowRight } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function initials(name: string | null | undefined, email: string | null | undefined) {
  const source = (name || email || "Buyer").trim();
  return source.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "B";
}

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-background"><Header /><main className="flex min-h-[60vh] items-center justify-center"><p className="text-sm text-muted-foreground">Loading buyer profile…</p></main><Footer /></div>;
  }

  if (!user) {
    return <div className="min-h-screen bg-background"><Header /><main className="flex min-h-[60vh] items-center justify-center px-4"><Card className="w-full max-w-md rounded-3xl p-8 text-center shadow-sm"><CircleUserRound className="mx-auto h-14 w-14 text-primary" /><h1 className="mt-5 text-2xl font-bold text-foreground">Buyer Profile</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to view your buyer profile and account details.</p><Button type="button" className="mt-6 w-full" onClick={() => startLogin()}>Sign in to continue</Button></Card></main><Footer /></div>;
  }

  const displayName = user.name || "Buyer";
  const joinedDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Not available";
  const lastSignedIn = user.lastSignedIn ? new Date(user.lastSignedIn).toLocaleString() : "Not available";

  return <div className="min-h-screen bg-background"><Header /><main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8"><div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your account</p><h1 className="mt-2 text-4xl font-black tracking-tight text-foreground">Buyer Profile</h1><p className="mt-2 text-muted-foreground">Manage your account details and continue shopping with Zero Technology.</p></div><Button type="button" variant="outline" onClick={() => navigate("/shop")}><ShoppingBag className="mr-2 h-4 w-4" />Continue Shopping</Button></div><div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]"><Card className="rounded-3xl border-primary/10 bg-gradient-to-br from-primary/10 via-white to-accent/10 p-6 shadow-sm"><div className="flex items-center gap-4"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-black text-primary-foreground shadow-md">{initials(user.name, user.email)}</div><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Signed-in buyer</p><h2 className="mt-1 truncate text-2xl font-bold text-foreground">{displayName}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{user.email || "Email not available"}</p></div></div><div className="mt-8 flex items-center gap-2 rounded-2xl bg-white/80 p-4 text-sm font-semibold text-emerald-700"><ShieldCheck className="h-5 w-5 shrink-0" />Your account is securely connected.</div><Button type="button" variant="outline" className="mt-5 w-full border-red-200 text-red-700 hover:bg-red-50" onClick={() => { void logout(); }}><LogOut className="mr-2 h-4 w-4" />Sign out</Button></Card><Card className="rounded-3xl p-6 shadow-sm"><div className="flex items-center gap-2"><UserRound className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Profile details</h2></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Full name</p><p className="mt-2 font-semibold text-foreground">{displayName}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Email address</p><p className="mt-2 flex items-center gap-2 break-all font-semibold text-foreground"><Mail className="h-4 w-4 shrink-0 text-primary" />{user.email || "Not available"}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Login method</p><p className="mt-2 font-semibold capitalize text-foreground">{user.loginMethod || "Account sign-in"}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Member since</p><p className="mt-2 font-semibold text-foreground">{joinedDate}</p></div></div><div className="mt-4 rounded-2xl border border-dashed p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Last sign-in</p><p className="mt-2 text-sm font-semibold text-foreground">{lastSignedIn}</p></div><Button type="button" className="mt-6" onClick={() => navigate("/cart")}>View Cart <ArrowRight className="ml-2 h-4 w-4" /></Button></Card></div></main><Footer /></div>;
}
