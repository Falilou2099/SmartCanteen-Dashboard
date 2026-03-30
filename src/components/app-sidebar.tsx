"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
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
  LogOut,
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
      { href: "/settings/members", label: "Gestion des accès", icon: ShieldCheck },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[260px] shrink-0 bg-sidebar text-sidebar-foreground flex flex-col h-screen sticky top-0 border-r border-sidebar-border">
      {/* Logo — Charte §01: Sora Bold · 20px · Gap 8px · zone protection 16px */}
      <div className="px-5 py-5 flex items-center gap-2">
        <div className="w-9 h-9 bg-sidebar-primary rounded-lg flex items-center justify-center text-sidebar-primary-foreground">
          <Leaf size={18} strokeWidth={2} />
        </div>
        <span className="font-[var(--font-sora)] font-bold text-[20px] tracking-tight text-sidebar-foreground">
          Smart<span className="text-sidebar-primary">Canteen</span>
        </span>
      </div>

      <div className="h-px bg-sidebar-border mx-4" />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {navSections.map((section) => (
          <div key={section.title} className="mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-sidebar-foreground/40 px-3 pt-4 pb-2">
              {section.title}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200",
                      isActive
                        ? "bg-sidebar-primary/15 text-sidebar-primary"
                        : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <Icon size={18} strokeWidth={2} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="ml-auto inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-destructive text-white text-[10px] font-semibold">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="h-px bg-sidebar-border mx-4" />

      {/* User — Charte §01: Version footer fond sombre */}
      <div className="px-4 py-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sidebar-primary to-emerald-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
          MT
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-sidebar-foreground truncate">Marie Thomas</p>
          <p className="text-[11px] text-sidebar-foreground/50">Gestionnaire</p>
        </div>
        <button
          type="button"
          className="p-1.5 rounded-lg text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all duration-200"
          title="Déconnexion"
        >
          <LogOut size={16} strokeWidth={2} />
        </button>
      </div>
    </aside>
  );
}
