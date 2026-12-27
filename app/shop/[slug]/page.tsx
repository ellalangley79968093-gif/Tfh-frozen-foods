import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

const categoryDetails: Record<string,{icon:string;description:string}> = {
  chicken:{icon:"🍗",description:"Our frozen chicken cuts and portions."},
  turkey:{icon:"🦃",description:"Turkey portions for family meals and special occasions."},
  fish:{icon:"🐟",description:"Explore our selection of frozen fish."},
  seafood:{icon:"🦐",description:"Discover our seafood range."},
  sausages:{icon:"🌭",description:"Quick and tasty frozen options."},
  "goat-meat":{icon:"🥩",description:"Goat meat, including dried goat meat."},
  beef:{icon:"🥩",description:"Beef and cow-meat cuts, including dry cow meat."},
  eggs:{icon:"🥚",description:"A kitchen essential."}
};

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: category } = await supabase.from("product_categories").select("id,name,slug").eq("slug",slug).eq("is_active",true).maybeSingle();
  if (!category) notFound();

  const { data: products, error } = await supabase.from("products").select("id,name,description,price_ngn,pack_size,image_url,stock_quantity,is_available,sort_order").eq("category_id",category.id).eq("is_available",true).order("sort_order",{ascending:true}).order("name",{ascending:true});
  const details = categoryDetails[slug] || {icon:"❄",description:"Explore our frozen food selection."};

  return <main className="category-page">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="The Farm House Frozen Food home"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link>
      <Link className="header-cta" href="/">Back to home <span>↗</span></Link>
    </header>
    <section className="catalogue-heading">
      <p className="eyebrow">SHOP THE RANGE</p><div className="category-page-icon" aria-hidden="true">{details.icon}</div>
      <h1>{category.name}</h1><p>{details.description}</p>
    </section>
    <section className="product-catalogue" aria-label={category.name + " products"}>
      {error ? <p>We couldn't load products right now. Please refresh the page.</p> : <div className="product-grid">
        {(products||[]).map(product => <article className="product-card" key={product.id}>
          <div className="product-visual" role="img" aria-label={product.name}>{product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" referrerPolicy="no-referrer" /> : <span>{details.icon}</span>}<small>TFH FROZEN FOOD</small></div>
          <div className="product-details"><h2>{product.name}</h2><p className="product-pack">{product.pack_size||""}</p><p className="product-price">₦{Number(product.price_ngn).toLocaleString("en-NG")}</p>
          <Link className="product-order" href="https://wa.link/d265yg" target="_blank">Enquire on WhatsApp <span>↗</span></Link></div>
        </article>)}
        {!error && (products||[]).length===0 && <p>There are currently no available products in this category. Please check back soon.</p>}
      </div>}
      <aside className="price-note"><strong>PLEASE NOTE</strong><p>Prices are subject to market changes. Some products, especially fish and chicken, may weigh more than 1kg. Where this happens, the total price will be calculated using the actual weight supplied.</p></aside>
    </section>
    <nav className="category-switcher" aria-label="Browse other categories"><span>Explore more categories</span><div>{Object.entries(categoryDetails).filter(([key])=>key!==slug).map(([key])=><Link href={"/shop/"+key} key={key}>{key==="goat-meat"?"Goat Meat":key.charAt(0).toUpperCase()+key.slice(1)}</Link>)}</div></nav>
    <footer className="site-footer"><div className="footer-top"><Link className="brand brand-footer" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><p>Fresh. Frozen. Trusted.</p></div><div className="footer-bottom"><span>Back of NYSC, Kubwa, before Golden Gate, Abuja.</span><a href="https://wa.link/d265yg">WhatsApp 0812 850 7293</a></div></footer>
  </main>;
}
