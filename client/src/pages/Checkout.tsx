import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import type { Money } from "@shared/commerce/types";
import { canProceedToCheckout } from "@/lib/commerce-mode";
import { useAuth } from "@/_core/hooks/useAuth";

type PaymentMethod = "bkash" | "nagad" | "rocket" | "cod";

function formatMoney(money: Money) { const amount = Number(money.amount).toLocaleString(undefined, { maximumFractionDigits: 2 }); return money.currencyCode === "BDT" ? `৳${amount}` : `${money.currencyCode} ${amount}`; }

function deliveryEstimate(city: string, address: string) {
  const destination = `${city} ${address}`.toLowerCase();
  const isRemote = /rural|char|island|upazila|village|sundarban/.test(destination);
  const isMetro = /dhaka|chattogram|chittagong|feni/.test(destination);
  const start = isRemote ? 6 : isMetro ? 2 : 4;
  const end = isRemote ? 9 : isMetro ? 4 : 6;
  return `${start}–${end} business days`;
}

export default function Checkout() {
  const [, navigate] = useLocation();
  const { cart, proceedToCheckout, clearCart, loading } = useCart();
  const { user } = useAuth();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const { data: buyerProfile } = trpc.personal.profile.get.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const mode = settings?.commerceMode ?? "shopify";
  const createOrder = trpc.personal.orders.create.useMutation();
  const [submitted, setSubmitted] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [formData, setFormData] = useState<{ name: string; email: string; phone: string; address: string; city: string; zipCode: string; deliveryInstructions: string; paymentMethod: PaymentMethod }>({ name: "", email: "", phone: "", address: "", city: "Feni", zipCode: "", deliveryInstructions: "", paymentMethod: "cod" });
  const items = cart?.items ?? [];
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  useEffect(() => {
    const primaryAddress = buyerProfile?.addresses?.[0];
    if (!user && !primaryAddress && !buyerProfile?.phone) return;
    if (primaryAddress && !selectedAddressId) setSelectedAddressId(primaryAddress.id);
    setFormData(current => ({
      ...current,
      name: current.name || user?.name || "",
      email: current.email || user?.email || "",
      phone: current.phone || buyerProfile?.phone || "",
      address: current.address || primaryAddress?.address || "",
      city: current.city !== "Feni" ? current.city : (primaryAddress?.city || current.city),
      zipCode: current.zipCode || primaryAddress?.zipCode || "",
      deliveryInstructions: current.deliveryInstructions || primaryAddress?.instructions || "",
    }));
  }, [buyerProfile, selectedAddressId, user]);

  const selectSavedAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    const address = buyerProfile?.addresses?.find(item => item.id === addressId);
    if (!address) return;
    setFormData(current => ({ ...current, address: address.address, city: address.city, zipCode: address.zipCode, deliveryInstructions: address.instructions || "" }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!cart) return;
    if (mode === "personal") {
      try {
        const createdOrderNumber = await createOrder.mutateAsync({
          customerName: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
          deliveryInstructions: formData.deliveryInstructions,
          paymentMethod: formData.paymentMethod,
          items: items.map(item => ({ productTitle: item.productTitle, variantTitle: item.variantTitle, quantity: item.quantity, unitPrice: item.unitPrice, lineTotal: item.lineTotal })),
          totalCents: Math.round(Number(cart.total.amount) * 100),
          currency: cart.total.currencyCode,
        });
        setOrderNumber(createdOrderNumber);
        clearCart();
        setSubmitted(true);
      } catch {
        return;
      }
      return;
    }
    setSubmitted(true);
    proceedToCheckout();
  };

  if (items.length === 0 && !submitted) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center"><h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1><Button onClick={() => navigate("/shop")} className="bg-accent hover:bg-accent/90">Continue Shopping</Button></main><Footer /></div>;
  if (submitted) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center"><CheckCircle size={72} className="mx-auto text-green-600 mb-5" /><h1 className="text-4xl font-bold text-primary mb-4">{mode === "personal" ? "Order received" : "Continue in Shopify Checkout"}</h1><p className="text-lg text-foreground/70 mb-8">{mode === "personal" ? `Your order ${orderNumber ?? ""} has been recorded. We will contact you to confirm delivery and payment.` : "Your order details are ready. Complete payment and delivery details in the secure Shopify checkout window."}</p>{mode === "shopify" && <Button onClick={proceedToCheckout} className="bg-accent hover:bg-accent/90 mr-3">Open Checkout</Button>}<Button onClick={() => navigate("/")} variant="outline">Back to Home</Button></main><Footer /></div>;

  return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1"><section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10"><div className="container mx-auto px-4"><button type="button" onClick={() => navigate("/cart")} className="flex items-center gap-2 text-primary font-semibold mb-4"><ArrowLeft size={18} />Back to Cart</button><h1 className="text-4xl font-bold text-primary">Checkout</h1><p className="text-lg text-foreground/70">Complete your order securely.</p></div></section><section className="py-16"><div className="container mx-auto px-4"><form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10"><div className="lg:col-span-2 space-y-8"><Card className="p-6"><h2 className="text-2xl font-bold text-foreground mb-5">Customer Information</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><label className="text-sm font-medium">Full Name *<Input name="name" value={formData.name} onChange={handleChange} required className="mt-2" /></label><label className="text-sm font-medium">Email *<Input type="email" name="email" value={formData.email} onChange={handleChange} required className="mt-2" /></label><label className="text-sm font-medium">Phone *<Input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className="mt-2" /></label></div></Card><Card className="p-6"><h2 className="text-2xl font-bold text-foreground mb-5">Shipping Address</h2>{buyerProfile?.addresses?.length ? <label className="mb-4 block text-sm font-semibold">Use a saved address<select value={selectedAddressId} onChange={event => selectSavedAddress(event.target.value)} className="mt-2 h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-normal outline-none focus:ring-2 focus:ring-primary"><option value="">Choose a saved address</option>{buyerProfile.addresses.map(address => <option key={address.id} value={address.id}>{address.label} — {address.city}</option>)}</select></label> : null}<div className="space-y-4"><label className="text-sm font-medium">Address *<Input name="address" value={formData.address} onChange={handleChange} required className="mt-2" /></label><div className="grid grid-cols-2 gap-4"><label className="text-sm font-medium">City *<Input name="city" value={formData.city} onChange={handleChange} required className="mt-2" /></label><label className="text-sm font-medium">Zip Code *<Input name="zipCode" value={formData.zipCode} onChange={handleChange} required className="mt-2" /></label></div><label className="text-sm font-medium">Delivery instructions<Textarea name="deliveryInstructions" value={formData.deliveryInstructions} onChange={event => setFormData(current => ({ ...current, deliveryInstructions: event.target.value }))} maxLength={1000} rows={3} className="mt-2" placeholder="Call before delivery, leave at reception, or share any special instructions" /><span className="mt-1 block text-xs font-normal text-muted-foreground">These instructions will be attached to this order.</span></label><div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm"><span className="font-semibold text-primary">Estimated delivery:</span> {deliveryEstimate(formData.city, formData.address)}<p className="mt-1 text-xs text-muted-foreground">Estimate updates from the selected city and address.</p></div></div></Card><Card className="p-6"><h2 className="text-2xl font-bold text-foreground mb-5">Payment Method</h2><div className="space-y-3">{[{ id: "bkash", label: "bKash" }, { id: "nagad", label: "Nagad" }, { id: "rocket", label: "Rocket" }, { id: "cod", label: "Cash on Delivery" }].map((method) => <label key={method.id} className="flex items-center p-4 border-2 border-border rounded-lg cursor-pointer hover:border-primary transition-colors"><input type="radio" name="paymentMethod" value={method.id} checked={formData.paymentMethod === method.id} onChange={handleChange} className="w-4 h-4" /><span className="ml-3 font-semibold text-foreground">{method.label}</span></label>)}</div><p className="text-sm text-foreground/60 mt-4">{mode === "personal" ? "Your order will be recorded in the owner dashboard for confirmation." : "Your selected method will be completed in Shopify’s secure checkout."}</p></Card></div><div><Card className="p-6 sticky top-20"><h2 className="text-2xl font-bold text-foreground mb-6">Order Summary</h2><div className="space-y-4 mb-6 pb-6 border-b border-border">{items.map((item) => <div key={item.lineId} className="flex justify-between gap-4 text-sm"><span>{item.productTitle} × {item.quantity}</span><span className="font-semibold">{formatMoney(item.lineTotal)}</span></div>)}</div><div className="flex justify-between mb-6 text-lg"><span className="font-bold">Total</span><span className="font-bold text-primary text-2xl">{cart ? formatMoney(cart.total) : "—"}</span></div><Button type="submit" disabled={loading || createOrder.isPending || !canProceedToCheckout(mode, cart?.checkoutUrl)} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground py-6 text-lg font-semibold">{mode === "personal" ? "Place Order" : "Continue to Secure Checkout"}</Button></Card></div></form></div></section></main><Footer /></div>;
}
