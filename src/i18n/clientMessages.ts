import { getMessages } from "next-intl/server";

// Los textos viajan dentro de cada página. Antes iban TODOS (admin incluido)
// hasta en la portada: unos 150 KB por visita. Las páginas públicas llevan
// solo lo suyo; el panel y el admin agregan lo que falta en su layout.
//
// Si un texto de estas listas se usa en una página pública, sacarlo de acá.
// Un texto nuevo que no esté en ninguna lista funciona en todos lados.
const ADMIN_ONLY = ["AdminInvitePage", "AdminPage", "MarketingDept"];
const DASHBOARD_ONLY = [
  "AddAssetChooser", "AssetQrModal", "AvatarCropModal", "CalendarDayCell", "ContactSupportWidget", "CustomerPicker",
  "DashboardAssetsPage", "DashboardCalendarPage", "DashboardCustomersPage", "DashboardDocumentsPage", "DashboardHeader",
  "DashboardHomePage", "DashboardMessagesPage", "DashboardNav", "DashboardQrCodesPage", "DashboardReportsPage",
  "DashboardScheduledPage", "DashboardServicesPage", "DashboardSettingsPage", "DashboardSidebar", "DashboardTeamChatPage",
  "FuelTypes", "LinkExistingAssetModal", "MergeAssetsModal", "NewAssetModal", "NotificationBell", "Offline",
  "PlatformStatusBanner", "ShareAssetModal",
];
const LEGAL = ["CookiesPage", "PrivacyPage", "TermsPage"];

export async function clientMessages(area: "public" | "dashboard" | "admin") {
  const all = await getMessages();
  if (area === "admin") return all;
  const skip = new Set(area === "public" ? [...ADMIN_ONLY, ...DASHBOARD_ONLY] : [...ADMIN_ONLY, ...LEGAL]);
  return Object.fromEntries(Object.entries(all).filter(([ns]) => !skip.has(ns))) as typeof all;
}
