import { useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Check, ExternalLink, Pencil, Plus, Save, Store, Trash2, X } from "lucide-react";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

type ProductForm = {
  title: string;
  handle: string;
  description: string;
  price: string;
  currency: string;
  imageUrl: string;
  categoryId: string;
  inventory: string;
  available: boolean;
  warranty: string;
};

const emptyProduct: ProductForm = {
  title: "",
  handle: "",
  description: "",
  price: "",
  currency: "PLN",
  imageUrl: "",
  categoryId: "",
  inventory: "0",
  available: true,
  warranty: "",
};

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const { data: categories = [], isLoading: categoriesLoading } = trpc.personal.categories.list.useQuery();
  const { data: products = [], isLoading: productsLoading } = trpc.personal.products.list.useQuery();
  const { data: orders = [], isLoading: ordersLoading } = trpc.personal.orders.list.useQuery(undefined, { enabled: user?.role === "admin" });
  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");

  const modeMutation = trpc.personal.settings.setMode.useMutation({
    onSuccess: () => {
      utils.personal.settings.get.invalidate();
      toast.success("Storefront mode updated.");
    },
    onError: error => toast.error(error.message),
  });
  const createCategory = trpc.personal.categories.create.useMutation({
    onSuccess: () => {
      utils.personal.categories.list.invalidate();
      setCategoryName("");
      setCategoryDescription("");
      toast.success("Category created.");
    },
    onError: error => toast.error(error.message),
  });
  const updateCategory = trpc.personal.categories.update.useMutation({
    onSuccess: () => {
      utils.personal.categories.list.invalidate();
      setEditingCategoryId(null);
      toast.success("Category updated.");
    },
    onError: error => toast.error(error.message),
  });
  const removeCategory = trpc.personal.categories.remove.useMutation({
    onSuccess: () => {
      utils.personal.categories.list.invalidate();
      utils.personal.products.list.invalidate();
      toast.success("Category removed.");
    },
    onError: error => toast.error(error.message),
  });
  const createProduct = trpc.personal.products.create.useMutation({
    onSuccess: () => {
      utils.personal.products.list.invalidate();
      setProductForm(emptyProduct);
      toast.success("Product created.");
    },
    onError: error => toast.error(error.message),
  });
  const updateProduct = trpc.personal.products.update.useMutation({
    onSuccess: () => {
      utils.personal.products.list.invalidate();
      setEditingProductId(null);
      setProductForm(emptyProduct);
      toast.success("Product updated.");
    },
    onError: error => toast.error(error.message),
  });
  const removeProduct = trpc.personal.products.remove.useMutation({
    onSuccess: () => {
      utils.personal.products.list.invalidate();
      toast.success("Product removed.");
    },
    onError: error => toast.error(error.message),
  });
  const updateOrderStatus = trpc.personal.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.personal.orders.list.invalidate();
      toast.success("Order status updated.");
    },
    onError: error => toast.error(error.message),
  });

  const categoryNames = useMemo(() => new Map(categories.map(category => [category.id, category.name])), [categories]);

  if (authLoading) return <DashboardLayout><div className="p-8">Loading admin access…</div></DashboardLayout>;
  if (!user) return <DashboardLayout><div className="p-8">Sign in to access the owner dashboard.</div></DashboardLayout>;
  if (user.role !== "admin") return <DashboardLayout><div className="max-w-xl p-8"><Card className="p-8"><h1 className="text-2xl font-bold text-primary mb-3">Owner access required</h1><p className="text-muted-foreground">This dashboard is restricted to the store owner account. Sign in with the owner account configured for this project.</p></Card></div></DashboardLayout>;

  const resetProduct = () => {
    setProductForm(emptyProduct);
    setEditingProductId(null);
  };

  const editProduct = (product: typeof products[number]) => {
    setEditingProductId(product.id);
    setProductForm({
      title: product.title,
      handle: product.handle,
      description: product.description ?? "",
      price: (product.priceCents / 100).toFixed(2),
      currency: product.currency,
      imageUrl: product.imageUrl ?? "",
      categoryId: product.categoryId ? String(product.categoryId) : "",
      inventory: String(product.inventory),
      available: Boolean(product.available),
      warranty: product.warranty ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitProduct = (event: React.FormEvent) => {
    event.preventDefault();
    const data = {
      title: productForm.title,
      handle: productForm.handle || slugify(productForm.title),
      description: productForm.description || undefined,
      priceCents: Math.round(Number(productForm.price || 0) * 100),
      currency: productForm.currency,
      imageUrl: productForm.imageUrl,
      categoryId: productForm.categoryId ? Number(productForm.categoryId) : null,
      inventory: Math.max(0, Number(productForm.inventory || 0)),
      available: productForm.available,
      warranty: productForm.warranty || undefined,
    };
    if (editingProductId) updateProduct.mutate({ id: editingProductId, data });
    else createProduct.mutate(data);
  };

  const submitCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) return;
    createCategory.mutate({ name, slug: slugify(name), description: categoryDescription || undefined });
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-8 pb-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Owner dashboard</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Control your storefront</h1><p className="mt-2 max-w-2xl text-muted-foreground">Manage your separate personal catalog here. Shopify remains connected independently and is never changed by these controls.</p></div>
          <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><ExternalLink className="h-4 w-4" />View public storefront</a>
        </div>

        <Card className="p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><div className="flex items-center gap-2"><Store className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Storefront source</h2></div><p className="mt-2 text-sm text-muted-foreground">Choose which independent catalog the public shop reads. This does not delete or mutate the other source.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant={settings?.commerceMode === "shopify" ? "default" : "outline"} onClick={() => modeMutation.mutate({ commerceMode: "shopify" })}>Shopify catalog</Button><Button type="button" variant={settings?.commerceMode === "personal" ? "default" : "outline"} onClick={() => modeMutation.mutate({ commerceMode: "personal" })}>Personal catalog</Button></div></div>
        </Card>

        <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="p-6"><div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-bold">{editingProductId ? "Edit personal product" : "Add personal product"}</h2><p className="text-sm text-muted-foreground">Create products for the separate personal catalog.</p></div>{editingProductId && <Button type="button" variant="ghost" onClick={resetProduct}><X className="mr-2 h-4 w-4" />Cancel edit</Button>}</div>
            <form onSubmit={submitProduct} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><Label htmlFor="product-title">Title</Label><Input id="product-title" value={productForm.title} onChange={event => setProductForm(form => ({ ...form, title: event.target.value, handle: form.handle || slugify(event.target.value) }))} required /></div>
              <div><Label htmlFor="product-handle">Handle</Label><Input id="product-handle" value={productForm.handle} onChange={event => setProductForm(form => ({ ...form, handle: slugify(event.target.value) }))} required /></div>
              <div><Label htmlFor="product-price">Price</Label><Input id="product-price" type="number" min="0" step="0.01" value={productForm.price} onChange={event => setProductForm(form => ({ ...form, price: event.target.value }))} required /></div>
              <div><Label htmlFor="product-currency">Currency</Label><Input id="product-currency" maxLength={3} value={productForm.currency} onChange={event => setProductForm(form => ({ ...form, currency: event.target.value.toUpperCase() }))} required /></div>
              <div><Label htmlFor="product-inventory">Inventory</Label><Input id="product-inventory" type="number" min="0" value={productForm.inventory} onChange={event => setProductForm(form => ({ ...form, inventory: event.target.value }))} required /></div>
              <div><Label htmlFor="product-category">Category</Label><select id="product-category" value={productForm.categoryId} onChange={event => setProductForm(form => ({ ...form, categoryId: event.target.value }))} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Uncategorized</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></div>
              <div className="sm:col-span-2"><Label htmlFor="product-image">Image URL</Label><Input id="product-image" type="url" value={productForm.imageUrl} onChange={event => setProductForm(form => ({ ...form, imageUrl: event.target.value }))} placeholder="https://…" /></div>
              <div className="sm:col-span-2"><Label htmlFor="product-description">Description</Label><Textarea id="product-description" value={productForm.description} onChange={event => setProductForm(form => ({ ...form, description: event.target.value }))} rows={4} /></div>
              <div><Label htmlFor="product-warranty">Warranty</Label><Input id="product-warranty" value={productForm.warranty} onChange={event => setProductForm(form => ({ ...form, warranty: event.target.value }))} /></div>
              <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium"><input type="checkbox" checked={productForm.available} onChange={event => setProductForm(form => ({ ...form, available: event.target.checked }))} />Visible and available</label>
              <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending} className="sm:col-span-2 bg-accent text-accent-foreground hover:bg-accent/90"><Save className="mr-2 h-4 w-4" />{editingProductId ? "Save product" : "Create product"}</Button>
            </form>
          </Card>

          <Card className="p-6"><div className="mb-6"><h2 className="text-xl font-bold">Categories</h2><p className="text-sm text-muted-foreground">Create and organize personal catalog categories.</p></div><form onSubmit={submitCategory} className="space-y-3"><Input value={categoryName} onChange={event => setCategoryName(event.target.value)} placeholder="Category name" required /><Textarea value={categoryDescription} onChange={event => setCategoryDescription(event.target.value)} placeholder="Description (optional)" rows={3} /><Button type="submit" disabled={createCategory.isPending} className="w-full"><Plus className="mr-2 h-4 w-4" />Add category</Button></form><div className="mt-6 space-y-2">{categoriesLoading ? <p className="text-sm text-muted-foreground">Loading categories…</p> : categories.length === 0 ? <p className="text-sm text-muted-foreground">No personal categories yet.</p> : categories.map(category => <div key={category.id} className="flex items-center justify-between rounded-lg border p-3"><div className="min-w-0">{editingCategoryId === category.id ? <Input value={editingCategoryName} onChange={event => setEditingCategoryName(event.target.value)} autoFocus /> : <p className="font-semibold truncate">{category.name}</p>}</div><div className="flex items-center gap-1">{editingCategoryId === category.id ? <><Button type="button" variant="ghost" size="icon" onClick={() => updateCategory.mutate({ id: category.id, data: { name: editingCategoryName, slug: slugify(editingCategoryName) } })}><Check className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => setEditingCategoryId(null)}><X className="h-4 w-4" /></Button></> : <><Button type="button" variant="ghost" size="icon" onClick={() => { setEditingCategoryId(category.id); setEditingCategoryName(category.name); }}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => removeCategory.mutate({ id: category.id })}><Trash2 className="h-4 w-4" /></Button></>}</div></div>)}</div></Card>
        </div>

        <Card id="products" className="p-6"><div className="mb-6 flex items-center justify-between"><div><h2 className="text-xl font-bold">Personal products</h2><p className="text-sm text-muted-foreground">{products.length} managed product{products.length === 1 ? "" : "s"}. Shopify products are managed separately in Shopify.</p></div></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr><th className="py-3 pr-4">Product</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Inventory</th><th className="py-3 pr-4">Status</th><th className="py-3 text-right">Actions</th></tr></thead><tbody>{productsLoading ? <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Loading products…</td></tr> : products.length === 0 ? <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Create your first personal product above.</td></tr> : products.map(product => <tr key={product.id} className="border-b last:border-0"><td className="py-4 pr-4"><div className="flex items-center gap-3">{product.imageUrl ? <img src={product.imageUrl} alt="" className="h-10 w-10 rounded object-cover" /> : <div className="h-10 w-10 rounded bg-muted" />}<div><p className="font-semibold">{product.title}</p><p className="text-xs text-muted-foreground">/{product.handle}</p></div></div></td><td className="py-4 pr-4">{product.categoryId ? categoryNames.get(product.categoryId) ?? "Unknown" : "Uncategorized"}</td><td className="py-4 pr-4">{product.currency} {(product.priceCents / 100).toFixed(2)}</td><td className="py-4 pr-4">{product.inventory}</td><td className="py-4 pr-4"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${product.available ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}>{product.available ? "Visible" : "Hidden"}</span></td><td className="py-4 text-right"><div className="flex justify-end gap-1"><Button type="button" variant="ghost" size="icon" onClick={() => editProduct(product)}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => removeProduct.mutate({ id: product.id })}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}</tbody></table></div></Card>

        <Card className="p-6"><div className="mb-6"><h2 className="text-xl font-bold">Personal orders</h2><p className="text-sm text-muted-foreground">Orders submitted in personal mode. Shopify orders remain in Shopify Admin.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr><th className="py-3 pr-4">Order</th><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Total</th><th className="py-3 pr-4">Placed</th><th className="py-3 text-right">Status</th></tr></thead><tbody>{ordersLoading ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading orders…</td></tr> : orders.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No personal orders yet.</td></tr> : orders.map(order => <tr key={order.id} className="border-b last:border-0"><td className="py-4 pr-4 font-semibold">{order.orderNumber}</td><td className="py-4 pr-4"><p className="font-medium">{order.customerName}</p><p className="text-xs text-muted-foreground">{order.email}</p></td><td className="py-4 pr-4">{order.currency} {(order.totalCents / 100).toFixed(2)}</td><td className="py-4 pr-4">{new Date(order.createdAt).toLocaleDateString()}</td><td className="py-4 text-right"><select value={order.status} onChange={event => updateOrderStatus.mutate({ id: order.id, status: event.target.value as "new" | "processing" | "completed" | "cancelled" })} className="h-9 rounded-md border border-input bg-background px-2 text-sm"><option value="new">New</option><option value="processing">Processing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table></div></Card>
      </div>
    </DashboardLayout>
  );
}
