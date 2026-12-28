export async function canManageArchive(db: any): Promise<boolean> {
  const { data: { user } } = await db.auth.getUser();
  if (!user) return false;
  const { data } = await db.from("admin_users").select("role").eq("user_id", user.id).maybeSingle();
  return data?.role === "owner" || data?.role === "manager";
}
