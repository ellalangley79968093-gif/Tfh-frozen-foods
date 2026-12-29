import Link from "next/link";
import Icon from "../../components/icon";
import "./admin.css";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/admin" className="admin-brand"><span className="admin-mark">TFH</span><span><b>THE FARM HOUSE</b><small>FROZEN FOOD · ADMIN</small></span></Link>
      <p className="admin-nav-label">WORKSPACE</p>
      <nav className="admin-nav">
        <Link href="/admin"><Icon name="home" size={18}/> <span>Overview</span></Link>
        <Link href="/admin/accounts"><Icon name="book-open" size={18}/> <span>Daily accounts</span></Link>
        <Link href="/admin/purchases"><Icon name="receipt" size={18}/> <span>Purchases & costs</span></Link>
        <Link href="/admin/sales"><Icon name="plus-circle" size={18}/> <span>Record offline sale</span></Link>
        <Link href="/admin/reports"><Icon name="chart" size={18}/> <span>Monthly performance</span></Link>
        <Link href="/admin/products"><Icon name="package" size={18}/> <span>Products & images</span></Link>
        <Link href="/admin/orders"><Icon name="shopping-bag" size={18}/> <span>Orders</span></Link>
        <Link href="/admin/archive"><Icon name="archive" size={18}/> <span>Archive & history</span></Link>
        <Link href="/admin/payments"><Icon name="credit-card" size={18}/> <span>Payments</span></Link>
        <Link href="/admin/categories"><Icon name="layers" size={18}/> <span>Categories</span></Link>
        <Link href="/admin/settings"><Icon name="settings" size={18}/> <span>Website settings</span></Link>
        <Link href="/admin/reviews"><Icon name="star" size={18}/> <span>Customer reviews</span></Link>
      </nav>
      <div className="admin-sidebar-bottom"><span>Signed in as</span><b>Administrator account</b><form action="/auth/signout" method="post"><button>Sign out</button></form><Link href="/" className="admin-store-link"><Icon name="arrow-left" size={16}/> View storefront</Link></div>
    </aside>
    <main className="admin-main"><div className="admin-mobile-brand">TFH ADMINISTRATION</div>{children}</main>
  </div>;
}
