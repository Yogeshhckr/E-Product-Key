import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui-elements";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center p-8 rounded-3xl bg-card/50 border border-border/50 max-w-md w-full backdrop-blur-xl">
          <AlertCircle className="w-16 h-16 text-primary mx-auto mb-6 opacity-80" />
          <h1 className="text-4xl font-display font-bold mb-2 text-foreground">404</h1>
          <h2 className="text-xl font-semibold mb-6 text-muted-foreground">Page Not Found</h2>
          <p className="text-sm text-muted-foreground mb-8">
            The digital sector you're looking for doesn't exist or has been moved to another node.
          </p>
          <Link href="/">
            <Button variant="glow" className="w-full">Return to Store</Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
