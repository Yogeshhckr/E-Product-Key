import React from "react";
import { Link, useLocation } from "wouter";
import { KeyRound, ShieldCheck, Database, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Store", icon: LayoutDashboard },
    { href: "/activate", label: "Activate Key", icon: KeyRound },
    { href: "/verify", label: "Verify Status", icon: ShieldCheck },
    { href: "/admin", label: "Admin Panel", icon: Database },
  ];

  return (
    <div className="min-h-screen flex flex-col relative selection:bg-primary/30 selection:text-primary-foreground">
      
      {/* Navbar */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-background/70 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent p-[1px] shadow-[0_0_20px_rgba(0,255,255,0.2)] group-hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition-all">
                <div className="w-full h-full bg-background rounded-[11px] flex items-center justify-center">
                  <KeyRound className="w-5 h-5 text-primary" />
                </div>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-foreground">
                Nexus<span className="text-primary">Keys</span>
              </span>
            </Link>

            {/* Nav Links */}
            <nav className="hidden md:flex items-center gap-1 bg-muted/30 p-1.5 rounded-full border border-border/50">
              {navItems.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(0,255,255,0.2)]" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background/50 backdrop-blur-md py-8 mt-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground text-sm">
          <p>© {new Date().getFullYear()} NexusKeys Digital Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
