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
  Upload, FileUp, FolderOpen, Info, FileSpreadsheet, File, Rows3,
  ArrowRightLeft, ArrowRight, Database, X, Brain, Loader2,
  CheckCircle, Check, XCircle, History,
} from "lucide-react";

const previewRows = [
  { id: 1, date: "2025-06-16", nb: "328", plat: "Boeuf bourguignon", gasp: "12.4", temp: "22°C" },
  { id: 2, date: "2025-06-17", nb: "345", plat: "Poulet rôti", gasp: "8.7", temp: "24°C" },
  { id: 3, date: "2025-06-18", nb: "312", plat: "Saumon grillé", gasp: "15.2", temp: "19°C" },
  { id: 4, date: "2025-06-19", nb: "389", plat: "Lasagnes végé", gasp: "6.1", temp: "21°C" },
  { id: 5, date: "2025-06-20", nb: "276", plat: "Salade composée", gasp: "18.9", temp: "26°C" },
];

const mappings = [
  { csv: "date", bdd: "date_service" },
  { csv: "nb_repas", bdd: "nombre_repas" },
  { csv: "plat_principal", bdd: "menu_plat" },
  { csv: "gaspillage_kg", bdd: "gaspillage_total" },
  { csv: "temperature", bdd: "meteo_temp" },
];

const historyItems = [
  { name: "historique_repas_mai_2025.csv", meta: "Importé le 01/06/2025 à 09:14 par Marie Thomas", rows: "2 340", ok: true },
  { name: "données_avril_2025_complet.csv", meta: "Importé le 02/05/2025 à 14:32 par Marie Thomas", rows: "1 890", ok: true },
  { name: "export_erp_mars.csv", meta: "Importé le 01/04/2025 — Erreur : colonnes manquantes", rows: "—", ok: false },
  { name: "historique_repas_mars_2025.csv", meta: "Importé le 01/04/2025 à 08:47 par Marie Thomas", rows: "2 108", ok: true },
];

