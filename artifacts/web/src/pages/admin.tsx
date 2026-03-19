import React, { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, Button, Input, Label, Dialog, Badge } from "@/components/ui-elements";
import { 
  useListProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, 
  useListOrders, useListKeys 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Package, ShoppingCart, KeyRound, Image as ImageIcon } from "lucide-react";
import { getListProductsQueryKey } from "@workspace/api-client-react";

export default function Admin() {
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "keys">("products");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: products, isLoading: loadingProducts } = useListProducts();
  const { data: orders, isLoading: loadingOrders } = useListOrders();
  const { data: keys, isLoading: loadingKeys } = useListKeys();

  const createProduct = useCreateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "Product Created", variant: "success" });
        setIsProductModalOpen(false);
      }
    }
  });

  const updateProduct = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "Product Updated", variant: "success" });
        setIsProductModalOpen(false);
      }
    }
  });

  const deleteProduct = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        toast({ title: "Product Deleted" });
      }
    }
  });

  // Product Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState({
    name: "", description: "", price: "", category: "", imageUrl: "", isActive: true
  });

  const openCreateModal = () => {
    setEditingId(null);
    setProductForm({ name: "", description: "", price: "", category: "", imageUrl: "", isActive: true });
    setIsProductModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      imageUrl: product.imageUrl || "",
      isActive: product.isActive
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...productForm,
      price: parseFloat(productForm.price),
      imageUrl: productForm.imageUrl || null
    };

    if (editingId) {
      updateProduct.mutate({ id: editingId, data });
    } else {
      createProduct.mutate({ data });
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage store inventory and monitor licenses.</p>
          </div>
          {activeTab === "products" && (
            <Button onClick={openCreateModal}>
              <Plus className="w-4 h-4 mr-2" /> Add Product
            </Button>
          )}
        </div>

        {/* Custom Tabs */}
        <div className="flex gap-2 mb-8 bg-card/50 p-1.5 rounded-xl border border-border inline-flex">
          {[
            { id: "products", label: "Products", icon: Package },
            { id: "orders", label: "Orders", icon: ShoppingCart },
            { id: "keys", label: "License Keys", icon: KeyRound }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="uppercase tracking-wider border-b border-border bg-muted/50 text-muted-foreground text-xs">
                    <tr>
                      <th className="px-6 py-4 font-medium">Product</th>
                      <th className="px-6 py-4 font-medium">Category</th>
                      <th className="px-6 py-4 font-medium">Price</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {loadingProducts ? (
                      <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading products...</td></tr>
                    ) : products?.map(p => (
                      <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-medium text-foreground flex items-center gap-3">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} className="w-8 h-8 rounded bg-muted object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded bg-muted flex items-center justify-center"><ImageIcon className="w-4 h-4 text-muted-foreground" /></div>
                          )}
                          {p.name}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{p.category}</td>
                        <td className="px-6 py-4">${p.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          <Badge variant={p.isActive ? "success" : "outline"}>
                            {p.isActive ? "Active" : "Draft"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => openEditModal(p)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => {
                                if(confirm('Delete product?')) deleteProduct.mutate({ id: p.id });
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* ORDERS TAB */}
          {activeTab === "orders" && (
            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="uppercase tracking-wider border-b border-border bg-muted/50 text-muted-foreground text-xs">
                    <tr>
                      <th className="px-6 py-4 font-medium">Order ID</th>
                      <th className="px-6 py-4 font-medium">Customer</th>
                      <th className="px-6 py-4 font-medium">Product</th>
                      <th className="px-6 py-4 font-medium">Amount</th>
                      <th className="px-6 py-4 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {loadingOrders ? (
                       <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading orders...</td></tr>
                    ) : orders?.map(o => (
                      <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-muted-foreground">#{o.id.toString().padStart(4, '0')}</td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-foreground">{o.customerName}</div>
                          <div className="text-xs text-muted-foreground">{o.customerEmail}</div>
                        </td>
                        <td className="px-6 py-4">{o.productName}</td>
                        <td className="px-6 py-4 font-medium text-green-400">${o.amount.toFixed(2)}</td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {format(new Date(o.createdAt), "MMM d, yyyy HH:mm")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* KEYS TAB */}
          {activeTab === "keys" && (
            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="uppercase tracking-wider border-b border-border bg-muted/50 text-muted-foreground text-xs">
                    <tr>
                      <th className="px-6 py-4 font-medium">Key</th>
                      <th className="px-6 py-4 font-medium">Product</th>
                      <th className="px-6 py-4 font-medium">Customer</th>
                      <th className="px-6 py-4 font-medium">Status / Device</th>
                      <th className="px-6 py-4 font-medium">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {loadingKeys ? (
                       <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading keys...</td></tr>
                    ) : keys?.map(k => (
                      <tr key={k.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 font-mono text-primary font-medium tracking-wide">{k.key}</td>
                        <td className="px-6 py-4 text-muted-foreground">{k.productName}</td>
                        <td className="px-6 py-4 text-muted-foreground">{k.customerEmail}</td>
                        <td className="px-6 py-4">
                          {k.isActivated ? (
                            <div>
                              <Badge variant="success" className="mb-1">Activated</Badge>
                              <div className="text-xs font-mono text-muted-foreground" title={k.deviceId || ""}>
                                ID: {(k.deviceId || "").substring(0, 8)}...
                              </div>
                            </div>
                          ) : (
                            <Badge variant="outline">Unused</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">
                          {format(new Date(k.createdAt), "MMM d, yyyy")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>

        {/* Product Create/Edit Modal */}
        <Dialog open={isProductModalOpen} onOpenChange={setIsProductModalOpen}>
          <h2 className="text-2xl font-bold mb-6">{editingId ? "Edit Product" : "New Product"}</h2>
          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div className="space-y-2">
              <Label>Product Name</Label>
              <Input 
                value={productForm.name} 
                onChange={e => setProductForm({...productForm, name: e.target.value})} 
                required 
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price ($)</Label>
                <Input 
                  type="number" step="0.01" min="0" 
                  value={productForm.price} 
                  onChange={e => setProductForm({...productForm, price: e.target.value})} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input 
                  value={productForm.category} 
                  onChange={e => setProductForm({...productForm, category: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <textarea 
                className="flex min-h-[80px] w-full rounded-xl border border-border bg-input/50 px-4 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary"
                value={productForm.description} 
                onChange={e => setProductForm({...productForm, description: e.target.value})} 
                required 
              />
            </div>

            <div className="space-y-2">
              <Label>Image URL (Optional)</Label>
              <Input 
                type="url" 
                value={productForm.imageUrl} 
                onChange={e => setProductForm({...productForm, imageUrl: e.target.value})} 
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input 
                type="checkbox" 
                id="isActive" 
                checked={productForm.isActive}
                onChange={e => setProductForm({...productForm, isActive: e.target.checked})}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary bg-input"
              />
              <Label htmlFor="isActive" className="mb-0 cursor-pointer">Active (Visible in store)</Label>
            </div>

            <div className="flex justify-end gap-3 pt-6">
              <Button type="button" variant="ghost" onClick={() => setIsProductModalOpen(false)}>Cancel</Button>
              <Button type="submit" isLoading={createProduct.isPending || updateProduct.isPending}>
                {editingId ? "Save Changes" : "Create Product"}
              </Button>
            </div>
          </form>
        </Dialog>
      </div>
    </Layout>
  );
}
