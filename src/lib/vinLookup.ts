import { supabase } from "@/lib/supabase";

// Incremento 29 (Facu, escaneo de VIN) — un solo lugar para "¿ya existe un
// equipo con este VIN?", usado en dos flujos distintos:
//   1. NewAssetModalIntl.tsx: al crear un equipo nuevo, para avisar "este
//      auto ya está cargado" y evitar duplicados (pedido explícito de
//      Facu: "esta genial q no haya duplicados, esa es la idea").
//   2. Home / futuros lugares donde se escanea un VIN para ENCONTRAR un
//      equipo ya cargado (en vez de crear uno), igual que hoy se hace
//      escaneando el QR físico.
export type VinMatch = {
  assetId: string;
  qrCode: string | null;
  displayName: string;
  assetType: string;
};

export async function findAssetByVin(vin: string): Promise<VinMatch | null> {
  const cleaned = vin.trim();
  if (!cleaned) return null;

  // Igualdad exacta sin distinguir mayúsculas (migración 064).
  const { data: asset } = await supabase
    .rpc("asset_by_vin", { p_vin: cleaned })
    .maybeSingle<{ id: string; asset_type: string; brand: string | null; model: string | null; nickname: string | null; code: string | null }>();
  if (!asset) return null;

  const displayName =
    asset.nickname?.trim() ||
    [asset.brand, asset.model].filter(Boolean).join(" ").trim() ||
    asset.asset_type;

  return { assetId: asset.id, qrCode: asset.code, displayName, assetType: asset.asset_type };
}