const importSteps = [
  { p: 15, t: "Validation du schéma...", s: "Vérification des colonnes et types..." },
  { p: 35, t: "Insertion dans la base de données...", s: "438 / 1 247 lignes insérées..." },
  { p: 65, t: "Insertion dans la base de données...", s: "812 / 1 247 lignes insérées..." },
  { p: 85, t: "Mise à jour du modèle de prédiction...", s: "Ré-entraînement en cours..." },
  { p: 95, t: "Finalisation...", s: "Calcul des nouvelles prévisions..." },
  { p: 100, t: "Import terminé !", s: "1 247 lignes importées avec succès." },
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
    setFileSize((kb > 1024 ? (kb / 1024).toFixed(1) + " Mo" : kb.toFixed(1) + " Ko") + " · CSV · UTF-8");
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
    setProgressText("Analyse du fichier...");
    setProgressStatus("Lecture des données en cours...");
    let i = 0;
    function nextStep() {
      if (i >= importSteps.length) {
        setTimeout(() => { setImporting(false); setShowPreview(false); setShowSuccess(true); }, 600);
        return;
      }
      const step = importSteps[i];
      setProgressPct(step.p);
      setProgressText(step.t);
      setProgressStatus(step.s);
      i++;
      setTimeout(nextStep, 800 + Math.random() * 400);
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
      <Topbar title="Base de Données" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <main className="p-6 space-y-6 min-w-0">
        {/* Success Banner */}
        {showSuccess && (
          <Card className="border-emerald-500/20 bg-emerald-500/5">
            <CardContent className="p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/12 flex items-center justify-center text-emerald-600 shrink-0">
                <CheckCircle size={22} />
              </div>
              <div>
                <p className="font-bold text-[15px] text-emerald-800">Import réussi !</p>
                <p className="text-[13px] text-muted-foreground">1 247 lignes importées — Le modèle de prédiction a été mis à jour.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Import Card */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2.5">
              <Upload size={18} className="text-primary" /> Importer un fichier CSV
            </CardTitle>
            <Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10">Alimenter la BDD & le modèle IA</Badge>
          </CardHeader>
          <CardContent>
            {/* Drop zone */}
            <div
              className={`border-2 border-dashed rounded-xl py-12 px-6 text-center transition-all cursor-pointer ${
                dragOver ? "border-primary bg-primary/5 shadow-[0_0_0_4px_rgba(34,197,94,0.1)]" : "border-border hover:border-primary hover:bg-primary/5"
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e: React.DragEvent) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") fileInputRef.current?.click(); }}
            >
              <div className="w-16 h-16 rounded-xl bg-primary/8 text-primary flex items-center justify-center mx-auto mb-5">
                <FileUp size={28} />
              </div>
              <p className="font-bold text-[17px] mb-2">Glissez-déposez votre fichier CSV ici</p>
              <p className="text-sm text-muted-foreground mb-5">ou cliquez pour <strong className="text-primary">parcourir</strong> vos fichiers</p>
              <Button onClick={(e: React.MouseEvent) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                <FolderOpen size={16} className="mr-1.5" /> Choisir un fichier
              </Button>
              <p className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <Info size={12} /> Formats acceptés : .csv · Taille max : 50 Mo · Encodage : UTF-8
              </p>
              <input ref={fileInputRef} type="file" className="hidden" accept=".csv" onChange={(e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
            </div>

            {/* Progress */}
            {importing && (
              <div className="pt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">{progressText}</span>
                  <span className="font-bold text-sm text-primary">{progressPct}%</span>
                </div>
                <Progress value={progressPct} className="h-2" />
                <p className="mt-2.5 text-[13px] text-muted-foreground flex items-center gap-1.5">
                  {progressPct >= 100 ? <CheckCircle size={14} className="text-primary" /> : <Loader2 size={14} className="animate-spin" />}
                  {progressStatus}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Preview */}
        {showPreview && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* File Info + Mapping */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2.5">
                  <FileSpreadsheet size={18} className="text-blue-500" /> Fichier chargé
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-lg border bg-muted">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><File size={12} /> Fichier</p>
                    <p className="font-bold text-[15px]">{fileName || "—"}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{fileSize || "—"}</p>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1.5"><Rows3 size={12} /> Lignes</p>
                    <p className="font-bold text-xl">1 247</p>
                    <p className="text-xs text-muted-foreground mt-0.5">5 colonnes détectées</p>
                  </div>
                </div>

                <div>
                  <p className="font-bold text-[15px] mb-4 flex items-center gap-2">
                    <ArrowRightLeft size={16} className="text-primary" /> Mapping des colonnes
                  </p>
                  {mappings.map((m) => (
                    <div key={m.csv} className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center mb-2.5">
                      <div className="px-3.5 py-2.5 bg-muted rounded-lg text-[13px] font-semibold flex items-center gap-2 border">
                        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 text-[10px]">CSV</Badge>{m.csv}
                      </div>
                      <ArrowRight size={16} className="text-muted-foreground" />
                      <div className="px-3.5 py-2.5 bg-emerald-500/5 border border-emerald-500/20 rounded-lg text-[13px] font-semibold text-emerald-800 flex items-center gap-2">
                        <Badge className="bg-emerald-500/15 text-emerald-700 text-[10px] hover:bg-emerald-500/15">BDD</Badge>{m.bdd}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-5 border-t">
                  <Button onClick={simulateImport}><Database size={16} className="mr-1.5" /> Lancer l&apos;import</Button>
                  <Button variant="outline" onClick={reset}><X size={16} className="mr-1.5" /> Annuler</Button>
                  <p className="ml-auto text-xs text-muted-foreground flex items-center gap-1.5">
                    <Brain size={14} className="text-primary" /> Le modèle IA sera ré-entraîné après l&apos;import
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Preview Table */}
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2.5">
                  <FileSpreadsheet size={18} className="text-amber-500" /> Aperçu des données
                </CardTitle>
                <Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10">5 premières lignes</Badge>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {["#", "Date", "Nb Repas", "Plat Principal", "Gasp. (kg)", "Temp."].map((h) => (
                        <TableHead key={h} className="text-[11px] uppercase tracking-wider">{h}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {previewRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-semibold text-muted-foreground text-[11px]">{row.id}</TableCell>
                        <TableCell className="text-sm">{row.date}</TableCell>
                        <TableCell className="text-sm font-bold">{row.nb}</TableCell>
                        <TableCell className="text-sm">{row.plat}</TableCell>
                        <TableCell className="text-sm">{row.gasp}</TableCell>
                        <TableCell className="text-sm">{row.temp}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="px-4 py-3 bg-muted text-xs text-muted-foreground flex items-center justify-between border-t">
                  <span>Affichage de 5 lignes sur <strong className="text-foreground">1 247</strong></span>
                  <span className="flex items-center gap-1"><CheckCircle size={12} className="text-primary" /> Données valides</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* History */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2.5">
              <History size={18} className="text-muted-foreground" /> Historique des imports
            </CardTitle>
          </CardHeader>
          <CardContent>
            {historyItems.map((item) => (
              <div key={item.name} className="flex items-center gap-3.5 py-3.5 border-b last:border-b-0">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.ok ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-500"}`}>
                  {item.ok ? <CheckCircle size={18} /> : <XCircle size={18} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.meta}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-base">{item.rows}</p>
                  <p className="text-[11px] text-muted-foreground">lignes</p>
                </div>
                <Badge variant={item.ok ? "default" : "destructive"} className={item.ok ? "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10" : ""}>
                  {item.ok ? <><Check size={10} className="mr-0.5" /> Succès</> : <><X size={10} className="mr-0.5" /> Échoué</>}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
