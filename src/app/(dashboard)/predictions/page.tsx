"use client";

import { useState, useCallback, useMemo } from "react";
import { Topbar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  Sparkles, CalendarRange, BarChart3, Loader2, CheckCircle, LayoutDashboard,
} from "lucide-react";

type Scope = "day" | "week";

function PredBar({ width, color }: { width: string; color: string }) {
  return (
    <div className="w-full h-1.5 bg-muted rounded-full">
      <div className="h-full rounded-full transition-all duration-1000" style={{ width, background: color }} />
    </div>
  );
}

function DayResult({ label }: { label: string }) {
  return (
    <Card className="mt-6 border-border shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <BarChart3 size={18} />
          </div>
          <span className="font-[var(--font-sora)] font-bold text-base text-foreground">Prévision — {label}</span>
          <Badge className="ml-auto bg-primary/10 text-primary hover:bg-primary/10">Confiance 94 %</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          {[
            { v: "356", l: "Repas prévus" },
            { v: "12", l: "No-show estimés" },
            { v: "344", l: "Repas à produire", green: true },
          ].map((c) => (
            <div key={c.l} className="rounded-xl border bg-muted/40 p-3.5 text-center">
              <p className={`font-bold text-2xl leading-none mb-1 tabular-nums ${c.green ? "text-primary" : "text-foreground"}`}>{c.v}</p>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{c.l}</p>
            </div>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[11px] uppercase tracking-wider">Plat</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider">Quantité</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider">Répartition</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              { n: "Entrée : Velouté de courgettes", q: "344", w: "100%", c: "#22C55E" },
              { n: "Plat A : Saumon grillé", q: "158", w: "46%", c: "#3B82F6" },
              { n: "Plat B : Gratin dauphinois (végé)", q: "112", w: "33%", c: "#F59E0B" },
              { n: "Plat C : Salade composée", q: "74", w: "21%", c: "#A855F7" },
              { n: "Dessert : Fondant chocolat", q: "280", w: "81%", c: "#EC4899" },
            ].map((r) => (
              <TableRow key={r.n}>
                <TableCell className="text-sm">{r.n}</TableCell>
                <TableCell className="text-sm font-semibold tabular-nums">{r.q}</TableCell>
                <TableCell className="min-w-[120px]"><PredBar width={r.w} color={r.c} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-wrap gap-2 mt-5">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <CheckCircle size={16} className="mr-1.5" /> Suivre la prédiction
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <LayoutDashboard size={14} className="mr-1.5" /> Vue d&apos;ensemble
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function WeekResult() {
  const days = [
    { day: "Lundi 23", meals: "328", w: "82%", c: "#22C55E", conf: "92 %", hi: false },
    { day: "Mardi 24", meals: "342", w: "85%", c: "#22C55E", conf: "94 %", hi: false },
    { day: "Mercredi 25", meals: "356", w: "89%", c: "#22C55E", conf: "94 %", hi: false },
    { day: "Jeudi 26", meals: "389", w: "97%", c: "#F59E0B", conf: "91 %", hi: true },
    { day: "Vendredi 27", meals: "285", w: "71%", c: "#3B82F6", conf: "96 %", hi: false },
  ];
  return (
    <Card className="mt-6 border-border shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <CalendarRange size={18} />
          </div>
          <span className="font-[var(--font-sora)] font-bold text-base text-foreground">Prévision hebdomadaire</span>
          <Badge className="ml-auto bg-primary/10 text-primary hover:bg-primary/10">5 jours ouvrés</Badge>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {["Jour", "Repas", "Charge", "Confiance"].map((h) => (
                <TableHead key={h} className="text-[11px] uppercase tracking-wider">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {days.map((d) => (
              <TableRow key={d.day}>
                <TableCell className={`text-sm ${d.hi ? "font-semibold text-amber-700" : ""}`}>{d.day}</TableCell>
                <TableCell className={`text-sm font-semibold tabular-nums ${d.hi ? "text-amber-700" : ""}`}>{d.meals}</TableCell>
                <TableCell className="min-w-[120px]"><PredBar width={d.w} color={d.c} /></TableCell>
                <TableCell className={`text-sm font-semibold ${d.hi ? "text-amber-700" : "text-primary"}`}>{d.conf}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-4">
          Total semaine : <strong className="text-foreground">1 700 repas</strong> — pic jeudi (proche capacité max 400).
        </p>
        <Link
          href="/menu"
          className="mt-4 inline-flex items-center justify-center rounded-lg border border-transparent bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <CheckCircle size={16} className="mr-1.5" /> Suivre la prédiction
        </Link>
      </CardContent>
    </Card>
  );
}

export default function PredictionsPage() {
  const [scope, setScope] = useState<Scope>("day");
  const [loading, setLoading] = useState(false);
  const [hasResult, setHasResult] = useState(false);

  const tomorrowLabel = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }, []);

  const runPrediction = useCallback(() => {
    setLoading(true);
    setHasResult(false);
    window.setTimeout(() => {
      setLoading(false);
      setHasResult(true);
    }, 1200);
  }, []);

  return (
    <>
      <Topbar title="Prévisions IA" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <main className="p-6 space-y-6 min-w-0 max-w-4xl">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="font-[var(--font-sora)] text-lg font-bold text-foreground">Lancer une prédiction</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Choisissez une période puis calculez une estimation basée sur l&apos;historique de la cantine (données de démonstration).
            </p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Paramètres</CardTitle>
            <CardDescription>Type de prévision à générer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="prediction-scope" className="text-sm font-medium text-foreground">
                Période
              </label>
              <select
                id="prediction-scope"
                className="w-full max-w-md h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as Scope);
                  setHasResult(false);
                }}
              >
                <option value="day">Journée — {tomorrowLabel}</option>
                <option value="week">Semaine — du lundi au vendredi</option>
              </select>
            </div>
            <Button
              type="button"
              className="gap-2"
              disabled={loading}
              onClick={runPrediction}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Calcul en cours…
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Lancer la prédiction
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {hasResult && !loading && scope === "day" && <DayResult label={tomorrowLabel} />}
        {hasResult && !loading && scope === "week" && <WeekResult />}
      </main>
    </>
  );
}
