import React, { useState } from "react";
import { Layout } from "@/components/layout";
import { Button, Card, Input, Label } from "@/components/ui-elements";
import { useVerifyKey } from "@workspace/api-client-react";
import { ShieldCheck, ShieldX, Search } from "lucide-react";
import { motion } from "framer-motion";

export default function Verify() {
  const [form, setForm] = useState({ key: "", deviceId: "" });
  const [result, setResult] = useState<{ valid: boolean; message: string; productName?: string } | null>(null);
  
  const verifyKey = useVerifyKey();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    try {
      const res = await verifyKey.mutateAsync({
        data: {
          key: form.key.trim(),
          deviceId: form.deviceId.trim()
        }
      });
      setResult({ valid: res.valid, message: res.message, productName: res.productName });
    } catch (err: any) {
      setResult({ valid: false, message: err.error || "Verification failed" });
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold mb-4">Verify License Status</h1>
          <p className="text-muted-foreground">
            Check if a license key is valid and bound to a specific device.
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleVerify} className="flex gap-4 items-end">
            <div className="flex-1 space-y-4">
              <div>
                <Label htmlFor="key">License Key</Label>
                <Input 
                  id="key" 
                  placeholder="License Key" 
                  value={form.key}
                  onChange={e => setForm({...form, key: e.target.value})}
                  required 
                  className="font-mono"
                />
              </div>
              <div>
                <Label htmlFor="deviceId">Device ID</Label>
                <Input 
                  id="deviceId" 
                  placeholder="Device ID" 
                  value={form.deviceId}
                  onChange={e => setForm({...form, deviceId: e.target.value})}
                  required 
                  className="font-mono"
                />
              </div>
            </div>
            <Button type="submit" className="h-[120px] w-32" isLoading={verifyKey.isPending}>
              <div className="flex flex-col items-center gap-2">
                <Search className="w-6 h-6" />
                <span>Verify</span>
              </div>
            </Button>
          </form>

          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`mt-8 p-6 rounded-xl border flex items-center gap-4 ${
                result.valid ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-destructive/10 border-destructive/30 text-destructive"
              }`}
            >
              {result.valid ? <ShieldCheck className="w-10 h-10" /> : <ShieldX className="w-10 h-10" />}
              <div>
                <h4 className="text-lg font-bold">{result.valid ? "Valid & Active" : "Invalid or Mismatch"}</h4>
                <p className="text-foreground mt-1">{result.message}</p>
                {result.productName && <p className="text-sm opacity-80 mt-1">App: {result.productName}</p>}
              </div>
            </motion.div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
