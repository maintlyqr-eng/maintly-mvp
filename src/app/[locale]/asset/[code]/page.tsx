"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getGeo } from "@/lib/geoClient";
// /login and /register are both migrated now (rollout page #5/#6), and
// every router.push() call on this page targets one of those two — so
// this can safely use next-intl's locale-aware router instead of
// next/navigation's plain one, keeping the visitor's language across the
// redirect. useParams still comes from next/navigation (no i18n-aware
// equivalent needed for reading the route's own [code] param).
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  ShieldCheck, Calendar, Gauge, Wrench, CheckCircle2, MapPin,
  Hash, Fuel, AlertCircle, ChevronDown, ChevronUp, UserCircle2,
  Plus, BookMarked, LogIn, X, ChevronRight, MessageCircle, Send,
  QrCode, UserPlus, Flag, AlertTriangle
} from "lucide-react";
import { findKmRegressions } from "@/lib/kmConsistency";
import { supabase } from "@/lib/supabase";
import { demoNoteKey } from "@/lib/demoNotes";
import { setFunnelSource, trackFunnel, watchDemo } from "@/lib/funnel";
import { formatDateDMY } from "@/lib/date";
import { getUnitLabel, getUnitShort, formatUnitValue } from "@/lib/units";
import { fetchMechanicPublicProfiles } from "@/lib/mechanicPublicProfile";
import DemoFeedback from "@/components/DemoFeedback";
import NewAssetModal from "@/components/NewAssetModal";
import ReportIssueModalIntl from "@/components/ReportIssueModalIntl";

const assetTypeImg: Record<string, string> = {
  automotive: "/images/car.png",
  motorcycle: "/images/moto.png",
  generator:  "/images/generador.png",
  machinery:  "/images/excavator.png",
  marine:     "/images/barco.png",
  aviation:   "/images/avion.png",
};

const typeColors: Record<string, { bg: string; text: string }> = {
  "Oil Change":    { bg: "bg-amber-100",  text: "text-amber-700" },
  Service:         { bg: "bg-blue-100",   text: "text-blue-700" },
  Repair:          { bg: "bg-red-100",    text: "text-red-700" },
  Inspection:      { bg: "bg-purple-100", text: "text-purple-700" },
  "Filter Change": { bg: "bg-green-100",  text: "text-green-700" },
  "Tire Change":   { bg: "bg-cyan-100",   text: "text-cyan-700" },
  "Brake Service": { bg: "bg-orange-100", text: "text-orange-700" },
};

// service_records.service_type is stored as one of these exact English
// strings in the database (also used above as the typeColors lookup key,
// and shown identically on not-yet-migrated pages like /dashboard/services
// and the printable report) — translating the stored value itself would be
// a much bigger, riskier change. Instead this maps each stored value to a
// ServiceTypes translation key, so the *display* label is localized while
// what actually gets written to the database (and read by every other page
// that isn't migrated yet) never changes.
const SERVICE_TYPES = ["Oil Change", "Service", "Repair", "Inspection", "Filter Change", "Tire Change", "Brake Service", "Other"];
const SERVICE_TYPE_KEYS: Record<string, string> = {
  "Oil Change": "oilChange",
  "Service": "service",
  "Repair": "repair",
  "Inspection": "inspection",
  "Filter Change": "filterChange",
  "Tire Change": "tireChange",
  "Brake Service": "brakeService",
  "Other": "other",
};

// Mirrors MAINTLER_ROLES in src/components/ProfessionVerificationForm.tsx —
// see maintlerRoleLabel() below for why this exists.
const MAINTLER_ROLE_KEYS: Record<string, string> = {
  "Owner": "owner",
  "Mechanic": "mechanic",
  "Electrician": "electrician",
  "HVAC Technician": "hvacTechnician",
  "Fleet Manager": "fleetManager",
  "Business": "business",
  "Inspector": "inspector",
};

// Fixed code for the public homepage demo asset ("Demo Generator"). Its
// public page is read-only for everyone: no adding services, no joining a
// workshop, no contacting a mechanic — it's just a live example.
const DEMO_ASSET_CODE = "demogen001";

type AssetData = {
  id: string; asset_type: string; brand: string | null; model: string | null;
  nickname: string | null; vin_serial: string | null; year: number | null;
  plate: string | null; fuel_type: string | null; location: string | null;
  created_by: string | null;
};
type MechanicInfo = { name: string; verified?: boolean | null; profession?: string | null };
type ServiceRecord = {
  id: string; service_date: string; service_type: string;
  km_hours: number | null; notes: string | null; created_at: string;
  mechanics: MechanicInfo | MechanicInfo[] | null;
};

