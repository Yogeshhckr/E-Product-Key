import React, { useState } from "react";
import { Layout } from "@/components/layout";
import { Button, Card, Input, Label } from "@/components/ui-elements";
import { useActivateKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { KeyRound, Smartphone, Fingerprint, ShieldAlert, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Activate() {
  const [form, setForm] = useState({ key: "", deviceId: "" });
  const [result, setResult] = useState<{ success: boolean; message: string; productName?: string } | null>(null);
  
  const activateKey = useActivateKey();
  const { toast } = useToast();

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    try {
      const res = await activateKey.mutateAsync({
        data: {
          key: form.key.trim(),
          deviceId: form.deviceId.trim()
        }
      });
      setResult({ success: res.success, message: res.message, productName: res.productName });
      toast({ title: "Success", description: "Key bound to device successfully.", variant: "success" });
    } catch (err: any) {
      const errorMsg = err.error || "Failed to activate key";
      setResult({ success: false, message: errorMsg });
      toast({ title: "Activation Failed", description: errorMsg, variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(0,255,255,0.15)]">
            <Smartphone className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-display font-bold mb-4">Device Activation</h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Bind your purchased license key to your specific mobile device identifier. 
            Once bound, the key cannot be used on another device.
          </p>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-8 backdrop-blur-xl border-border/60">
            <form onSubmit={handleActivate} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="key" className="text-base">License Key</Label>
                <Input 
                  id="key" 
                  icon={<KeyRound className="w-4 h-4" />} 
                  placeholder="e.g. XXXX-YYYY-ZZZZ" 
                  value={form.key}
                  onChange={e => setForm({...form, key: e.target.value})}
                  required 
                  className="font-mono text-lg h-14"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deviceId" className="text-base">Mobile Device ID</Label>
                <Input 
                  id="deviceId" 
                  icon={<Fingerprint className="w-4 h-4" />} 
                  placeholder="Unique Hardware ID (IMEI, UUID, etc.)" 
                  value={form.deviceId}
                  onChange={e => setForm({...form, deviceId: e.target.value})}
                  required 
                  className="font-mono h-14"
                />
                <p className="text-sm text-muted-foreground mt-2 flex items-center">
                  <ShieldAlert className="w-4 h-4 mr-1 text-accent" /> 
                  Warning: This action is permanent. Ensure you are on the correct device.
                </p>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                variant="glow" 
                className="w-full h-14 mt-4"
                isLoading={activateKey.isPending}
              >
                Bind & Activate License
              </Button>
            </form>

            {result && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                className={`mt-8 p-6 rounded-xl border flex items-start gap-4 ${
                  result.success ? "bg-green-500/10 border-green-500/30" : "bg-destructive/10 border-destructive/30"
                }`}
              >
                {result.success ? (
                  <CheckCircle2 className="w-8 h-8 text-green-500 shrink-0" />
                ) : (
                  <ShieldAlert className="w-8 h-8 text-destructive shrink-0" />
                )}
                <div>
                  <h4 className={`text-lg font-bold ${result.success ? "text-green-400" : "text-destructive"}`}>
                    {result.success ? "Activation Successful" : "Activation Failed"}
                  </h4>
                  <p className="text-foreground mt-1">{result.message}</p>
                  {result.productName && (
                    <p className="text-sm text-muted-foreground mt-2">
                      Product unlocked: <span className="font-semibold text-primary">{result.productName}</span>
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
