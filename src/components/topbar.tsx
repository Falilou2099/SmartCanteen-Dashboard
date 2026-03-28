"use client";

import { useEffect, useState } from "react";
import { Bell, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  readonly title: string;
  readonly breadcrumb?: readonly { label: string; href: string }[];
  readonly showNotifDot?: boolean;
  readonly showHelpBtn?: boolean;
}

export function Topbar({ title, breadcrumb, showNotifDot = false, showHelpBtn = false }: TopbarProps) {
  const [clock, setClock] = useState("--:--");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(
        String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0")
      );
    };
    update();
    const id = setInterval(update, 10_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="bg-card border-b px-8 py-4 flex items-center justify-between sticky top-0 z-30">
      <div>
        {breadcrumb && (
          <p className="text-xs text-muted-foreground mb-0.5">
            {breadcrumb.map((b, i) => (
              <span key={b.href}>
                <a href={b.href} className="text-primary hover:underline">
                  {b.label}
                </a>
                {i < breadcrumb.length - 1 && " / "}
              </span>
            ))}
            {" / "}{title}
          </p>
        )}
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-[var(--font-sora)] font-semibold text-sm bg-muted px-3 py-1.5 rounded-lg">{clock}</span>
        <Button variant="outline" size="icon" className="relative transition-all duration-200 hover:border-primary hover:text-primary">
          <Bell size={16} />
          {showNotifDot && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-card" />
          )}
        </Button>
        {showHelpBtn && (
          <Button variant="outline" size="icon" className="transition-all duration-200 hover:border-primary hover:text-primary">
            <HelpCircle size={16} />
          </Button>
        )}
      </div>
    </header>
  );
}
