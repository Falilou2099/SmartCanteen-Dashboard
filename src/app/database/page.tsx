"use client";

import { useState, useRef, useCallback } from "react";
import { Topbar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Upload, FileUp, FolderOpen, Info, FileSpreadsheet, Rows3,
  ArrowRight, Database, X, Brain, Loader2,
  CheckCircle, Check, XCircle, History,
} from "lucide-react";

const previewRows = [
  { id: 1, date: "2025-06-18", nb: "312", plat: "Saumon grillé", gasp: "15.2" },
  { id: 2, date: "2025-06-19", nb: "389", plat: "Lasagnes végé", gasp: "6.1" },
  { id: 3, date: "2025-06-20", nb: "276", plat: "Salade composée", gasp: "18.9" },
];

const mappings = [
  { csv: "date", bdd: "date_service" },
  { csv: "nb_repas", bdd: "nombre_repas" },
  { csv: "plat_principal", bdd: "menu_plat" },
  { csv: "gaspillage_kg", bdd: "gaspillage_total" },
];

const historyItems = [
  { name: "historique_repas_mai_2025.csv", meta: "01/06/2025 · 2 340 lignes", ok: true },
  { name: "export_erp_mars.csv", meta: "01/04/2025 · Échec (colonnes manquantes)", ok: false },
];

const importSteps = [
  { p: 30, t: "Insertion…", s: "438 / 1 247 lignes" },
  { p: 70, t: "Mise à jour du modèle…", s: "Ré-entraînement" },
  { p: 100, t: "Terminé", s: "1 247 lignes importées" },
];

export default function DatabasePage() {
  const [showPreview, setShowPreview] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [progressStatus, setProgressStatus] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setFileName(file.name);
    const kb = file.size / 1024;
    setFileSize((kb > 1024 ? (kb / 1024).toFixed(1) + " Mo" : kb.toFixed(1) + " Ko") + " · CSV");
    setShowPreview(true);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const simulateImport = useCallback(() => {
    setImporting(true);
    setProgressPct(0);
    setProgressText("Analyse du fichier…");
    setProgressStatus("Lecture des données");
    let i = 0;
    function nextStep() {
      if (i >= importSteps.length) {
        setTimeout(() => { setImporting(false); setShowPreview(false); setShowSuccess(true); }, 500);
        return;
      }
      const step = importSteps[i];
      setProgressPct(step.p);
      setProgressText(step.t);
      setProgressStatus(step.s);
      i++;
      setTimeout(nextStep, 700);
    }
    nextStep();
  }, []);

  const reset = useCallback(() => {
    setShowPreview(false);
    setImporting(false);
    setShowSuccess(false);
    setProgressPct(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  return (
    <>
      <Topbar title="Base de données" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <main className="p-6 space-y-6 min-w-0">
        {showSuccess && (
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/12 flex items-center justify-center text-emerald-600 shrink-0">
                <CheckCircle size={20} />
              </div>
              <div>
                <p className="font-bold text-sm text-emerald-800">Import réussi</p>
                <p className="text-xs text-muted-foreground">Données en base — modèle IA mis à jour.</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Upload size={18} className="text-primary" /> Importer un CSV
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-xl py-10 px-5 text-center transition-all cursor-pointer ${
                dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/60 hover:bg-muted/40"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e: React.DragEvent) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") fileInputRef.current?.click(); }}
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <FileUp size={26} />
              </div>
              <p className="font-semibold text-[15px] mb-1">Déposez un fichier CSV</p>
              <p className="text-sm text-muted-foreground mb-4">ou cliquez pour parcourir</p>
              <Button type="button" onClick={(e: React.MouseEvent) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                <FolderOpen size={16} className="mr-1.5" /> Choisir un fichier
              </Button>
              <p className="mt-3 text-[11px] text-muted-foreground flex items-center justify-center gap-1">
                <Info size={11} /> .csv · max 50 Mo · UTF-8
              </p>
              <input ref={fileInputRef} type="file" className="hidden" accept=".csv" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
            </div>

            {importing && (
              <div className="pt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium">{progressText}</span>
                  <span className="text-sm font-semibold text-primary">{progressPct}%</span>
                </div>
                <Progress value={progressPct} className="h-1.5" />
                <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
                  {progressPct >= 100 ? <CheckCircle size={12} className="text-primary" /> : <Loader2 size={12} className="animate-spin" />}
                  {progressStatus}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {showPreview && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileSpreadsheet size={18} className="text-blue-500" /> Fichier & mapping
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="font-medium">{fileName || "—"}</span>
                  <span className="text-muted-foreground">{fileSize}</span>
                  <Badge variant="secondary" className="font-normal">~1 247 lignes</Badge>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Colonnes → base</p>
                  {mappings.map((m) => (
                    <div key={m.csv} className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center mb-2">
                      <div className="px-2.5 py-1.5 bg-muted rounded-md text-xs font-medium border">{m.csv}</div>
                      <ArrowRight size={14} className="text-muted-foreground shrink-0" />
                      <div className="px-2.5 py-1.5 bg-primary/5 border border-primary/20 rounded-md text-xs font-medium text-primary">{m.bdd}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t">
                  <Button type="button" onClick={simulateImport}><Database size={16} className="mr-1.5" /> Lancer l&apos;import</Button>
                  <Button type="button" variant="outline" onClick={reset}><X size={16} className="mr-1.5" /> Annuler</Button>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1 ml-auto">
                    <Brain size={12} className="text-primary" /> Ré-entraînement après import
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Rows3 size={18} className="text-amber-500" /> Aperçu
                </CardTitle>
                <Badge variant="outline" className="text-[10px]">3 lignes</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {["Date", "Repas", "Plat", "Gasp. kg"].map((h) => (
                        <TableHead key={h} className="text-[10px] uppercase">{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="text-sm">{row.date}</TableCell>
                        <TableCell className="text-sm font-semibold">{row.nb}</TableCell>
                        <TableCell className="text-sm">{row.plat}</TableCell>
                        <TableCell className="text-sm">{row.gasp}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <History size={18} className="text-muted-foreground" /> Derniers imports
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-0">
            {historyItems.map((item) => (
              <div key={item.name} className="flex items-center gap-3 py-3 border-b last:border-b-0">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.ok ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-500"}`}>
                  {item.ok ? <CheckCircle size={16} /> : <XCircle size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.meta}</p>
                </div>
                <Badge variant={item.ok ? "default" : "destructive"} className={item.ok ? "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10 shrink-0" : "shrink-0"}>
                  {item.ok ? <><Check size={10} className="mr-0.5" /> OK</> : "Échec"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
