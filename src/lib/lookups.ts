import type { SupabaseClient } from "@supabase/supabase-js";

// Lecturas puntuales (migración 064). Sin cuenta no se puede listar nada: solo
// pedir un equipo por su código o VIN. Las tablas quedan cerradas para el resto.

export type AssetByCode = {
  code: string;
  asset_id: string | null;
  asset: {
    id: string; asset_type: string; brand: string | null; model: string | null; nickname: string | null;
    vin_serial: string | null; year: number | null; plate: string | null; fuel_type: string | null;
    location: string | null; photo_url: string | null; created_by: string | null;
  } | null;
  services: {
    id: string; service_date: string; service_type: string; km_hours: number | null; notes: string | null; created_at: string;
    mechanics: { name: string; verified: boolean | null; profession: string | null } | null;
  }[];
};

/** Equipo + historial por código de QR. null = no existe ese código. */
export async function fetchAssetByCode(supabase: SupabaseClient, code: string): Promise<AssetByCode | null> {
  const { data } = await supabase.rpc("asset_by_code", { p_code: code });
  return (data as AssetByCode | null) ?? null;
}

export type AssetBrief = {
  id: string; asset_type: string; brand: string | null; model: string | null; nickname: string | null; year: number | null;
  vin_serial: string | null; created_at: string; services: number; qr_codes: number;
};

export async function fetchAssetsBrief(supabase: SupabaseClient, ids: string[]): Promise<AssetBrief[]> {
  const { data } = await supabase.rpc("assets_brief", { p_ids: ids });
  return (data as AssetBrief[] | null) ?? [];
}

export type MaintlerCard = {
  id: string; name: string; workshop_name: string | null; photo_url: string | null; profession: string | null;
  verified: boolean | null; active: boolean;
};

/** Nombre, taller y foto de otros Maintlers (nunca mail ni teléfono). */
export async function fetchMaintlerCards(supabase: SupabaseClient, ids: (string | null | undefined)[]): Promise<MaintlerCard[]> {
  const unique = Array.from(new Set(ids.filter((id): id is string => !!id)));
  if (unique.length === 0) return [];
  const { data } = await supabase.rpc("maintler_cards", { p_ids: unique });
  return (data as MaintlerCard[] | null) ?? [];
}
