import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useToast, toastState } from "@/hooks/use-toast";
import { X } from "lucide-react";

// Page Imports
import Home from "@/pages/home";
import ProductDetails from "@/pages/product";
import Activate from "@/pages/activate";
import Verify from "@/pages/verify";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

// Simple Toaster Component that listens to our custom hook
function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-0 right-0 z-50 p-4 w-full md:w-auto md:max-w-sm flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div 
          key={t.id} 
          className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-xl border bg-card backdrop-blur-xl transition-all duration-300 animate-fade-in ${
            t.variant === 'destructive' ? 'border-destructive/50 bg-destructive/10 text-destructive-foreground' : 
            t.variant === 'success' ? 'border-green-500/50 bg-green-500/10 text-green-400' : 
            'border-border text-foreground'
          }`}
        >
          <div className="flex-1">
            {t.title && <h4 className="font-bold text-sm mb-1">{t.title}</h4>}
            {t.description && <p className="text-sm opacity-90">{t.description}</p>}
          </div>
          <button 
            onClick={() => dismiss(t.id)}
            className="shrink-0 p-1 hover:bg-background/20 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/product/:id" component={ProductDetails} />
      <Route path="/activate" component={Activate} />
      <Route path="/verify" component={Verify} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
