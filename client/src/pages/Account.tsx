import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  ArrowRight,
  CircleUserRound,
  Clock3,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

 type DeliveryAddress = {
  id: string;
  label: string;
  address: string;
  city: string;
  zipCode: string;
  instructions?: string;
};

const statusStyles: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function initials(name: string | null | undefined, email: string | null | undefined) {
  const source = (name || email || "Buyer").trim();
  return source.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "B";
}

function formatOrderTotal(totalCents: number, currency: string) {
  const amount = (totalCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return currency === "BDT" ? `BTD ${amount}` : `${currency} ${amount}`;
}

function parseOrderItems(itemsJson: string) {
  try {
    const items = JSON.parse(itemsJson);
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function emptyAddress(): DeliveryAddress {
  return { id: `address-${Date.now()}`, label: "Home", address: "", city: "Feni", zipCode: "", instructions: "" };
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function formatShortDate(date: Date) {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function deliveryEstimate(status: string, createdAt: Date | string, city: string, address: string) {
  const orderedAt = new Date(createdAt);
  if (status === "completed") return `Delivered ${formatShortDate(orderedAt)}`;
  const destination = `${city} ${address}`.toLowerCase();
  const isRemote = /rural|char|island|upazila|village|sundarban/.test(destination);
  const isMetro = /dhaka|chattogram|chittagong|feni/.test(destination);
  const base = isRemote ? 6 : isMetro ? 2 : 4;
  const start = addDays(orderedAt, status === "new" ? base + 2 : base);
  const end = addDays(orderedAt, status === "new" ? base + 4 : base + 2);
  return `${formatShortDate(start)} – ${formatShortDate(end)}`;
}

export default function Account() {
  const [, navigate] = useLocation();
  const { user, loading, logout } = useAuth();
  const utils = trpc.useUtils();
  const profileQuery = trpc.personal.profile.get.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const ordersQuery = trpc.personal.orders.mine.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const updateProfile = trpc.personal.profile.update.useMutation({
    onSuccess: async () => {
      await utils.personal.profile.get.invalidate();
      toast.success("Buyer profile saved");
    },
    onError: error => toast.error(error.message || "Unable to save your profile"),
  });

  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [expandedOrderIds, setExpandedOrderIds] = useState<number[]>([]);

  useEffect(() => {
    if (!profileQuery.data) return;
    setPhone(profileQuery.data.phone ?? "");
    setAddresses(profileQuery.data.addresses ?? []);
  }, [profileQuery.data]);

  const displayName = user?.name || "Buyer";
  const joinedDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Not available";
  const lastSignedIn = user?.lastSignedIn ? new Date(user.lastSignedIn).toLocaleString() : "Not available";
  const completedOrders = useMemo(() => ordersQuery.data?.filter(order => order.status === "completed").length ?? 0, [ordersQuery.data]);
  const orderProgress = (status: string) => status === "new" ? 1 : status === "processing" ? 2 : status === "completed" ? 3 : 0;

  const saveProfile = () => {
    const invalidAddress = addresses.find(address => !address.label.trim() || !address.address.trim() || !address.city.trim() || !address.zipCode.trim());
    if (invalidAddress) {
      toast.error("Complete every delivery address or remove the empty one.");
      return;
    }
    updateProfile.mutate({ phone: phone.trim() || null, addresses });
  };

  const updateAddress = (id: string, field: keyof DeliveryAddress, value: string) => {
    setAddresses(current => current.map(address => address.id === id ? { ...address, [field]: value } : address));
  };

  if (loading) {
    return <div className="min-h-screen bg-background"><Header /><main className="flex min-h-[60vh] items-center justify-center"><p className="text-sm text-muted-foreground">Loading buyer profile…</p></main><Footer /></div>;
  }

  if (!user) {
    return <div className="min-h-screen bg-background"><Header /><main className="flex min-h-[60vh] items-center justify-center px-4"><Card className="w-full max-w-md rounded-3xl p-8 text-center shadow-sm"><CircleUserRound className="mx-auto h-14 w-14 text-primary" /><h1 className="mt-5 text-2xl font-bold text-foreground">Buyer Profile</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to view your buyer profile, order history, and delivery settings.</p><Button type="button" className="mt-6 w-full" onClick={() => startLogin()}>Sign in to continue</Button></Card></main><Footer /></div>;
  }

  return <div className="min-h-screen bg-background"><Header /><main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8"><div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your account</p><h1 className="mt-2 text-4xl font-black tracking-tight text-foreground">Buyer Profile</h1><p className="mt-2 text-muted-foreground">Manage your account, delivery details, and order progress.</p></div><Button type="button" variant="outline" onClick={() => navigate("/shop")}><ShoppingBag className="mr-2 h-4 w-4" />Continue Shopping</Button></div>

    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]"><Card className="rounded-3xl border-primary/10 bg-gradient-to-br from-primary/10 via-white to-accent/10 p-6 shadow-sm"><div className="flex items-center gap-4"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-black text-primary-foreground shadow-md">{initials(user.name, user.email)}</div><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Signed-in buyer</p><h2 className="mt-1 truncate text-2xl font-bold text-foreground">{displayName}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{user.email || "Email not available"}</p></div></div><div className="mt-8 flex items-center gap-2 rounded-2xl bg-white/80 p-4 text-sm font-semibold text-emerald-700"><ShieldCheck className="h-5 w-5 shrink-0" />Your account is securely connected.</div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-white/70 p-4"><p className="text-xs text-muted-foreground">Total orders</p><p className="mt-1 text-2xl font-black text-primary">{ordersQuery.data?.length ?? 0}</p></div><div className="rounded-2xl bg-white/70 p-4"><p className="text-xs text-muted-foreground">Completed</p><p className="mt-1 text-2xl font-black text-emerald-700">{completedOrders}</p></div></div><Button type="button" variant="outline" className="mt-5 w-full border-red-200 text-red-700 hover:bg-red-50" onClick={() => { void logout(); }}><LogOut className="mr-2 h-4 w-4" />Sign out</Button></Card>

      <Card className="rounded-3xl p-6 shadow-sm"><div className="flex items-center gap-2"><UserRound className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Profile details</h2></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Full name</p><p className="mt-2 font-semibold text-foreground">{displayName}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Email address</p><p className="mt-2 flex items-center gap-2 break-all font-semibold text-foreground"><Mail className="h-4 w-4 shrink-0 text-primary" />{user.email || "Not available"}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Login method</p><p className="mt-2 font-semibold capitalize text-foreground">{user.loginMethod || "Account sign-in"}</p></div><div className="rounded-2xl border bg-muted/30 p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Member since</p><p className="mt-2 font-semibold text-foreground">{joinedDate}</p></div></div><div className="mt-4 rounded-2xl border border-dashed p-4"><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Last sign-in</p><p className="mt-2 text-sm font-semibold text-foreground">{lastSignedIn}</p></div></Card></div>

    <Card className="mt-6 rounded-3xl p-6 shadow-sm"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Phone & delivery addresses</h2></div><p className="mt-1 text-sm text-muted-foreground">Save details once and reuse them during checkout.</p></div><Button type="button" onClick={saveProfile} disabled={updateProfile.isPending}><Save className="mr-2 h-4 w-4" />{updateProfile.isPending ? "Saving…" : "Save changes"}</Button></div><div className="mt-6 grid gap-5 lg:grid-cols-[0.7fr_1.3fr]"><label className="text-sm font-semibold">Phone number<Input type="tel" value={phone} onChange={event => setPhone(event.target.value)} placeholder="+880 1XXXXXXXXX" className="mt-2" /><span className="mt-2 flex items-center gap-1 text-xs font-normal text-muted-foreground"><Phone className="h-3.5 w-3.5" />Used for delivery contact.</span></label><div className="space-y-4"><div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Saved addresses</h3><Button type="button" variant="outline" size="sm" onClick={() => setAddresses(current => current.length < 5 ? [...current, emptyAddress()] : current)} disabled={addresses.length >= 5}><Plus className="mr-1.5 h-4 w-4" />Add address</Button></div>{addresses.length === 0 ? <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">No saved addresses yet. Add one for faster checkout.</div> : addresses.map(address => <div key={address.id} className="rounded-2xl border bg-muted/20 p-4"><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Label<Input value={address.label} onChange={event => updateAddress(address.id, "label", event.target.value)} className="mt-1.5 bg-white text-sm normal-case tracking-normal" placeholder="Home or Office" /></label><div className="flex items-end justify-end"><Button type="button" variant="ghost" size="sm" className="text-red-700 hover:bg-red-50 hover:text-red-700" onClick={() => setAddresses(current => current.filter(item => item.id !== address.id))}><Trash2 className="mr-1.5 h-4 w-4" />Remove</Button></div><label className="text-xs font-bold uppercase tracking-wide text-muted-foreground sm:col-span-2">Street address<Input value={address.address} onChange={event => updateAddress(address.id, "address", event.target.value)} className="mt-1.5 bg-white text-sm normal-case tracking-normal" placeholder="House, road, area" /></label><label className="text-xs font-bold uppercase tracking-wide text-muted-foreground sm:col-span-2">Delivery instructions<Input value={address.instructions ?? ""} onChange={event => updateAddress(address.id, "instructions", event.target.value)} className="mt-1.5 bg-white text-sm normal-case tracking-normal" placeholder="Call before delivery or leave at reception" /></label><label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">City<Input value={address.city} onChange={event => updateAddress(address.id, "city", event.target.value)} className="mt-1.5 bg-white text-sm normal-case tracking-normal" /></label><label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Postal code<Input value={address.zipCode} onChange={event => updateAddress(address.id, "zipCode", event.target.value)} className="mt-1.5 bg-white text-sm normal-case tracking-normal" /></label></div></div>)}</div></div></Card>

    <Card className="mt-6 rounded-3xl p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><div className="flex items-center gap-2"><Package className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Order history</h2></div><p className="mt-1 text-sm text-muted-foreground">Track the latest status of your Zero Technology orders.</p></div>
        <Button type="button" variant="outline" size="sm" onClick={() => void ordersQuery.refetch()} disabled={ordersQuery.isFetching}><RefreshCw className={`mr-2 h-4 w-4 ${ordersQuery.isFetching ? "animate-spin" : ""}`} />Refresh</Button>
      </div>
      {ordersQuery.isLoading ? <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading your orders…</div> : ordersQuery.error ? <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">We could not load your order history right now. Please refresh and try again.</div> : ordersQuery.data?.length ? <div className="mt-6 space-y-4">{ordersQuery.data.map(order => {
        const items = parseOrderItems(order.itemsJson);
        const expanded = expandedOrderIds.includes(order.id);
        const progress = orderProgress(order.status);
        const steps = ["Placed", "Processing", "Completed"];
        return <div key={order.id} role="button" tabIndex={0} onClick={() => setExpandedOrderIds(current => expanded ? current.filter(id => id !== order.id) : [...current, order.id])} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setExpandedOrderIds(current => expanded ? current.filter(id => id !== order.id) : [...current, order.id]); } }} className="cursor-pointer rounded-2xl border bg-muted/20 p-4 outline-none transition hover:border-primary/40 hover:shadow-sm focus:ring-2 focus:ring-primary/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Order {order.orderNumber}</p><p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock3 className="h-4 w-4" />{new Date(order.createdAt).toLocaleString()}</p><p className="mt-2 text-xs font-semibold text-primary">{expanded ? "Hide purchased items" : "Click to view purchased items"}</p></div><span className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusStyles[order.status] ?? "bg-muted text-foreground"}`}>{order.status}</span></div>
          {order.status === "cancelled" ? <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">This order was cancelled.</div> : <div className="mt-5"><div className="relative h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${Math.max(0, ((progress - 1) / 2) * 100)}%` }} /></div><div className="mt-2 grid grid-cols-3 text-[11px] font-semibold text-muted-foreground">{steps.map((step, index) => <span key={step} className={index < progress ? "text-primary" : ""}>{step}</span>)}</div><p className="mt-3 text-xs font-semibold text-primary">Estimated delivery: {deliveryEstimate(order.status, order.createdAt, order.city, order.address)}</p></div>}
          <div className="mt-4 flex flex-col gap-3 border-t pt-4 text-sm sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-foreground">{items.length} item{items.length === 1 ? "" : "s"}</p><p className="text-muted-foreground">Delivery to {order.city}, {order.zipCode}</p></div><p className="text-lg font-black text-primary">{formatOrderTotal(order.totalCents, order.currency)}</p></div>
          {expanded && <div className="mt-4 space-y-2 border-t pt-4">{order.deliveryInstructions ? <div className="mb-4 rounded-xl border border-primary/15 bg-primary/5 p-3 text-sm"><p className="text-xs font-bold uppercase tracking-wide text-primary">Delivery instructions</p><p className="mt-1 text-foreground">{order.deliveryInstructions}</p></div> : null}<p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Purchased items</p>{items.map((item, index) => <div key={`${order.id}-${index}`} className="flex flex-col gap-1 rounded-xl bg-white p-3 text-sm sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-foreground">{item.productTitle}</p>{item.variantTitle && item.variantTitle !== "Default Title" ? <p className="text-xs text-muted-foreground">{item.variantTitle}</p> : null}</div><div className="flex items-center gap-4 text-muted-foreground"><span>Qty: {item.quantity}</span><span className="font-semibold text-foreground">{item.lineTotal?.currencyCode} {item.lineTotal?.amount}</span></div></div>)}</div>}
        </div>;
      })}</div> : <div className="mt-6 rounded-2xl border border-dashed p-8 text-center"><Package className="mx-auto h-10 w-10 text-muted-foreground/60" /><p className="mt-3 font-semibold text-foreground">No orders yet</p><p className="mt-1 text-sm text-muted-foreground">Your order history will appear here after you place an order.</p><Button type="button" className="mt-5" onClick={() => navigate("/shop")}>Browse products <ArrowRight className="ml-2 h-4 w-4" /></Button></div>}
    </Card>

  </main><Footer /></div>;
}
