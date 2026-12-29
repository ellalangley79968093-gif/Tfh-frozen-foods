import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import ProductCard from "../../../components/product-card";
import Icon, { type IconName } from "../../../components/icon";

const categoryDetails: Record<string,{icon:IconName;description:string}> = {
 chicken:{icon:"drumstick",description:"Our frozen chicken cuts and portions."},
 turkey:{icon:"drumstick",description:"Turkey portions for family meals and special occasions."},
 fish:{icon:"fish",description:"Explore our selection of frozen fish."},
 seafood:{icon:"shrimp",description:"Discover our seafood range."},
 sausages:{icon:"sausage",description:"Quick and tasty frozen options."},
 "goat-meat":{icon:"beef",description:"Goat meat, including dried goat meat."},
 beef:{icon:"beef",description:"Beef and cow-meat cuts, including dry cow meat."},
 eggs:{icon:"egg",description:"A kitchen essential."}
};
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
 const {slug}=await params;const supabase=await createSupabaseServerClient();
 const {data:category}=await supabase.from("product_categories").select("id,name,slug,image_url").eq("slug",slug).eq("is_active",true).is("archived_at",null).maybeSingle();
 if(!category)notFound();
 const {data:products,error}=await supabase.from("products").select("id,name,description,price_ngn,pack_size,image_url,stock_quantity,is_available,sort_order").eq("category_id",category.id).eq("is_available",true).is("archived_at",null).order("sort_order",{ascending:true}).order("name",{ascending:true});
 const ids=(products||[]).map(p=>p.id);const {data:photos}=ids.length?await supabase.from("product_images").select("product_id,image_url,sort_order").in("product_id",ids).is("archived_at",null).order("sort_order"): {data:[] as {product_id:string;image_url:string;sort_order:number}[]};const photosByProduct=new Map<string,string[]>();for(const photo of photos||[]){const list=photosByProduct.get(photo.product_id)||[];list.push(photo.image_url);photosByProduct.set(photo.product_id,list);}
 const details=categoryDetails[slug]||{icon:"snowflake",description:"Explore our frozen food selection."};
 const fallbackImages:Record<string,string>={chicken:"https://aviagen.com/assets/Product_Hero/2024/ProductHeroBird_800x700_Ross308__ScaleMaxWidthWzgwMF0.png",turkey:"https://commons.wikimedia.org/wiki/Special:FilePath/Living_turkey.jpg",fish:"https://commons.wikimedia.org/wiki/Special:FilePath/Frozen_fish_in_ice1.jpg?width=700",seafood:"https://commons.wikimedia.org/wiki/Special:FilePath/Pacific_white_shrimp.jpg",sausages:"https://commons.wikimedia.org/wiki/Special:FilePath/Sausages.jpg?width=700","goat-meat":"https://herdhealth.com/wp-content/uploads/2025/04/RAFA-4-768x432.png",beef:"https://commons.wikimedia.org/wiki/Special:FilePath/Cattle_on_a_farm%2C_Nigeria.jpg?width=700",eggs:"https://commons.wikimedia.org/wiki/Special:FilePath/Eggs_in_carton.jpg?width=700"};
 const categoryImage=category.image_url||fallbackImages[slug]||null;
 return <main className="category-page"><header className="site-header"><Link className="brand" href="/" aria-label="The Farm House Frozen Food home"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><nav className="desktop-nav"><Link href="/">Home</Link><Link href="/cart">Cart</Link></nav><Link className="header-cta" href="/cart">View cart <span>↗</span></Link></header>
 <section className="catalogue-heading"><p className="eyebrow">SHOP THE RANGE</p><div className="category-page-icon" aria-hidden="true">{categoryImage?<img src={categoryImage} alt={category.name} /> :<Icon name={details.icon} size={34}/>}</div><h1>{category.name}</h1><p>{details.description}</p></section>
 <section className="product-catalogue" aria-label={category.name+" products"}>{error?<p>We couldn't load products right now. Please refresh the page.</p>:<div className="product-grid">{(products||[]).map(product=><ProductCard key={product.id} product={{...product,category_name:category.name}} categoryName={category.name} images={[...new Set([product.image_url,...(photosByProduct.get(product.id)||[])].filter((x):x is string=>Boolean(x)))]}/>)}{!error&&(products||[]).length===0&&<p>There are currently no available products in this category. Please check back soon.</p>}</div>}<aside className="price-note"><strong>PLEASE NOTE</strong><p>Prices are subject to market changes. Some products, especially fish and chicken, may weigh more than 1kg. Where this happens, the total price will be calculated using the actual weight supplied.</p></aside></section>
 <nav className="category-switcher" aria-label="Browse other categories"><span>Explore more categories</span><div>{Object.entries(categoryDetails).filter(([key])=>key!==slug).map(([key])=><Link href={"/shop/"+key} key={key}>{key==="goat-meat"?"Goat Meat":key.charAt(0).toUpperCase()+key.slice(1)}</Link>)}</div></nav>
 <footer className="site-footer"><div className="footer-top"><Link className="brand brand-footer" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><p>Fresh. Frozen. Trusted.</p></div><div className="footer-bottom"><span>Back of NYSC, Kubwa, before Golden Gate, Abuja.</span><a href="https://wa.link/d265yg">WhatsApp 0812 850 7293</a></div></footer></main>;
}
