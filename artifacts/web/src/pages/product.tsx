import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button, Card, Input, Label, Badge } from "@/components/ui-elements";
import { formatCurrency } from "@/lib/utils";
import { useGetProduct, useCreateOrder } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ShieldCheck, Mail, User, KeyRound, Copy, CheckCircle2 } from "lucide-react";

export default function ProductDetails() {
  const [, params] = useRoute("/product/:id");
  const productId = parseInt(params?.id || "0");
  const { toast } = useToast();
  
  const { data: product, isLoading, error } = useGetProduct(productId);
  const createOrder = useCreateOrder();

  const [form, setForm] = useState({ name: "", email: "" });
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      toast({ title: "Validation Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }

    try {
      const result = await createOrder.mutateAsync({
        data: {
          productId,
          customerName: form.name,
          customerEmail: form.email
        }
      });
      setGeneratedKey(result.licenseKey);
      toast({ title: "Purchase Successful!", description: "Your unique license key has been generated.", variant: "success" });
    } catch (err: any) {
      toast({ title: "Purchase Failed", description: err.message || "An error occurred", variant: "destructive" });
    }
  };

  const copyToClipboard = () => {
    if (generatedKey) {
      navigator.clipboard.writeText(generatedKey);
      setCopied(true);
      toast({ title: "Copied!", description: "License key copied to clipboard." });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) return <Layout><div className="flex h-[60vh] items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div></Layout>;
  if (error || !product) return <Layout><div className="text-center py-20">Product not found.</div></Layout>;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Store
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Product Visuals */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="aspect-video w-full rounded-3xl overflow-hidden border border-border/50 bg-card/50 shadow-2xl relative group">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-background">
                  <KeyRound className="w-20 h-20 text-muted-foreground/20" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            
            <Card className="p-6 bg-primary/5 border-primary/20">
              <h3 className="font-semibold flex items-center text-primary mb-2">
                <ShieldCheck className="w-5 h-5 mr-2" /> One Key per Mobile Device
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This purchase generates a unique cryptographic license key. 
                You can activate this key on exactly <strong>one</strong> mobile device. 
                Hardware binding ensures your license remains secure.
              </p>
            </Card>
          </motion.div>

          {/* Checkout & Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col h-full"
          >
            <div className="mb-8">
              <Badge variant="outline" className="mb-4 uppercase tracking-widest">{product.category}</Badge>
              <h1 className="text-4xl font-display font-bold mb-4">{product.name}</h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">{product.description}</p>
              <div className="text-5xl font-display font-bold text-foreground">
                {formatCurrency(product.price)}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!generatedKey ? (
                <motion.div 
                  key="checkout-form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
                >
                  <Card className="p-8 backdrop-blur-xl border-primary/20 shadow-[0_0_40px_rgba(0,255,255,0.05)] relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
                    <h3 className="text-2xl font-bold mb-6">Complete Purchase</h3>
                    
                    <form onSubmit={handleBuy} className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input 
                          id="name" 
                          icon={<User className="w-4 h-4" />} 
                          placeholder="John Doe" 
                          value={form.name}
                          onChange={e => setForm({...form, name: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input 
                          id="email" 
                          type="email"
                          icon={<Mail className="w-4 h-4" />} 
                          placeholder="john@example.com" 
                          value={form.email}
                          onChange={e => setForm({...form, email: e.target.value})}
                          required 
                        />
                        <p className="text-xs text-muted-foreground mt-1 ml-1">Receipt and backup key will be sent here.</p>
                      </div>
                      
                      <Button 
                        type="submit" 
                        variant="glow" 
                        size="lg" 
                        className="w-full mt-8 text-lg h-14"
                        isLoading={createOrder.isPending}
                      >
                        Buy Now & Generate Key
                      </Button>
                    </form>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  key="success-state"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4"
                >
                  <Card className="p-8 border-green-500/30 bg-green-500/5 relative overflow-hidden text-center">
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />
                    <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-2">Purchase Successful!</h3>
                    <p className="text-muted-foreground mb-8">Your unique license key is ready. Keep it safe.</p>
                    
                    <div className="bg-background/80 border border-border p-4 rounded-xl flex items-center justify-between mb-8 group">
                      <code className="font-mono text-xl text-primary font-bold tracking-widest break-all">
                        {generatedKey}
                      </code>
                      <Button variant="ghost" size="icon" onClick={copyToClipboard} className="shrink-0 ml-4 group-hover:bg-primary/20 group-hover:text-primary">
                        {copied ? <CheckCircle2 className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                      </Button>
                    </div>

                    <Link href="/activate">
                      <Button className="w-full" size="lg">
                        Activate on Device Now
                      </Button>
                    </Link>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