function formatDate(dateStr: string) {
  return formatDateDMY(dateStr);
}
function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function AssetPublicPage() {
  const params   = useParams();
  const router   = useRouter();
  const code     = params?.code as string;
  const isDemo   = code === DEMO_ASSET_CODE;

  const t = useTranslations("AssetPage");
  const tDemoNotes = useTranslations("DemoNotes");
  const tServiceTypes = useTranslations("ServiceTypes");
  const tAssetTypes = useTranslations("AssetTypes");
  const tMaintlerRoles = useTranslations("MaintlerRoles");

  function serviceTypeLabel(value: string) {
    const key = SERVICE_TYPE_KEYS[value];
    return key ? tServiceTypes(key) : value;
  }

  // mechanics.profession is free-typed into a form, but from a fixed picker
  // (MAINTLER_ROLES in ProfessionVerificationForm.tsx: Owner, Mechanic,
  // Electrician, HVAC Technician, Fleet Manager, Business, Inspector) — not
  // open free text. Same treatment as service types: translate the display
  // label, fall back to the raw stored value for anything that doesn't
  // match (a role added to that list later, before this map catches up).
  function maintlerRoleLabel(value: string) {
    const key = MAINTLER_ROLE_KEYS[value];
    return key ? tMaintlerRoles(key) : value;
  }

  // Asset data
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  // A code that exists in qr_codes but has no asset_id yet — a blank code
  // printed ahead of time and stuck on equipment, or requested from
  // /dashboard/qr-codes but not assigned yet. Distinct from notFound
  // (which means the code doesn't exist in our system at all).
  const [isBlank, setIsBlank]   = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [asset, setAsset]       = useState<AssetData | null>(null);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Auth
  const [mechanicId, setMechanicId]     = useState<string | null>(null);
  const [mechanicName, setMechanicName] = useState("");
  const [isLoggedIn, setIsLoggedIn]     = useState(false);

  // Workshop
  const [inWorkshop, setInWorkshop]         = useState(false);
  const [addingWorkshop, setAddingWorkshop] = useState(false);
  const [workshopDone, setWorkshopDone]     = useState(false);

  // Contact the Maintler
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSent, setContactSent] = useState(false);

  // Add Service form
  // Report an issue to MaintlyQR (item 6 del pedido de Facu: "Reportes y
  // moderación") — a separate, lightweight concern from the "contact the
  // Maintler" form above: this goes to the admin panel's new "Reportes y
  // Moderación" section, not to the mechanic.
  const [showReportModal, setShowReportModal] = useState(false);

  const [showServiceForm, setShowServiceForm] = useState(false);
  // Demo: el visitante puede cargar un servicio de prueba sin cuenta. Vive
  // solo en su pantalla; nunca se guarda.
  const [demoTried, setDemoTried] = useState(false);
  const [svcType, setSvcType]   = useState("Service");
  const [svcKm, setSvcKm]       = useState("");
  const [svcNotes, setSvcNotes] = useState("");
  const [savingSvc, setSavingSvc]   = useState(false);
  const [svcError, setSvcError]     = useState("");
  const minKmHours = services.length > 0
    ? services.reduce((max, s) => (s.km_hours != null && s.km_hours > max ? s.km_hours : max), 0)
    : null;
  // Marca de "km hacia atrás" (ver src/lib/kmConsistency.ts).
  const kmRegressions = findKmRegressions(services);

  // Load auth + asset
  useEffect(() => {
    if (!code) { setNotFound(true); setLoading(false); return; }

    let stopped = false;
    let stopWatch = () => {};

    async function init() {
      // Sesión (local) y QR a la vez: cada ida y vuelta a la base se nota
      // para quien escanea desde el otro lado del mundo.
      const [{ data: { session } }, { data: qrRow }] = await Promise.all([
        supabase.auth.getSession(),
        supabase.from("qr_codes").select("asset_id").eq("code", code).maybeSingle(),
      ]);
      if (session) {
        setIsLoggedIn(true);
        setMechanicId(session.user.id);
        supabase.from("mechanics").select("name").eq("id", session.user.id).maybeSingle().then(({ data: m }) => { if (m) setMechanicName(m.name); });
      }
      if (isDemo && !session && !stopped) { setFunnelSource("demo"); trackFunnel("demo_view"); stopWatch = watchDemo(); }

      if (!qrRow) { setNotFound(true); setLoading(false); return; }
      if (!qrRow.asset_id) {
        // Valid code, part of the MaintlyQR World, just not assigned yet.
        setIsBlank(true);
        getGeo().then((geo) => supabase.from("qr_scans").insert({ code, asset_id: null, country: geo.country, region: geo.region, city: geo.city })).then(({ error }) => {
          if (error) console.error("qr_scans insert failed", error);
        });
        setLoading(false);
        return;
      }

      const [{ data: assetData }] = await Promise.all([
        supabase
          .from("assets")
          .select("id, asset_type, brand, model, nickname, vin_serial, year, plate, fuel_type, location, created_by")
          .eq("id", qrRow.asset_id).is("deleted_at", null).maybeSingle(),
        loadServices(qrRow.asset_id),
      ]);
      if (!assetData) { setNotFound(true); setLoading(false); return; }

      setAsset(assetData as AssetData);

      // Log the scan for the admin Dashboard (fire-and-forget, never blocks the page).
      // Migración 060: país/ciudad del escaneo (por IP, best-effort).
      getGeo().then((geo) => supabase.from("qr_scans").insert({ code, asset_id: qrRow.asset_id, country: geo.country, region: geo.region, city: geo.city })).then(({ error }) => {
        if (error) console.error("qr_scans insert failed", error);
      });

      // Check if already in workshop
      if (session) {
        const { count } = await supabase.from("mechanic_assets")
          .select("*", { count: "exact", head: true })
          .eq("mechanic_id", session.user.id).eq("asset_id", qrRow.asset_id);
        if ((count ?? 0) > 0) { setInWorkshop(true); setWorkshopDone(true); }
      }

      setLoading(false);
    }

    init();
    return () => { stopped = true; stopWatch(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  async function loadServices(assetId: string) {
    const { data } = await supabase
      .from("service_records")
      .select("id, service_date, service_type, km_hours, notes, created_at, mechanic_id")
      .eq("asset_id", assetId)
      .is("deleted_at", null)
      .order("service_date", { ascending: false });
    const rows = (data as (ServiceRecord & { mechanic_id: string | null })[]) ?? [];

    // `mechanics` itself is locked to "read your own row only" — the name/
    // verified/profession shown here for OTHER mechanics comes from the
    // public-safe `mechanic_public_profile` view instead (see lib/mechanicPublicProfile.ts).
    // Los servicios se muestran ya; el nombre de quien los cargó se completa
    // apenas llega.
    setServices(rows.map((r) => ({ ...r, mechanics: null })));
    if (rows.some((r) => r.mechanic_id)) {
      fetchMechanicPublicProfiles(supabase, rows.map((r) => r.mechanic_id)).then((profiles) => {
        const byId = new Map(rows.map((r) => [r.id, r.mechanic_id]));
        setServices((prev) => prev.map((s) => { const m = byId.get(s.id); return m ? { ...s, mechanics: profiles.get(m) ?? null } : s; }));
      }).catch(() => {});
    }
    // 21/12/2026 (Facu): el servicio más reciente arranca abierto, para que
    // el detalle se vea sin tener que tocar nada.
    setExpandedId((prev) => prev ?? rows[0]?.id ?? null);
  }

  async function handleAddToWorkshop() {
    if (!isLoggedIn) { router.push(`/login?redirect=/asset/${code}`); return; }
    if (!asset || inWorkshop || addingWorkshop) return;
    setAddingWorkshop(true);
    const { error } = await supabase.from("mechanic_assets").upsert(
      { mechanic_id: mechanicId, asset_id: asset.id, qr_code: code },
      { onConflict: "mechanic_id,asset_id", ignoreDuplicates: true }
    );
    setAddingWorkshop(false);
    if (!error) { setInWorkshop(true); setWorkshopDone(true); }
  }

  function handleAddServiceClick() {
    if (!isLoggedIn) { router.push(`/login?redirect=/asset/${code}`); return; }
    setShowServiceForm(true);
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!isDemo && !isLoggedIn) { router.push(`/login?redirect=/asset/${code}`); return; }
    if (!asset || savingSvc) return;
    setSvcError("");

    if (svcKm && minKmHours != null && parseFloat(svcKm) < minKmHours) {
      setSvcError(t("kmTooLowError", { unit: getUnitLabel(asset.asset_type), value: minKmHours.toLocaleString() }));
      return;
    }

    if (isDemo) {
      const id = `demo-${Date.now()}`;
      setServices((prev) => [{
        id, service_date: todayStr(), service_type: svcType, km_hours: svcKm ? parseFloat(svcKm) : null,
        notes: svcNotes.trim() || null, created_at: new Date().toISOString(), mechanics: null,
      }, ...prev]);
      setExpandedId(id);
      setDemoTried(true);
      setShowServiceForm(false);
      setSvcType("Service"); setSvcKm(""); setSvcNotes("");
      trackFunnel("demo_try");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSavingSvc(true);
    const { error } = await supabase.from("service_records").insert({
      asset_id: asset.id,
      mechanic_id: mechanicId,
      service_date: todayStr(),
      service_type: svcType,
      km_hours: svcKm ? parseFloat(svcKm) : null,
      notes: svcNotes.trim() || null,
    });
    setSavingSvc(false);
    if (error) { setSvcError(t("saveError")); return; }

    // Also add to workshop if not already there
    if (!inWorkshop) {
      await supabase.from("mechanic_assets").upsert(
        { mechanic_id: mechanicId, asset_id: asset.id, qr_code: code },
        { onConflict: "mechanic_id,asset_id", ignoreDuplicates: true }
      );
      setInWorkshop(true); setWorkshopDone(true);
    }

    // Refresh services
    await loadServices(asset.id);
    setShowServiceForm(false);
    setSvcType("Service"); setSvcKm(""); setSvcNotes("");
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!asset || contactSaving) return;
    setContactError("");

    if (!contactName.trim() || !contactInfo.trim() || !contactMessage.trim()) {
      setContactError(t("contactFillAllError"));
      return;
    }
    if (!asset.created_by) {
      setContactError(t("contactNoMaintlerError"));
      return;
    }

    setContactSaving(true);
    const { error } = await supabase.from("messages").insert({
      asset_id: asset.id,
      mechanic_id: asset.created_by,
      sender_name: contactName.trim(),
      sender_contact: contactInfo.trim(),
      body: contactMessage.trim(),
    });
    setContactSaving(false);

    if (error) {
      // Migración 050: el trigger anti-spam rechaza con "rate_limited".
      setContactError(error.message?.includes("rate_limited") ? t("contactRateLimited") : t("contactSendError"));
      return;
    }
    setContactSent(true);
  }

  function closeContactForm() {
    setShowContactForm(false);
    setContactSent(false);
    setContactName(""); setContactInfo(""); setContactMessage(""); setContactError("");
  }

  // ── LOADING ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 text-[14px]">{t("loading")}</p>
      </div>
    );
  }

  // ── BLANK / UNASSIGNED CODE ──────────────────────────────────────────────
  if (isBlank) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mb-4">
          <QrCode size={28} className="text-red-500" />
        </div>
        <h1 className="text-[20px] font-black text-zinc-900 mb-2">{t("blankTitle")}</h1>
        <p className="text-[14px] text-zinc-500 max-w-xs mb-6">
          {isLoggedIn ? t("blankDescLoggedIn") : t("blankDescLoggedOut")}
        </p>

        {isLoggedIn ? (
          <button
            onClick={() => setShowAssignModal(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 active:scale-[0.98] transition-all text-white font-bold px-5 py-3 rounded-xl text-[13px] shadow-lg shadow-red-900/20"
          >
            <Plus size={15} /> {t("assignButton")}
          </button>
        ) : (
          <div className="flex flex-col gap-2 w-full max-w-[280px]">
            <button
              onClick={() => router.push(`/login?redirect=/asset/${code}`)}
              className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 active:scale-[0.98] transition-all text-white font-bold py-3 rounded-xl text-[13px] shadow-lg shadow-red-900/20"
            >
              <LogIn size={14} /> {t("loginToAssignButton")}
            </button>
            <button
              onClick={() => router.push(`/register?from=sticker&redirect=/asset/${code}`)}
              className="flex items-center justify-center gap-2 border border-zinc-200 hover:bg-zinc-50 transition-colors text-zinc-700 font-bold py-3 rounded-xl text-[13px] bg-white"
            >
              <UserPlus size={14} /> {t("createAccountButton")}
            </button>
          </div>
        )}

        <div className="mt-8 flex items-center gap-0">
          <Image src="/images/maintly-logo-full.png" alt="MaintlyQR" width={217} height={64} className="object-contain mt-2" />
        </div>

        {/* NewAssetModal is shared with three dashboard pages that aren't
            localized yet (see src/components/NewAssetModal.tsx), so it's
            intentionally left in English for now — adding useTranslations
            inside it would break on those still-unlocalized pages, which
            render outside any NextIntlClientProvider. Revisit once the
            dashboard itself is in scope for translation. */}
        {isLoggedIn && mechanicId && (
          <NewAssetModal
            open={showAssignModal}
            onClose={() => setShowAssignModal(false)}
            mechanicId={mechanicId}
            existingCode={code}
            onCreated={() => { setShowAssignModal(false); window.location.reload(); }}
          />
        )}
      </div>
    );
  }

  // ── NOT FOUND ──────────────────────────────────────────────────────────────
  if (notFound || !asset) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mb-4">
          <AlertCircle size={28} className="text-red-500" />
        </div>
        <h1 className="text-[20px] font-black text-zinc-900 mb-2">{t("notFoundTitle")}</h1>
        <p className="text-[14px] text-zinc-500 max-w-xs">{t("notFoundDesc")}</p>
        <div className="mt-8 flex items-center gap-0">
          <Image src="/images/maintly-logo-full.png" alt="MaintlyQR" width={217} height={64} className="object-contain mt-2" />
        </div>
      </div>
    );
  }

  const assetName = asset.nickname || [asset.brand, asset.model].filter(Boolean).join(" ") || t("defaultAssetName");
  const assetImg  = assetTypeImg[asset.asset_type] ?? "/images/car.png";
  const assetTypeDisplay = tAssetTypes(asset.asset_type);

  return (
    <div className={`min-h-screen bg-zinc-50 pb-32 ${isDemo ? "lg:pb-20" : ""}`}>

      {/* ── HEADER ── */}
      <div className="bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <a href="/" className="flex items-center">
          <Image src="/images/maintly-logo-full.png" alt="MaintlyQR" width={217} height={64} className="object-contain mt-2" />
        </a>
        <div className="flex items-center gap-3">
          {isDemo && (
            <div className="flex items-center gap-1.5 text-[11px] md:text-[14px] text-blue-600 font-bold bg-blue-50 border border-blue-200 px-2 md:px-4 py-1 md:py-2.5 rounded-lg md:rounded-xl">
              {t("liveExampleBadge")}
            </div>
          )}
          <a href={`/asset/${code}/report`} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 md:gap-2 bg-red-600 hover:bg-red-500 text-white text-[11px] md:text-[15px] font-bold px-3 md:px-6 py-1.5 md:py-3 rounded-lg md:rounded-xl shadow-sm transition-colors">
            📄 {t("reportButton")}
          </a>
          <div className="flex items-center gap-1.5 text-[11px] md:text-[14px] text-zinc-500 font-medium">
            <ShieldCheck size={13} className="text-red-500 md:w-4 md:h-4" />
            {t("verifiedLabel")}
          </div>
        </div>
      </div>

      {/* 21/12/2026 (Facu): en escritorio la página usa dos columnas (ficha a la
          izquierda, historial a la derecha) en vez de una columna angosta. En
          celular los envoltorios son "contents" y el orden visual es el de
          siempre gracias a las clases order-N. */}
      <div className={`max-w-lg lg:max-w-6xl mx-auto px-4 lg:px-8 py-6 ${isDemo ? "lg:pb-3" : ""} flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:items-start`}>

        <div className="contents lg:block lg:space-y-4 lg:sticky lg:top-28">

        {/* ── ASSET CARD ── */}
        <div className="order-1 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 px-5 py-5 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 overflow-hidden">
              <Image src={assetImg} alt={assetName} width={44} height={44} className="object-contain" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] lg:text-[13px] font-bold text-zinc-400 tracking-[0.15em] uppercase mb-0.5">
                {assetTypeDisplay}
              </p>
              <h1 className="text-[20px] lg:text-[28px] font-black text-white leading-tight truncate">{assetName}</h1>
              {asset.year && <p className="text-[12px] lg:text-[15px] text-zinc-400 mt-0.5">{asset.year}</p>}
            </div>
          </div>

          <div className="px-5 py-4 grid grid-cols-2 gap-3">
            {asset.vin_serial && (
              <div className="flex items-start gap-2">
                <Hash size={13} className="text-zinc-400 mt-0.5 shrink-0" />
                <div><p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide">{t("vinSerialLabel")}</p>
                  <p className="text-[12px] lg:text-[15px] font-mono text-zinc-700 font-semibold">{asset.vin_serial}</p></div>
              </div>
            )}
            {asset.plate && (
              <div className="flex items-start gap-2">
                <Hash size={13} className="text-zinc-400 mt-0.5 shrink-0" />
                <div><p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide">{t("plateLabel")}</p>
                  <p className="text-[12px] lg:text-[15px] font-mono text-zinc-700 font-semibold">{asset.plate}</p></div>
              </div>
            )}
            {asset.fuel_type && (
              <div className="flex items-start gap-2">
                <Fuel size={13} className="text-zinc-400 mt-0.5 shrink-0" />
                <div><p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide">{t("fuelLabel")}</p>
                  <p className="text-[12px] lg:text-[15px] text-zinc-700 font-semibold">{asset.fuel_type}</p></div>
              </div>
            )}
            {asset.location && (
              <div className="flex items-start gap-2">
                <MapPin size={13} className="text-zinc-400 mt-0.5 shrink-0" />
                <div><p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide">{t("locationLabel")}</p>
                  <p className="text-[12px] lg:text-[15px] text-zinc-700 font-semibold">{asset.location}</p></div>
              </div>
            )}
          </div>
        </div>

        {/* ── STATS ── */}
        <div className="order-2 grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-3 text-center">
            <p className="text-[22px] lg:text-[30px] font-black text-zinc-900">{services.length}</p>
            <p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide mt-0.5">{t("statServices")}</p>
          </div>
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-3 text-center">
            <p className="text-[22px] lg:text-[30px] font-black text-zinc-900">
              {services.length > 0 ? new Date(services[services.length - 1].service_date + "T00:00:00").getFullYear() : "—"}
            </p>
            <p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide mt-0.5">{t("statSince")}</p>
          </div>
          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-3 text-center">
            <p className="text-[22px] lg:text-[30px] font-black text-zinc-900">
              {services[0]?.km_hours != null ? services[0].km_hours.toLocaleString() : "—"}
            </p>
            <p className="text-[10px] lg:text-[12px] text-zinc-400 font-bold uppercase tracking-wide mt-0.5">{t("statLastReading")}</p>
          </div>
        </div>

        {/* ── FOOTER ── */}
        <div className="order-5 bg-white rounded-2xl border border-zinc-200 shadow-sm px-5 py-4 flex items-center gap-3">
          <ShieldCheck size={18} className="text-red-500 shrink-0" />
          <div>
            <p className="text-[12px] lg:text-[14px] font-bold text-zinc-800">{t("verifiedByMaintlyTitle")}</p>
            <p className="text-[11px] lg:text-[13px] text-zinc-500">{t("verifiedByMaintlyDesc")}</p>
          </div>
        </div>

        {/* En escritorio va en la columna izquierda, donde sobra lugar, para
            que el demo entre sin desplazarse; en el celular, debajo del
            historial (order). */}
        {isDemo && <DemoFeedback />}

        <p className={`order-6 ${isDemo ? "lg:hidden " : ""}text-center text-[10px] lg:text-[12px] text-zinc-400 pb-2`}>
          {t("poweredByPrefix")} <span className="font-bold text-zinc-600">MaintlyQR</span> · {t("poweredByTagline")}
        </p>

        {!isDemo && (
          <button
            onClick={() => setShowReportModal(true)}
            className="order-7 mx-auto flex items-center gap-1 text-[10px] lg:text-[12px] text-zinc-300 hover:text-red-500 transition-colors pb-4"
          >
            <Flag size={11} /> {t("reportIssueLink")}
          </button>
        )}

        </div>

        <div className="contents lg:block lg:space-y-4">

        {/* ── SERVICE HISTORY ── */}
        <div className="order-3 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
            <h2 className="text-[15px] lg:text-[20px] font-black text-zinc-900">{t("maintenanceHistoryTitle")}</h2>
            <span className="text-[11px] lg:text-[14px] font-bold text-zinc-400">{t("recordsCount", { count: services.length })}</span>
          </div>

          {services.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-zinc-100 bg-zinc-50 mb-3">
                <Wrench size={20} className="text-zinc-300" />
              </div>
              <p className="text-[13px] text-zinc-400">{t("noServicesYet")}</p>
              <p className="text-[12px] text-zinc-300 mt-1">{t("beFirstToLog")}</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {services.map((svc, idx) => {
                const tc = typeColors[svc.service_type] ?? { bg: "bg-zinc-100", text: "text-zinc-700" };
                const isExpanded = expandedId === svc.id;
                const isLatest   = idx === 0;
                return (
                  <div key={svc.id} className="px-5 py-4">
                    <button className="w-full text-left" onClick={() => setExpandedId(isExpanded ? null : svc.id)}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isLatest ? "bg-red-600" : "bg-zinc-100"}`}>
                          {isLatest ? <CheckCircle2 size={15} className="text-white" /> : <Wrench size={13} className="text-zinc-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[11px] lg:text-[14px] font-bold px-2 lg:px-3 py-[2px] lg:py-1 rounded-full ${tc.bg} ${tc.text}`}>{serviceTypeLabel(svc.service_type)}</span>
                            {isLatest && <span className="text-[10px] lg:text-[13px] font-bold text-red-600 bg-red-50 px-2 lg:px-3 py-[2px] lg:py-1 rounded-full">{t("latestBadge")}</span>}
                          </div>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="flex items-center gap-1 text-[11px] lg:text-[14px] text-zinc-500"><Calendar size={11} /> {formatDate(svc.service_date)}</span>
                            {svc.km_hours != null && <span className="flex items-center gap-1 text-[11px] lg:text-[14px] text-zinc-500"><Gauge size={11} /> {svc.km_hours.toLocaleString()} {getUnitShort(asset.asset_type)}</span>}
                            {svc.km_hours != null && kmRegressions.has(svc.id) && (
                              <span title={t("kmInconsistentHint")} className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-[1px] rounded-full">
                                <AlertTriangle size={9} /> {t("kmInconsistent")}
                              </span>
                            )}
                          </div>
                          {(() => {
                            const mech = Array.isArray(svc.mechanics) ? svc.mechanics[0] : svc.mechanics;
                            return mech?.name ? (
                              <div className="flex items-center gap-1.5 mt-1">
                                <UserCircle2 size={11} className="text-zinc-400 shrink-0" />
                                <span className="text-[11px] lg:text-[14px] text-zinc-500">{mech.name}</span>
                                {mech.verified ? (
                                  <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" /> {mech.profession ? t("professionMaintler", { profession: maintlerRoleLabel(mech.profession) }) : t("verifiedMaintlerFallback")}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-[10px] font-semibold text-zinc-400">
                                    <span className="w-1.5 h-1.5 rounded-full border border-zinc-300 shrink-0" /> {t("maintlerLabel")}
                                  </span>
                                )}
                              </div>
                            ) : null;
                          })()}
                        </div>
                        <div className="text-zinc-300 shrink-0">{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</div>
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="mt-3 ml-11 bg-zinc-50 rounded-xl px-4 py-3 border border-zinc-100">
                        {svc.notes
                          ? <><p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide mb-1">{t("notesLabel")}</p><p className="text-[13px] lg:text-[15px] text-zinc-700 leading-relaxed">{isDemo && demoNoteKey(svc.notes) ? tDemoNotes(demoNoteKey(svc.notes)!) : svc.notes}</p></>
                          : <p className="text-[12px] text-zinc-400 italic">{t("noNotesForService")}</p>
                        }
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── CONTACT THE MECHANIC ── */}
        {!isDemo && asset.created_by && asset.created_by !== mechanicId && (
          <div className="order-4 bg-white rounded-2xl border border-zinc-200 shadow-sm px-5 py-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <MessageCircle size={16} className="text-blue-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold text-zinc-800">{t("contactPromptQuestion", { type: assetTypeDisplay })}</p>
              <p className="text-[11px] text-zinc-400">{t("contactPromptDesc")}</p>
            </div>
            <button
              onClick={() => setShowContactForm(true)}
              className="shrink-0 text-[12px] font-bold text-blue-600 hover:text-blue-700 border border-blue-200 hover:bg-blue-50 px-3 py-2 rounded-xl transition-colors"
            >
              {t("messageButton")}
            </button>
          </div>
        )}

        </div>
      </div>

      {/* ══ STICKY ACTION BAR ══════════════════════════════════════════════════ */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200 shadow-[0_-4px_24px_rgba(0,0,0,0.08)]"
        style={{paddingBottom: 'max(env(safe-area-inset-bottom), 12px)'}}>

        {isDemo ? (
          <div className="max-w-lg lg:max-w-6xl mx-auto px-4 lg:px-8 pt-3 pb-1 text-center lg:text-left lg:flex lg:items-center lg:justify-between lg:gap-6">
            <p role="status" className={`text-[13px] lg:text-[14px] mb-2 lg:mb-0 ${demoTried ? "text-zinc-900 font-semibold" : "text-zinc-500"}`}>
              {demoTried ? t("demoTriedText") : t("demoBannerText")}
            </p>
            <div className="flex gap-2 lg:shrink-0">
            {!demoTried && (
              <button
                onClick={() => setShowServiceForm(true)}
                className="flex-1 lg:flex-none lg:px-6 py-3.5 rounded-2xl font-bold text-[14px] lg:text-[15px] border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-500 transition-colors"
              >
                {t("demoTryButton")}
              </button>
            )}
            <a
              href="/register?from=demo"
              onClick={() => trackFunnel("demo_cta")}
              className="flex-1 lg:flex-none lg:px-10 flex items-center justify-center gap-2 px-2 py-3.5 rounded-2xl font-bold text-[14px] lg:text-[15px] bg-red-600 hover:bg-red-500 text-white shadow-sm transition-all active:scale-[0.97]"
            >
              {t("demoCreateOwnButton")}
            </a>
            </div>
          </div>
        ) : isLoggedIn ? (
          <div className="max-w-lg mx-auto px-4 pt-3 pb-1 space-y-2">

            {/* Mechanic greeting */}
            <p className="text-[11px] text-zinc-400 font-medium text-center">
              {t("loggedInAsPrefix")} <span className="font-bold text-zinc-700">{mechanicName}</span>
            </p>

            <div className="flex gap-3">
              {/* Add to Workshop */}
              <button
                onClick={handleAddToWorkshop}
                disabled={workshopDone || addingWorkshop}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[13px] transition-all active:scale-[0.97] ${
                  workshopDone
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : "bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm"
                }`}
              >
                {addingWorkshop
                  ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  : workshopDone
                    ? <><CheckCircle2 size={15} /> {t("inWorkshopButton")}</>
                    : <><BookMarked size={15} /> {t("addToWorkshopButton")}</>
                }
              </button>

              {/* Add Service */}
              <button
                onClick={handleAddServiceClick}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[13px] bg-red-600 hover:bg-red-500 text-white shadow-sm transition-all active:scale-[0.97]"
              >
                <Plus size={15} /> {t("addServiceButton")}
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-lg mx-auto px-4 pt-3 pb-1">
            <p className="text-[11px] text-zinc-400 text-center mb-2">{t("loggedOutPrompt")}</p>
            <button
              onClick={() => router.push(`/login?redirect=/asset/${code}`)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-[14px] bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm transition-all active:scale-[0.97]"
            >
              <LogIn size={16} /> {t("loginAsMaintlerButton")}
              <ChevronRight size={15} className="opacity-60" />
            </button>
          </div>
        )}
      </div>

      {/* ══ ADD SERVICE FORM (bottom sheet) ════════════════════════════════════ */}
      {showServiceForm && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowServiceForm(false)} />

          {/* Sheet */}
          <div className="relative bg-white rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
            style={{paddingBottom: 'max(env(safe-area-inset-bottom), 24px)'}}>

            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-zinc-200 rounded-full" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-100">
              <div>
                <h3 className="text-[16px] font-black text-zinc-900">{t("logServiceTitle")}</h3>
                <p className="text-[12px] text-zinc-500">{isDemo ? t("demoTryNote") : assetName}</p>
              </div>
              <button onClick={() => setShowServiceForm(false)}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-colors">
                <X size={15} className="text-zinc-600" />
              </button>
            </div>

            <form onSubmit={handleAddService} className="px-5 py-5 space-y-4">

              {/* Service Type */}
              <div>
                <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-2 block">{t("serviceTypeLabel")}</label>
                <div className="grid grid-cols-2 gap-2">
                  {SERVICE_TYPES.map(value => (
                    <button key={value} type="button" onClick={() => setSvcType(value)}
                      className={`py-2.5 px-3 rounded-xl text-[12px] font-bold border transition-all text-left ${
                        svcType === value
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-300"
                      }`}>
                      {serviceTypeLabel(value)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date (auto) */}
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 px-4 py-3 text-[12px] text-zinc-500">
                {t("autoDateNote", { date: formatDateDMY(todayStr()) })}
              </div>

              {/* KM / Hours */}
              <div>
                <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{getUnitLabel(asset.asset_type)} <span className="text-zinc-300 normal-case font-normal">{t("optionalTag")}</span></label>
                <input type="number" min={minKmHours ?? 0} value={svcKm} onChange={e => setSvcKm(e.target.value)}
                  placeholder={t("kmPlaceholder")}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-red-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all" />
                {minKmHours != null && (
                  <p className="text-[11px] text-zinc-400 mt-1.5">{t("lastRecordedNote", { value: formatUnitValue(minKmHours, asset.asset_type) })}</p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t("notesFieldLabel")} <span className="text-zinc-300 normal-case font-normal">{t("optionalTag")}</span></label>
                <textarea value={svcNotes} onChange={e => setSvcNotes(e.target.value)} rows={3}
                  placeholder={t("notesPlaceholder")}
                  className="w-full bg-zinc-50 border border-zinc-200 focus:border-red-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all resize-none" />
              </div>

              {svcError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                  <AlertCircle size={14} className="text-red-500 shrink-0" />
                  <p className="text-[12px] text-red-600">{svcError}</p>
                </div>
              )}

              <button type="submit" disabled={savingSvc}
                className="w-full bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-[15px] transition-all active:scale-[0.98] shadow-sm flex items-center justify-center gap-2">
                {savingSvc
                  ? <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> {t("saving")}</>
                  : <><Plus size={16} /> {t("saveServiceButton")}</>
                }
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══ CONTACT THE MAINTLER (bottom sheet) ═══════════════════════════════ */}
      {showContactForm && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeContactForm} />

          <div className="relative bg-white rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
            style={{paddingBottom: 'max(env(safe-area-inset-bottom), 24px)'}}>

            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-zinc-200 rounded-full" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-100">
              <div>
                <h3 className="text-[16px] font-black text-zinc-900">{t("messageMaintlerTitle")}</h3>
                <p className="text-[12px] text-zinc-400">{assetName}</p>
              </div>
              <button onClick={closeContactForm}
                className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-colors">
                <X size={15} className="text-zinc-600" />
              </button>
            </div>

            {contactSent ? (
              <div className="px-5 py-10 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 size={22} className="text-emerald-500" />
                </div>
                <h4 className="text-[15px] font-black text-zinc-900 mb-1">{t("messageSentTitle")}</h4>
                <p className="text-[13px] text-zinc-500 mb-6">{t("messageSentDesc")}</p>
                <button onClick={closeContactForm}
                  className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-3 rounded-2xl text-[13px] transition-all">
                  {t("doneButton")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="px-5 py-5 space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t("yourNameLabel")}</label>
                  <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder={t("yourNamePlaceholder")}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-blue-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t("emailOrPhoneLabel")}</label>
                  <input value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} placeholder={t("emailOrPhonePlaceholder")}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-blue-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5 block">{t("messageFieldLabel")}</label>
                  <textarea value={contactMessage} onChange={(e) => setContactMessage(e.target.value)} rows={4}
                    placeholder={t("messageFieldPlaceholder")}
                    className="w-full bg-zinc-50 border border-zinc-200 focus:border-blue-400 focus:bg-white rounded-xl px-4 py-3 text-[14px] text-zinc-900 placeholder-zinc-400 outline-none transition-all resize-none" />
                </div>

                {contactError && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                    <AlertCircle size={14} className="text-red-500 shrink-0" />
                    <p className="text-[12px] text-red-600">{contactError}</p>
                  </div>
                )}

                <button type="submit" disabled={contactSaving}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-black py-4 rounded-2xl text-[15px] transition-all active:scale-[0.98] shadow-sm flex items-center justify-center gap-2">
                  {contactSaving
                    ? <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> {t("sending")}</>
                    : <><Send size={15} /> {t("sendMessageButton")}</>
                  }
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <ReportIssueModalIntl
        open={showReportModal}
        onClose={() => setShowReportModal(false)}
        assetId={asset?.id ?? null}
        mechanicId={asset?.created_by ?? null}
        qrCode={code}
      />
    </div>
  );
}
