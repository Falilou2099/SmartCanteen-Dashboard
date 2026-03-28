"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Leaf,
  Sparkles,
  Utensils,
  CalendarClock,
  LayoutDashboard,
  Database,
  Package,
  Monitor,
  ShieldCheck,
} from "lucide-react";

const navSections = [
  {
    title: "Principal",
    items: [
      { href: "/predictions", label: "Prévisions IA", icon: Sparkles },
      { href: "/menu", label: "Menu du jour", icon: Utensils },
      { href: "/reservations", label: "Réservations", icon: CalendarClock, badge: 141 },
    ],
  },
  {
    title: "Données",
    items: [
      { href: "/", label: "Vue d'ensemble", icon: LayoutDashboard },
      { href: "/database", label: "Base de données", icon: Database },
      { href: "/stocks", label: "Stocks", icon: Package, badge: 3 },
    ],
  },
  {
    title: "Système",
    items: [
      { href: "/display", label: "Écran cantine", icon: Monitor },
      { href: "/settings", label: "Paramètres", icon: ShieldCheck },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[260px] shrink-0 bg-sidebar text-sidebar-foreground flex flex-col h-screen sticky top-0">
      {/* Logo — Charte: Sora Bold · 20px · Gap 8px · zone protection 16px */}
      <div className="px-5 py-5 flex items-center gap-2">
        <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
          <Leaf size={18} />
        </div>
        <span className="font-[var(--font-sora)] font-bold text-xl tracking-tight">
          Smart<span className="text-primary">Canteen</span>
        </span>
      </div>
      <Separator className="bg-sidebar-border" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-2">
        {navSections.map((section) => (
          <div key={section.title} className="mb-1">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-muted-foreground/60 px-3 pt-4 pb-2">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/12 text-primary"
                      : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon size={18} />
                  {item.label}
                  {item.badge !== undefined && (
                    <Badge variant="destructive" className="ml-auto h-5 px-1.5 text-[10px]">
                      {item.badge}
                    </Badge>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </ScrollArea>

      <Separator className="bg-sidebar-border" />
      {/* User */}
      <div className="px-5 py-4 flex items-center gap-2.5">
        <Avatar className="h-9 w-9">
          <AvatarFallback className="bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground text-sm font-bold">
            MT
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">Marie Thomas</p>
          <p className="text-[11px] text-muted-foreground/60">Gestionnaire</p>
        </div>
      </div>
    </aside>
  );
}
