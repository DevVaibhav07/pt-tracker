import { Link, useLocation } from "wouter";
import { LayoutDashboard, Shield, ChevronRight, Folder, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useIssueStore } from "@/lib/store";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { projects } = useIssueStore();

  const NavItem = ({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active?: boolean }) => {
    const isActive = active || location === href;
    return (
      <Link href={href}>
        <div className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-none transition-all duration-200 group cursor-pointer border-l-2",
          isActive 
            ? "bg-sidebar-accent border-sidebar-primary text-sidebar-foreground" 
            : "border-transparent text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        )}>
          <Icon className={cn(
            "w-4 h-4 transition-colors",
            isActive ? "text-sidebar-foreground" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground"
          )} />
          <span className="font-mono text-sm uppercase tracking-wider">{label}</span>
        </div>
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="h-full flex flex-col bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-6 flex items-center gap-3 border-b border-sidebar-border">
        <div className="bg-sidebar-primary text-sidebar-primary-foreground p-1.5">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-mono font-bold text-lg tracking-tight leading-none">PENTEST<br/><span className="text-sidebar-foreground/50">TRACK</span></h1>
        </div>
      </div>

      <nav className="flex-1 px-0 py-6 space-y-6 overflow-y-auto">
        <div className="space-y-1">
          <div className="px-4 mb-2 text-xs font-mono text-sidebar-foreground/40 uppercase tracking-widest">Main</div>
          <NavItem href="/" icon={LayoutDashboard} label="All Projects" />
        </div>

        <div className="space-y-1">
          <div className="px-4 mb-2 flex items-center justify-between">
            <span className="text-xs font-mono text-sidebar-foreground/40 uppercase tracking-widest">Recent Projects</span>
            <Link href="/new-project">
              <Plus className="w-3 h-3 cursor-pointer hover:text-white" />
            </Link>
          </div>
          {projects.slice(0, 5).map(project => (
            <NavItem 
              key={project.id} 
              href={`/project/${project.id}`} 
              icon={Folder} 
              label={project.name}
              active={location.startsWith(`/project/${project.id}`)}
            />
          ))}
          {projects.length === 0 && (
            <div className="px-4 text-xs text-sidebar-foreground/30 italic">No projects yet</div>
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-mono text-sidebar-foreground/50">SYSTEM ONLINE</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex font-mono">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 z-50">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-sidebar border-sidebar-border text-sidebar-foreground">
              <Folder className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen flex flex-col bg-background">
        <div className="flex-1 p-4 md:p-12 max-w-7xl mx-auto w-full animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
