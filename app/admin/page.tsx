import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: adminRecord } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!adminRecord) redirect("/admin/login");

  const [{ count: productCount }, { count: orderCount }, { count: categoryCount }] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("product_categories").select("*", { count: "exact", head: true }),
  ]);

  return (
    <main style={{ minHeight: "100vh", background: "#f3f7fa", color: "#17344b", padding: "32px clamp(18px, 5vw, 64px)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 40 }}>
        <div><a href="/" style={{ color: "#173e5c", textDecoration: "none", fontWeight: 800 }}>TFH FROZEN FOOD</a><p style={{ color: "#718596", margin: "6px 0 0" }}>Administrator dashboard</p></div>
        <form action="/auth/signout" method="post"><button style={{ padding: "10px 16px", border: "1px solid #cbd8e1", borderRadius: 8, background: "#fff", color: "#173e5c" }}>Sign out</button></form>
      </header>
      <p style={{ color: "#688094", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>OVERVIEW</p>
      <h1 style={{ fontSize: 34, margin: "8px 0" }}>Welcome to your store</h1>
      <p style={{ color: "#63798a", marginBottom: 28 }}>Signed in as {user.email}</p>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 16 }}>
        {[["Products", productCount], ["Orders", orderCount], ["Categories", categoryCount]].map(([label, count]) => <article key={label} style={{ background: "#fff", padding: 24, borderRadius: 14, border: "1px solid #e2eaf0" }}><p style={{ color: "#718596", margin: 0 }}>{label}</p><strong style={{ display: "block", fontSize: 36, marginTop: 10 }}>{count ?? 0}</strong></article>)}
      </section>
      <section style={{ marginTop: 28, background: "#fff", padding: 24, borderRadius: 14, border: "1px solid #e2eaf0" }}>
        <h2 style={{ marginTop: 0 }}>Next management tools</h2>
        <p style={{ color: "#63798a", lineHeight: 1.7 }}>Your secure administrator sign-in is connected. Product editing, image uploads, stock controls, order processing and payment verification are the next dashboard modules to wire up.</p>
      </section>
    </main>
  );
}
