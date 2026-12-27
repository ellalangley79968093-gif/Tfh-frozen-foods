import { createSupabaseServerClient } from "../lib/supabase/server";

const networks = [
  { key: "facebook_url", label: "Facebook", mark: "f" },
  { key: "tiktok_url", label: "TikTok", mark: "♪" },
  { key: "instagram_url", label: "Instagram", mark: "◎" },
];

export default async function StoreSocialLinks({ compact = false }: { compact?: boolean }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", networks.map(n => n.key));
  const values = Object.fromEntries((data || []).map(row => {
    const raw = row.value;
    const value = typeof raw === "string" ? raw : raw && typeof raw === "object" && !Array.isArray(raw) && typeof raw.value === "string" ? raw.value : "";
    return [row.key, value];
  }));
  return <div className={compact ? "tfh-social-links compact" : "tfh-social-links"} aria-label="Follow The Farm House Frozen Food">
    {networks.map(n => {
      const url = values[n.key];
      return <a key={n.key} href={/^https?:\/\//i.test(url) ? url : "#contact"} target={/^https?:\/\//i.test(url) ? "_blank" : undefined} rel="noopener noreferrer" aria-label={/^https?:\/\//i.test(url) ? `Visit our ${n.label} page` : `${n.label} page coming soon`} title={n.label}>
        <span aria-hidden="true">{n.mark}</span><small>{n.label}</small><b>@tfh_frozenfood</b>
      </a>;
    })}
  </div>;
}
