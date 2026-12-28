import Link from "next/link";
import "./admin.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-brand"><span className="admin-mark">TFH</span><span><b>THE FARM HOUSE</b><small>FROZEN FOOD · ADMIN</small></span></Link>
      <p className="admin-nav-label">WORKSPACE</p>
      <nav className="admin-nav">
        <Link href="/admin">▦ <span>Overview</span></Link>
        <Link href="/admin/accounts">▤ <span>Daily accounts</span></Link>
        <Link href="/admin/purchases">🧾 <span>Purchases & costs</span></Link>
        <Link href="/admin/sales">＋ <span>Record offline sale</span></Link>
        <Link href="/admin/reports">₦ <span>Monthly performance</span></Link>
        <Link href="/admin/products">▣ <span>Products & images</span></Link>
        <Link href="/admin/orders">▤ <span>Orders</span></Link>
        <Link href="/admin/archive">▣ <span>Archive & history</span></Link>
        <Link href="/admin/payments">₦ <span>Payments</span></Link>
        <Link href="/admin/categories">▧ <span>Categories</span></Link>
        <Link href="/admin/settings">⚙ <span>Website settings</span></Link>
        <Link href="/admin/reviews">★ <span>Customer reviews</span></Link>
      </nav>
      <div className="admin-sidebar-bottom"><span>Signed in as</span><b>Administrator account</b><form action="/auth/signout" method="post"><button>Sign out</button></form><Link href="/" className="admin-store-link">← View storefront</Link></div>
    </aside>
    <main className="admin-main"><div className="admin-mobile-brand">TFH ADMINISTRATION</div>{children}</main>
  </div>;
}
