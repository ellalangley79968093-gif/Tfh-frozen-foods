import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: adminRecord } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!adminRecord) redirect("/admin/login");

  const [{count:products},{count:orders},{count:categories},{count:paidOrders},{count:pendingOrders},{count:purchases}] = await Promise.all([
    supabase.from("products").select("*",{count:"exact",head:true}).is("archived_at",null),
    supabase.from("orders").select("*",{count:"exact",head:true}).is("archived_at",null),
    supabase.from("product_categories").select("*",{count:"exact",head:true}).is("archived_at",null),
    supabase.from("orders").select("*",{count:"exact",head:true}).is("archived_at",null).eq("payment_status","verified"),
    supabase.from("orders").select("*",{count:"exact",head:true}).is("archived_at",null).eq("payment_status","pending"),
    supabase.from("stock_purchases").select("*",{count:"exact",head:true}).is("archived_at",null)
  ]);
  const cards=[["Products",products??0,"Manage catalogue","/admin/products"],["Orders",orders??0,"View customer orders","/admin/orders"],["Categories",categories??0,"Manage shop categories","/admin/categories"],["Paid orders",paidOrders??0,"Verified payments","/admin/payments"],["Awaiting payment",pendingOrders??0,"Payment status","/admin/payments"],["Purchases",purchases??0,"Record stock costs","/admin/purchases"],["Monthly performance","→","Sales, purchases & expenses","/admin/reports"]];
  return <div>
    <header className="admin-page-head"><div><p className="admin-kicker">TFH STORE MANAGEMENT</p><h1>Welcome back</h1><p className="admin-subtitle">Signed in as {user.email}. Manage your online store from one place.</p></div><Link className="admin-button" href="/admin/products" style={{textDecoration:"none"}}>＋ Add product</Link></header>
    <section className="admin-grid">{cards.map(([label,count,desc,href])=><Link href={String(href)} key={String(label)} className="admin-stat" style={{textDecoration:"none",color:"inherit"}}><span>{label}</span><strong>{count}</strong><small style={{color:"#1688bd"}}>{desc} →</small></Link>)}</section>
    <section className="admin-panel" style={{marginTop:22}}><h2 style={{marginTop:0}}>Quick actions</h2><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><Link href="/admin/products" className="admin-button" style={{textDecoration:"none"}}>Manage products & photos</Link><Link href="/admin/orders" className="admin-button secondary" style={{textDecoration:"none"}}>Process orders</Link><Link href="/admin/payments" className="admin-button secondary" style={{textDecoration:"none"}}>View payments</Link><Link href="/admin/purchases" className="admin-button secondary" style={{textDecoration:"none"}}>＋ Record a purchase</Link><Link href="/admin/reports" className="admin-button secondary" style={{textDecoration:"none"}}>View monthly performance</Link></div><p className="admin-muted" style={{marginTop:18}}>Record each new stock purchase here. Online payments will only count as paid after the payment provider confirms them.</p></section>
  </div>;
}
