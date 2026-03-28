"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  Sparkles, Calendar, CalendarRange, Users, BarChart3,
  Plus, Mic, ArrowUp, CheckCircle, LayoutDashboard, TrendingDown,
} from "lucide-react";

interface Message {
  id: number;
  type: "user" | "ai" | "typing";
  content?: string;
  html?: React.ReactNode;
}

function PredBar({ width, color }: { width: string; color: string }) {
  return (
    <div className="w-full h-1.5 bg-white/5 rounded-full">
      <div className="h-full rounded-full transition-all duration-1000" style={{ width, background: color }} />
    </div>
  );
}

function DayResponse() {
  return (
    <Card className="bg-slate-800 border-slate-700 mt-4">
      <CardContent className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/12 flex items-center justify-center text-emerald-400"><BarChart3 size={18} /></div>
          <span className="font-bold text-[15px] text-slate-100">Prévision — Mercredi 25 juin</span>
          <Badge className="ml-auto bg-emerald-500/12 text-emerald-400 hover:bg-emerald-500/12">Confiance 94%</Badge>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[{ v: "356", l: "Repas prévus" }, { v: "12", l: "No-show estimés" }, { v: "344", l: "Repas à produire", green: true }].map((c) => (
            <div key={c.l} className="bg-white/3 border border-white/5 rounded-xl p-3.5 text-center">
              <p className={`font-bold text-2xl leading-none mb-1 ${c.green ? "text-emerald-400" : "text-slate-100"}`}>{c.v}</p>
              <p className="text-[11px] text-slate-500 uppercase tracking-wide">{c.l}</p>
            </div>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-700">
              <TableHead className="text-[11px] text-slate-500 uppercase">Plat</TableHead>
              <TableHead className="text-[11px] text-slate-500 uppercase">Quantité</TableHead>
              <TableHead className="text-[11px] text-slate-500 uppercase">Répartition</TableHead>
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
              <TableRow key={r.n} className="border-white/5">
                <TableCell className="text-[13px] text-slate-300">{r.n}</TableCell>
                <TableCell className="text-[13px] font-bold text-slate-100">{r.q}</TableCell>
                <TableCell><PredBar width={r.w} color={r.c} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-wrap gap-2 mt-4">
          <Button asChild className="bg-emerald-500 hover:bg-emerald-600"><Link href="/menu"><CheckCircle size={16} className="mr-1" /> Suivre la prédiction</Link></Button>
          <Button asChild variant="outline" className="border-emerald-500 text-emerald-400 hover:bg-emerald-500/10"><Link href="/"><LayoutDashboard size={14} className="mr-1" /> Voir les données</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}

function WeekResponse() {
  const days = [
    { day: "Lundi 23", meals: "328", w: "82%", c: "#22C55E", conf: "92%", hi: false },
    { day: "Mardi 24", meals: "342", w: "85%", c: "#22C55E", conf: "94%", hi: false },
    { day: "Mercredi 25", meals: "356", w: "89%", c: "#22C55E", conf: "94%", hi: false },
    { day: "Jeudi 26", meals: "389", w: "97%", c: "#F59E0B", conf: "91%", hi: true },
    { day: "Vendredi 27", meals: "285", w: "71%", c: "#3B82F6", conf: "96%", hi: false },
  ];
  return (
    <Card className="bg-slate-800 border-slate-700 mt-4">
      <CardContent className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/12 flex items-center justify-center text-emerald-400"><CalendarRange size={18} /></div>
          <span className="font-bold text-[15px] text-slate-100">Prévision Hebdomadaire</span>
          <Badge className="ml-auto bg-emerald-500/12 text-emerald-400 hover:bg-emerald-500/12">5 jours</Badge>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-700">
              {["Jour", "Repas", "Charge", "Confiance"].map((h) => <TableHead key={h} className="text-[11px] text-slate-500 uppercase">{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {days.map((d) => (
              <TableRow key={d.day} className="border-white/5">
                <TableCell className={`text-[13px] ${d.hi ? "font-semibold text-slate-100" : "text-slate-300"}`}>{d.day}</TableCell>
                <TableCell className={`text-[13px] font-bold ${d.hi ? "text-amber-400" : "text-slate-100"}`}>{d.meals}</TableCell>
                <TableCell><PredBar width={d.w} color={d.c} /></TableCell>
                <TableCell className={`text-[13px] font-semibold ${d.hi ? "text-amber-400" : "text-emerald-400"}`}>{d.conf}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-sm text-slate-300 mt-3">Total semaine : <strong className="text-slate-100">1 700 repas</strong> · Pic jeudi (proche capacité max 400).</p>
        <Button asChild className="bg-emerald-500 hover:bg-emerald-600 mt-3"><Link href="/menu"><CheckCircle size={16} className="mr-1" /> Suivre la prédiction</Link></Button>
      </CardContent>
    </Card>
  );
}

function EventResponse() {
  return (
    <Card className="bg-slate-800 border-slate-700 mt-4">
      <CardContent className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/12 flex items-center justify-center text-emerald-400"><Users size={18} /></div>
          <span className="font-bold text-[15px] text-slate-100">Vendredi 27 — Événement spécial</span>
          <Badge className="ml-auto bg-amber-500/12 text-amber-400 hover:bg-amber-500/12">+50 visiteurs</Badge>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[{ v: "285", l: "Base initiale" }, { v: "+50", l: "Visiteurs", amber: true }, { v: "335", l: "Total ajusté", green: true }].map((c) => (
            <div key={c.l} className="bg-white/3 border border-white/5 rounded-xl p-3.5 text-center">
              <p className={`font-bold text-2xl leading-none mb-1 ${c.green ? "text-emerald-400" : c.amber ? "text-amber-400" : "text-slate-100"}`}>{c.v}</p>
              <p className="text-[11px] text-slate-500 uppercase tracking-wide">{c.l}</p>
            </div>
          ))}
        </div>
        <div className="text-[13px] bg-amber-500/5 p-3 rounded-xl border border-amber-500/15 text-amber-200">
          ⚠️ <strong>Attention :</strong> Prévoyez 15% de repas supplémentaires pour les visiteurs. Stock de desserts à renforcer.
        </div>
        <Button asChild className="bg-emerald-500 hover:bg-emerald-600 mt-3"><Link href="/menu"><CheckCircle size={16} className="mr-1" /> Suivre la prédiction</Link></Button>
      </CardContent>
    </Card>
  );
}

function AnalysisResponse() {
  const data = [
    { day: "Lundi", rate: "8,2%", trend: "Le plus élevé — retour de week-end", hi: true },
    { day: "Mardi", rate: "4,1%", trend: "Stable", hi: false },
    { day: "Mercredi", rate: "3,8%", trend: "Stable", hi: false },
    { day: "Jeudi", rate: "3,5%", trend: "Le plus fiable", hi: false },
    { day: "Vendredi", rate: "6,7%", trend: "Départs anticipés", hi: false },
  ];
  return (
    <Card className="bg-slate-800 border-slate-700 mt-4">
      <CardContent className="p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/12 flex items-center justify-center text-emerald-400"><TrendingDown size={18} /></div>
          <span className="font-bold text-[15px] text-slate-100">Analyse No-Show par jour</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-slate-700">
              {["Jour", "Taux no-show", "Tendance"].map((h) => <TableHead key={h} className="text-[11px] text-slate-500 uppercase">{h}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((d) => (
              <TableRow key={d.day} className="border-white/5">
                <TableCell className={`text-[13px] ${d.hi ? "font-semibold text-amber-400" : "text-slate-300"}`}>{d.day}</TableCell>
                <TableCell className={`text-[13px] ${d.hi ? "text-amber-400" : "text-slate-300"}`}>{d.rate}</TableCell>
                <TableCell className="text-[12px] text-slate-400">{d.trend}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="text-[13px] text-slate-300 mt-3">
          Le <strong className="text-slate-100">lundi</strong> a le taux le plus élevé (8,2%). Je recommande <strong className="text-slate-100">−8%</strong> le lundi. Mes prévisions intègrent déjà cette correction.
        </p>
      </CardContent>
    </Card>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}

const suggestions = [
  { text: "Prévision pour demain mercredi 25 juin", hint: "Jour suivant", icon: Calendar },
  { text: "Prévisions de la semaine du 23 au 27 juin", hint: "Semaine", icon: CalendarRange },
  { text: "50 visiteurs externes vendredi, ajuste la prévision", hint: "Événement spécial", icon: Users },
  { text: "Taux de no-show habituel le lundi ?", hint: "Analyse", icon: BarChart3 },
];

export default function PredictionsPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const convRef = useRef<HTMLDivElement>(null);
  const msgIdRef = useRef(0);

  useEffect(() => {
    if (convRef.current) convRef.current.scrollTop = convRef.current.scrollHeight;
  }, [messages]);

  const buildAIResponse = useCallback((text: string): React.ReactNode => {
    const l = text.toLowerCase();
    if (l.includes("taux") || l.includes("no-show") || l.includes("analyse")) {
      return (<><p className="text-sm text-slate-300 leading-relaxed">Voici l&apos;analyse du <strong className="text-slate-100">taux de no-show</strong> sur les 8 dernières semaines :</p><AnalysisResponse /></>);
    } else if (l.includes("semaine")) {
      return (<><p className="text-sm text-slate-300 leading-relaxed">Voici les prévisions pour la <strong className="text-slate-100">semaine du 23 au 27 juin</strong>.</p><WeekResponse /></>);
    } else if (l.includes("visiteur") || l.includes("externe")) {
      return (<><p className="text-sm text-slate-300 leading-relaxed">J&apos;ai ajusté la prévision de <strong className="text-slate-100">vendredi 27 juin</strong> pour les <strong className="text-slate-100">50 visiteurs externes</strong>.</p><EventResponse /></>);
    }
    return (<><p className="text-sm text-slate-300 leading-relaxed">Voici ma prévision pour <strong className="text-slate-100">demain mercredi 25 juin</strong>, basée sur 12 semaines d&apos;historique.</p><DayResponse /></>);
  }, []);

  const sendMessage = useCallback((text?: string) => {
    const msg = text || inputValue.trim();
    if (!msg) return;
    if (showWelcome) setShowWelcome(false);
    const userId = ++msgIdRef.current;
    const typingId = ++msgIdRef.current;
    setMessages((prev) => [...prev, { id: userId, type: "user", content: msg }, { id: typingId, type: "typing" }]);
    setInputValue("");
    setTimeout(() => {
      const aiId = ++msgIdRef.current;
      setMessages((prev) => [...prev.filter((m) => m.id !== typingId), { id: aiId, type: "ai", html: buildAIResponse(msg) }]);
    }, 1800);
  }, [inputValue, showWelcome, buildAIResponse]);

  return (
    <div className="flex-1 flex flex-col bg-slate-900 min-h-screen">
      <div className="flex-1 flex flex-col max-w-[820px] w-full mx-auto px-6">
        {showWelcome ? (
          <div className="flex-1 flex flex-col items-center justify-center pb-20">
            <div className="w-16 h-16 rounded-xl bg-emerald-500/12 flex items-center justify-center text-emerald-400 mb-6 shadow-[0_0_40px_rgba(34,197,94,0.15)]">
              <Sparkles size={28} />
            </div>
            <h1 className="text-2xl font-bold text-slate-100 mb-2 text-center">Quelle prévision souhaitez-vous ?</h1>
            <p className="text-[15px] text-slate-400 mb-8 text-center">Demandez une estimation pour un jour, une semaine ou un événement spécial.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-[600px]">
              {suggestions.map((s) => {
                const Icon = s.icon;
                return (
                  <button key={s.text} onClick={() => sendMessage(s.text)} className="bg-slate-800 border border-slate-700 rounded-xl p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-500/5 cursor-pointer">
                    <p className="text-[13px] text-slate-200 leading-snug">{s.text}</p>
                    <p className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1"><Icon size={12} /> {s.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div ref={convRef} className="flex-1 flex flex-col pt-8 pb-4 overflow-y-auto">
            {messages.map((msg) => (
              <div key={msg.id} className="flex gap-3.5 mb-7 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {msg.type === "user" ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">MT</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[13px] text-slate-200 mb-1.5">Marie Thomas</p>
                      <p className="text-sm text-slate-300">{msg.content}</p>
                    </div>
                  </>
                ) : msg.type === "typing" ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/12 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5"><Sparkles size={16} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[13px] text-slate-200 mb-1.5">SmartCanteen IA</p>
                      <TypingIndicator />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/12 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5"><Sparkles size={16} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[13px] text-slate-200 mb-1.5">SmartCanteen IA</p>
                      {msg.html}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="py-4 pb-8">
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-full px-4 py-1.5 pr-1.5 focus-within:border-emerald-500/40 focus-within:ring-2 focus-within:ring-emerald-500/10 transition-all">
            <Button variant="ghost" size="icon" className="rounded-full h-7 w-7 text-slate-400 hover:text-slate-200"><Plus size={16} /></Button>
            <Input
              className="flex-1 bg-transparent border-none shadow-none text-slate-200 placeholder:text-slate-500 focus-visible:ring-0 h-9"
              placeholder="Demander une prévision..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 text-slate-500 hover:text-slate-200"><Mic size={16} /></Button>
            <Button
              size="icon"
              className={`rounded-full h-9 w-9 ${inputValue.trim() ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-slate-600 text-slate-900"}`}
              onClick={() => sendMessage()}
            >
              <ArrowUp size={18} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
