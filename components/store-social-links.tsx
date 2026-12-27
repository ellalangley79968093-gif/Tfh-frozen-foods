import { createSupabaseServerClient } from "../lib/supabase/server";

const networks = [
  { key: "facebook_url", label: "Facebook", mark: "f" },
  { key: "tiktok_url", label: "TikTok", mark: "♪" },
  { key: "instagram_url", label: "Instagram", mark: "◎" },
];

export default async function StoreSocialLinks({ compact = false }: { compact?: boolean }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", networks.map(n => n.key));
  const values = Object.fromEntries((data || []).map(row => { const raw = row.value; const value = typeof raw === "string" ? raw : raw && typeof raw === "object" && !Array.isArray(raw) && typeof raw.value === "string" ? raw.value : ""; return [row.key, value]; }));
  const links = networks.filter(n => typeof values[n.key] === "string" && /^https?:\/\//i.test(values[n.key]));
  if (!links.length) return null;
  return <div className={compact ? "tfh-social-links compact" : "tfh-social-links"} aria-label="Follow The Farm House Frozen Food">
    {links.map(n => <a key={n.key} href={values[n.key]} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${n.label} page`} title={n.label}><span aria-hidden="true">{n.mark}</span>{compact ? null : <small>{n.label}</small>}</a>)}
  </div>;
}
