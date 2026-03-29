"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Topbar } from "@/components/topbar";
import {
  UserPlus, ChevronDown, X, Check, Shield, Eye, Upload,
  Brain, Users, Settings, Trash2, Mail, Clock, Search,
  AlertTriangle, Copy, CheckCircle,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════ */
type Role = "admin" | "predictor" | "reader";
type Status = "active" | "pending";

interface Member {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: Status;
  joinedAt: string;
}

/* ═══════════════════════════════════════════════════════
   CONSTANTS — Charte SmartCanteen
   ═══════════════════════════════════════════════════════ */
const ROLE_META: Record<Role, { label: string; color: string; bg: string; border: string; desc: string }> = {
  admin: {
    label: "Admin",
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
    desc: "Accès complet : données, uploads, prédictions, membres et paramètres.",
  },
  predictor: {
    label: "Prédicateur",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    desc: "Peut voir les données et lancer des prédictions IA. Pas d'upload ni de gestion.",
  },
  reader: {
    label: "Lecteur",
    color: "text-slate-600",
    bg: "bg-slate-100",
    border: "border-slate-200",
    desc: "Lecture seule : peut consulter les données et les résultats de prédiction.",
  },
};

const PERMISSIONS = [
  { key: "view", label: "Voir les données", icon: Eye },
  { key: "upload", label: "Upload de données", icon: Upload },
  { key: "predict", label: "Lancer des prédictions", icon: Brain },
  { key: "members", label: "Gérer les membres", icon: Users },
  { key: "settings", label: "Paramètres", icon: Settings },
] as const;

const PERM_MATRIX: Record<Role, Record<string, boolean>> = {
  admin:     { view: true, upload: true, predict: true, members: true, settings: true },
  predictor: { view: true, upload: false, predict: true, members: false, settings: false },
  reader:    { view: true, upload: false, predict: false, members: false, settings: false },
};

const INITIAL_MEMBERS: Member[] = [
  { id: 1, name: "Thomas Dubois", email: "thomas@company.com", role: "admin", status: "active", joinedAt: "2024-01-15" },
  { id: 2, name: "Léa Bernard", email: "lea@company.com", role: "predictor", status: "active", joinedAt: "2024-02-20" },
  { id: 3, name: "Marc Petit", email: "marc@company.com", role: "reader", status: "active", joinedAt: "2024-03-05" },
  { id: 4, name: "Julie Moreau", email: "julie@company.com", role: "reader", status: "pending", joinedAt: "2024-03-28" },
  { id: 5, name: "Antoine Leroy", email: "antoine@company.com", role: "predictor", status: "pending", joinedAt: "2024-03-27" },
];

/** Utilisateur connecté (mock) — le sélecteur simule un autre rôle pour les guards UI */
const CURRENT_USER: { name: string; email: string; role: Role } = {
  name: "Sophie Martin",
  email: "sophie@company.com",
  role: "admin",
};

/* ═══════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════ */
function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = [
  "from-emerald-500 to-emerald-700",
  "from-blue-500 to-blue-700",
  "from-purple-500 to-purple-700",
  "from-amber-500 to-amber-700",
  "from-rose-500 to-rose-700",
  "from-cyan-500 to-cyan-700",
  "from-indigo-500 to-indigo-700",
];

function avatarGradient(id: number) {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function isValidEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

/* ═══════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════ */

/** Role badge */
function RoleBadge({ role }: { role: Role }) {
  const m = ROLE_META[role];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${m.bg} ${m.color} ${m.border}`}>
      <Shield size={11} /> {m.label}
    </span>
  );
}

/** Status badge */
function StatusBadge({ status }: { status: Status }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Actif
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
      <Clock size={10} /> En attente
    </span>
  );
}

/** Inline role dropdown (Notion-style) */
function RoleDropdown({ current, onChange, disabled }: { current: Role; onChange: (r: Role) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (disabled) return <RoleBadge role={current} />;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity duration-200"
      >
        <RoleBadge role={current} />
        <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-xl border border-slate-200 shadow-lg z-50 py-1 animate-in fade-in slide-in-from-top-1 duration-150">
          {(Object.keys(ROLE_META) as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              className={`w-full text-left px-3 py-2.5 flex items-start gap-3 transition-colors duration-150 cursor-pointer ${
                r === current ? "bg-slate-50" : "hover:bg-slate-50"
              }`}
              onClick={() => { onChange(r); setOpen(false); }}
            >
              <div className="pt-0.5"><RoleBadge role={r} /></div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-slate-500 leading-snug">{ROLE_META[r].desc}</p>
              </div>
              {r === current && <Check size={16} className="text-emerald-500 shrink-0 mt-0.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Delete confirmation inline */
function DeleteConfirm({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="flex items-center gap-2 animate-in fade-in duration-200">
      <AlertTriangle size={14} className="text-red-500 shrink-0" />
      <span className="text-[13px] text-slate-600">Révoquer <strong>{name}</strong> ?</span>
      <button
        type="button"
        onClick={onConfirm}
        className="px-2.5 py-1 text-xs font-semibold bg-red-500 text-white rounded-lg cursor-pointer hover:bg-red-600 transition-colors duration-200"
      >
        Confirmer
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg cursor-pointer hover:bg-slate-200 transition-colors duration-200"
      >
        Annuler
      </button>
    </div>
  );
}

/** Permission matrix */
function PermissionsMatrix() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="font-[var(--font-sora)] font-bold text-[15px] text-slate-900">Matrice des permissions</h3>
        <p className="text-[13px] text-slate-500 mt-0.5">Récapitulatif des accès par rôle</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50">
              <th className="text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-5 py-3">Permission</th>
              {(Object.keys(ROLE_META) as Role[]).map((r) => (
                <th key={r} className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-4 py-3">
                  <RoleBadge role={r} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((perm) => {
              const Icon = perm.icon;
              return (
                <tr key={perm.key} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors duration-150">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <Icon size={15} className="text-slate-400" /> {perm.label}
                    </span>
                  </td>
                  {(Object.keys(ROLE_META) as Role[]).map((r) => (
                    <td key={r} className="text-center px-4 py-3">
                      {PERM_MATRIX[r][perm.key] ? (
                        <span className="inline-flex w-6 h-6 rounded-full bg-emerald-50 items-center justify-center">
                          <Check size={14} className="text-emerald-600" />
                        </span>
                      ) : (
                        <span className="inline-flex w-6 h-6 rounded-full bg-red-50 items-center justify-center">
                          <X size={14} className="text-red-400" />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Invite Modal */
function InviteModal({
  onClose,
  onInvite,
  inviterName,
}: {
  onClose: () => void;
  onInvite: (emails: string[], role: Role) => void;
  inviterName: string;
}) {
  const [emailInput, setEmailInput] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role>("reader");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const addEmail = useCallback(() => {
    const trimmed = emailInput.trim().toLowerCase();
    if (!trimmed) return;
    if (!isValidEmail(trimmed)) { setError("Email invalide"); return; }
    if (emails.includes(trimmed)) { setError("Email déjà ajouté"); return; }
    setEmails((prev) => [...prev, trimmed]);
    setEmailInput("");
    setError("");
  }, [emailInput, emails]);

  const removeEmail = (e: string) => setEmails((prev) => prev.filter((x) => x !== e));

  const handleSubmit = () => {
    if (emails.length === 0) {
      if (emailInput.trim() && isValidEmail(emailInput.trim())) {
        onInvite([emailInput.trim().toLowerCase()], selectedRole);
      } else {
        setError("Ajoutez au moins un email valide");
        return;
      }
    } else {
      onInvite(emails, selectedRole);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-[var(--font-sora)] font-bold text-lg text-slate-900">Inviter des membres</h2>
            <p className="text-[13px] text-slate-500 mt-0.5">Ajoutez des collaborateurs à votre espace</p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors duration-200 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Email input */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Adresses email</label>
            <div className="flex flex-wrap items-center gap-1.5 p-2 border border-slate-200 rounded-xl bg-white focus-within:border-[#22C55E] focus-within:ring-2 focus-within:ring-[#22C55E]/20 transition-all duration-200 min-h-[44px]">
              {emails.map((e) => (
                <span key={e} className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[13px] font-medium">
                  <Mail size={12} className="text-slate-400" />
                  {e}
                  <button type="button" onClick={() => removeEmail(e)} className="ml-0.5 text-slate-400 hover:text-red-500 cursor-pointer transition-colors">
                    <X size={12} />
                  </button>
                </span>
              ))}
              <input
                ref={inputRef}
                type="email"
                className="flex-1 min-w-[180px] text-sm text-slate-700 placeholder:text-slate-400 outline-none bg-transparent py-1 px-1"
                placeholder={emails.length === 0 ? "Entrez un email et appuyez Entrée..." : "Ajouter un autre email..."}
                value={emailInput}
                onChange={(e) => { setEmailInput(e.target.value); setError(""); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEmail(); } }}
              />
            </div>
            {error && <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1"><AlertTriangle size={12} /> {error}</p>}
          </div>

          {/* Role selector */}
          <div>
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Rôle attribué</label>
            <div className="space-y-2">
              {(Object.keys(ROLE_META) as Role[]).map((r) => {
                const meta = ROLE_META[r];
                const selected = r === selectedRole;
                return (
                  <button
                    key={r}
                    type="button"
                    className={`w-full text-left p-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                      selected
                        ? "border-[#22C55E] bg-[#22C55E]/5"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                    onClick={() => setSelectedRole(r)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <RoleBadge role={r} />
                      </div>
                      {selected && (
                        <span className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-slate-500 mt-1.5 leading-snug">{meta.desc}</p>
                    {/* Mini permission list */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {PERMISSIONS.map((p) => {
                        const allowed = PERM_MATRIX[r][p.key];
                        return (
                          <span key={p.key} className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            allowed ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400 line-through"
                          }`}>
                            {allowed ? <Check size={10} /> : <X size={10} />} {p.label}
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview */}
          {(emails.length > 0 || isValidEmail(emailInput.trim())) && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex items-center gap-2 mb-2">
                <Mail size={14} className="text-slate-400" />
                <span className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">Aperçu de l&apos;invitation</span>
              </div>
              <div className="text-[13px] text-slate-600 leading-relaxed">
                <p className="mb-1">Bonjour,</p>
                <p className="mb-1">
                  <strong className="text-slate-800">{inviterName}</strong> vous invite à rejoindre l&apos;espace SmartCanteen en tant que{" "}
                  <span className={`font-semibold ${ROLE_META[selectedRole].color}`}>{ROLE_META[selectedRole].label}</span>.
                </p>
                <p className="text-slate-400 text-[12px] mt-2">
                  Sera envoyé à :{" "}
                  {emails.length > 0
                    ? emails.join(", ")
                    : emailInput.trim().toLowerCase()}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors duration-200 cursor-pointer">
            Annuler
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={emails.length === 0 && !emailInput.trim()}
            className="px-5 py-2.5 text-sm font-semibold bg-[#22C55E] text-white rounded-xl shadow-sm hover:bg-[#15803D] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer flex items-center gap-2"
          >
            <UserPlus size={16} />
            Envoyer {emails.length > 1 ? `les ${emails.length} invitations` : "l'invitation"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** UI Guard demo buttons */
function GuardDemo({ simulatedRole }: { simulatedRole: Role }) {
  const canUpload = PERM_MATRIX[simulatedRole].upload;
  const canPredict = PERM_MATRIX[simulatedRole].predict;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <h3 className="font-[var(--font-sora)] font-bold text-[15px] text-slate-900">Guards UI — Simulation</h3>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Rôle simulé : <RoleBadge role={simulatedRole} />
        </p>
      </div>
      <div className="p-5 flex flex-wrap gap-3">
        {/* View data — always allowed */}
        <button type="button" className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#22C55E] text-white shadow-sm hover:bg-[#15803D] transition-all duration-200 cursor-pointer flex items-center gap-2">
          <Eye size={16} /> Voir les données
        </button>

        {/* Upload */}
        <div className="relative group">
          <button
            type="button"
            disabled={!canUpload}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 ${
              canUpload
                ? "bg-blue-500 text-white hover:bg-blue-600 cursor-pointer shadow-sm"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Upload size={16} /> Upload de données
          </button>
          {!canUpload && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              {simulatedRole === "reader" ? "Les lecteurs ne peuvent pas uploader de données" : "Les prédicateurs ne peuvent pas uploader de données"}
              <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-800" />
            </div>
          )}
        </div>

        {/* Predict */}
        <div className="relative group">
          <button
            type="button"
            disabled={!canPredict}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 ${
              canPredict
                ? "bg-purple-500 text-white hover:bg-purple-600 cursor-pointer shadow-sm"
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Brain size={16} /> Lancer une prédiction
          </button>
          {!canPredict && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              Les lecteurs ne peuvent pas lancer de prédictions
              <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-slate-800" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════ */
export default function AccessManagementPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [showInvite, setShowInvite] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [simulatedRole, setSimulatedRole] = useState<Role>("admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const nextId = useRef(6);

  const q = searchQuery.toLowerCase().trim();
  const match = (m: Member) =>
    !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  const activeMembers = members.filter((m) => m.status === "active" && match(m));
  const pendingMembers = members.filter((m) => m.status === "pending" && match(m));

  const handleRoleChange = useCallback((id: number, role: Role) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  }, []);

  const handleDelete = useCallback((id: number) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setDeletingId(null);
  }, []);

  const handleInvite = useCallback((emails: string[], role: Role) => {
    const newMembers = emails.map((email) => ({
      id: nextId.current++,
      name: email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      role,
      status: "pending" as Status,
      joinedAt: new Date().toISOString().split("T")[0],
    }));
    setMembers((prev) => [...prev, ...newMembers]);
  }, []);

  const copyEmail = useCallback((id: number, email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const isAdmin = simulatedRole === "admin";

  return (
    <>
      <Topbar
        title="Gestion des accès"
        breadcrumb={[
          { label: "Dashboard", href: "/" },
          { label: "Paramètres", href: "/settings/access" },
        ]}
      />
      <main className="flex-1 bg-[#F8FAFC] min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarGradient(0)} flex items-center justify-center text-white text-xs font-bold shrink-0`}
              aria-hidden
            >
              {getInitials(CURRENT_USER.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{CURRENT_USER.name}</p>
              <p className="text-xs text-slate-500 truncate">{CURRENT_USER.email}</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-sm"
              role="group"
              aria-label="Simuler le rôle connecté"
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-2 hidden sm:inline">Rôle</span>
              {(Object.keys(ROLE_META) as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSimulatedRole(r)}
                  className={`flex-1 sm:flex-none px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                    simulatedRole === r
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {ROLE_META[r].label}
                </button>
              ))}
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowInvite(true)}
                className="px-4 py-2.5 text-sm font-semibold bg-[#22C55E] text-white rounded-xl shadow-sm hover:bg-[#15803D] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
              >
                <UserPlus size={16} /> Inviter un membre
              </button>
            )}
          </div>
          </div>
          {/* Guards Demo */}
          <GuardDemo simulatedRole={simulatedRole} />

          {/* Permissions Matrix */}
          <PermissionsMatrix />

          {/* Members List */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-[var(--font-sora)] font-bold text-[15px] text-slate-900">Membres ({members.length})</h3>
              <p className="text-[13px] text-slate-500 mt-0.5">{activeMembers.length + pendingMembers.length} résultat{activeMembers.length + pendingMembers.length > 1 ? "s" : ""}</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-xl bg-white focus-within:border-[#22C55E] focus-within:ring-2 focus-within:ring-[#22C55E]/20 transition-all duration-200 w-64">
              <Search size={16} className="text-slate-400 shrink-0" />
              <input
                type="text"
                className="flex-1 text-sm text-slate-700 placeholder:text-slate-400 outline-none bg-transparent"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Active members */}
          {activeMembers.length > 0 && (
            <div>
              <div className="px-5 py-2 bg-slate-50 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Membres actifs · {activeMembers.length}</span>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider hidden md:inline">Invité le</span>
              </div>
              {activeMembers.map((m) => (
                <div
                  key={m.id}
                  className="px-5 py-3.5 flex items-center gap-4 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors duration-150 group"
                >
                  {/* Avatar */}
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGradient(m.id)} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                    {getInitials(m.name)}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{m.name}</p>
                    <button
                      type="button"
                      className="text-[13px] text-slate-500 truncate flex items-center gap-1 hover:text-[#22C55E] transition-colors duration-200 cursor-pointer"
                      onClick={() => copyEmail(m.id, m.email)}
                    >
                      {m.email}
                      {copiedId === m.id ? <CheckCircle size={12} className="text-emerald-500" /> : <Copy size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
                    </button>
                  </div>
                  {/* Role */}
                  <RoleDropdown current={m.role} onChange={(r) => handleRoleChange(m.id, r)} disabled={!isAdmin} />
                  {/* Status */}
                  <StatusBadge status={m.status} />
                  {/* Date */}
                  <span className="text-[12px] text-slate-400 w-32 text-right shrink-0 hidden md:block" title="Date d&apos;invitation">
                    {formatDate(m.joinedAt)}
                  </span>
                  {/* Actions */}
                  <div className="w-24 flex justify-end shrink-0">
                    {deletingId === m.id ? (
                      <DeleteConfirm name={m.name} onConfirm={() => handleDelete(m.id)} onCancel={() => setDeletingId(null)} />
                    ) : (
                      isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeletingId(m.id)}
                          className="p-1.5 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all duration-200 cursor-pointer"
                          title="Révoquer l'accès"
                        >
                          <Trash2 size={15} />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pending members */}
          {pendingMembers.length > 0 && (
            <div>
              <div className="px-5 py-2 bg-amber-50/50 border-y border-amber-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 flex items-center gap-1">
                  <Clock size={12} /> Invitations en attente · {pendingMembers.length}
                </span>
                <span className="text-[10px] font-medium text-amber-600/80 uppercase tracking-wider hidden md:inline">Invité le</span>
              </div>
              {pendingMembers.map((m) => (
                <div
                  key={m.id}
                  className="px-5 py-3.5 flex items-center gap-4 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors duration-150 group"
                >
                  {/* Avatar */}
                  <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarGradient(m.id)} flex items-center justify-center text-white text-xs font-bold shrink-0 opacity-60`}>
                    {getInitials(m.name)}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 truncate">{m.name}</p>
                    <p className="text-[13px] text-slate-400 truncate">{m.email}</p>
                  </div>
                  {/* Role */}
                  <RoleDropdown current={m.role} onChange={(r) => handleRoleChange(m.id, r)} disabled={!isAdmin} />
                  {/* Status */}
                  <StatusBadge status={m.status} />
                  {/* Date */}
                  <span className="text-[12px] text-slate-400 w-32 text-right shrink-0 hidden md:block" title="Date d&apos;invitation">
                    {formatDate(m.joinedAt)}
                  </span>
                  {/* Actions */}
                  <div className="w-24 flex justify-end shrink-0">
                    {deletingId === m.id ? (
                      <DeleteConfirm name={m.name} onConfirm={() => handleDelete(m.id)} onCancel={() => setDeletingId(null)} />
                    ) : (
                      isAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeletingId(m.id)}
                          className="p-1.5 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 transition-all duration-200 cursor-pointer"
                          title="Révoquer l'invitation"
                        >
                          <Trash2 size={15} />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeMembers.length === 0 && pendingMembers.length === 0 && (
            <div className="px-5 py-12 text-center text-slate-400">
              <Users size={32} className="mx-auto mb-3 text-slate-300" />
              <p className="text-sm">Aucun membre trouvé</p>
            </div>
          )}
          </div>
        </div>
      </main>

      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onInvite={handleInvite}
          inviterName={CURRENT_USER.name}
        />
      )}
    </>
  );
}
