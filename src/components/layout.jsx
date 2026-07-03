import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Home, Search, PlusSquare, User, LogOut, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
export function Layout({ children }) {
    const { user, logout } = useAuth();
    const [location] = useLocation();
    if (!user)
        return <>{children}</>;
    const navItems = [
        { icon: Home, label: "Home", href: "/feed" },
        { icon: Search, label: "Explore", href: "/explore" },
        { icon: PlusSquare, label: "Create", href: "/create" },
        { icon: User, label: "Profile", href: `/profile/${user.username}` },
        { icon: Settings, label: "Settings", href: "/settings" },
    ];
    return (<div className="flex h-screen bg-background">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card p-6 gap-8">
        <Link href="/feed" className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl brand-gradient flex items-center justify-center text-white font-bold text-xl">L</div>
          <span className="text-2xl font-bold tracking-tight text-foreground">Lumio</span>
        </Link>
        
        <nav className="flex flex-col gap-4 flex-1">
          {navItems.map((item) => (<Link key={item.href} href={item.href} className={cn("flex items-center gap-4 text-lg font-medium p-3 rounded-2xl transition-all hover:bg-secondary", location === item.href ? "text-primary font-bold bg-primary/5" : "text-muted-foreground")}>
              <item.icon className="w-6 h-6" strokeWidth={location === item.href ? 3 : 2}/>
              {item.label}
            </Link>))}
        </nav>

        <button onClick={logout} className="flex items-center gap-4 text-lg font-medium p-3 rounded-2xl transition-all text-muted-foreground hover:bg-secondary hover:text-destructive mt-auto">
          <LogOut className="w-6 h-6"/>
          Log Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-y-auto pb-20 md:pb-0 relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
          <Link href="/feed" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl brand-gradient flex items-center justify-center text-white font-bold text-xl">L</div>
            <span className="text-xl font-bold tracking-tight text-foreground">Lumio</span>
          </Link>
        </div>
        
        <div className="flex-1 w-full max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-card flex items-center justify-around p-3 z-50">
        {navItems.slice(0, 4).map((item) => (<Link key={item.href} href={item.href} className={cn("p-3 rounded-xl transition-all", location === item.href ? "text-primary bg-primary/5" : "text-muted-foreground")}>
            <item.icon className="w-7 h-7" strokeWidth={location === item.href ? 2.5 : 2}/>
          </Link>))}
      </nav>
    </div>);
}
