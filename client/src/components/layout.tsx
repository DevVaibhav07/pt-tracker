import { Link, useLocation } from "wouter";
import { LayoutDashboard, PlusCircle, FileText, Shield, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const NavItem = ({ href, icon: Icon, label }: { href: string; icon: any; label: string }) => {
    const isActive = location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group cursor-pointer",
          isActive 
            ? "bg-sidebar-primary/10 text-sidebar-primary" 
            : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        )}>
          <Icon className={cn(
            "w-5 h-5 transition-colors",
            isActive ? "text-sidebar-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
          )} />
          <span className="font-medium tracking-wide text-sm">{label}</span>
        </div>
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border">
      <div className="p-6 flex items-center gap-3 border-b border-sidebar-border/50">
        <div className="bg-sidebar-primary/20 p-2 rounded-lg">
          <Shield className="w-6 h-6 text-sidebar-primary" />
        </div>
        <div>
          <h1 className="font-mono font-bold text-lg tracking-tight text-sidebar-foreground">PENTEST<span className="text-sidebar-primary">TRACK</span></h1>
          <p className="text-xs text-sidebar-foreground/50 font-mono">VULN MANAGER v1.0</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        <NavItem href="/" icon={LayoutDashboard} label="Dashboard" />
        <NavItem href="/new" icon={PlusCircle} label="New Issue" />
      </nav>

      <div className="p-4 border-t border-sidebar-border/50">
        <div className="bg-sidebar-accent/50 rounded-lg p-3 border border-sidebar-border">
          <p className="text-xs font-mono text-sidebar-foreground/50 mb-1">PROJECT</p>
          <p className="text-sm font-medium text-sidebar-foreground truncate">Internal Audit 2025</p>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 bg-sidebar-border rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-[65%]"></div>
            </div>
            <span className="text-xs text-sidebar-foreground/70">65%</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 z-50">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-sidebar border-sidebar-border">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen flex flex-col">
        <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
