import Link from "next/link";
import StoreSocialLinks from "../components/store-social-links";
import Icon from "../components/icon";
import { createSupabaseServerClient } from "../lib/supabase/server";

const categoryCopy: Record<string, string> = {
  chicken: "Chicken cuts and portions for everyday meals.",
  turkey: "Quality turkey portions for family cooking.",
  fish: "A selection of frozen fish favourites.",
  seafood: "Seafood choices for a variety of dishes.",
  sausages: "Convenient options for quick, satisfying meals.",
  "goat-meat": "Goat meat for traditional and everyday dishes.",
  beef: "Beef cuts and kitchen essentials.",
  eggs: "A kitchen essential for every home.",
};
const stockImages: Record<string, string> = {
  beef: "https://images.pexels.com/photos/112781/pexels-photo-112781.jpeg?cs=srgb&dl=pexels-markusspiske-112781.jpg&fm=jpg",
};
const steps = [
  { number: "01", title: "Choose your products", description: "Browse the range, compare pack sizes and add what you need to your cart." },
  { number: "02", title: "Place your order", description: "Review your order details and follow the secure checkout process." },
  { number: "03", title: "Receive your delivery", description: "We deliver within Abuja. Delivery charges are paid separately on arrival." },
];
function Brand({ footer = false }: { footer?: boolean }) {
  return <Link className={`brand ${footer ? "brand-footer" : ""}`} href="/" aria-label="The Farm House Frozen Food home">
    <span className="brand-mark" aria-hidden="true">TFH</span>
    <span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span>
  </Link>;
}
export default async function Home() {
  let categories: { id: string; name: string; slug: string; description: string | null }[] = [];
  let products: { id: string; name: string; category_id: string; image_url: string | null; sort_order: number }[] = [];
  let extraImages: { product_id: string; image_url: string; sort_order: number }[] = [];
  try {
    const db = await createSupabaseServerClient();
    const [categoryResult, productResult] = await Promise.all([
      db.from("product_categories").select("id,name,slug,description").eq("is_active", true).is("archived_at", null).order("sort_order"),
      db.from("products").select("id,name,category_id,image_url,sort_order").eq("is_available", true).is("archived_at", null).order("sort_order"),
    ]);
    categories = categoryResult.data || [];
    products = productResult.data || [];
    const productIds = products.map((product) => product.id);
    if (productIds.length) {
      const { data } = await db.from("product_images").select("product_id,image_url,sort_order").in("product_id", productIds).is("archived_at", null).order("sort_order");
      extraImages = data || [];
    }
  } catch {
    // Keep the storefront layout intact if the catalogue is temporarily unavailable.
  }
  if (!categories.length) categories = ["chicken","turkey","fish","seafood","sausages","goat-meat","beef","eggs"].map((slug) => ({ id: slug, slug, name: slug === "goat-meat" ? "Goat Meat" : slug.charAt(0).toUpperCase() + slug.slice(1), description: null }));
  const imageForCategory = (categoryId: string, slug: string) => {
    const product = products.find((item) => item.category_id === categoryId && item.image_url);
    if (product?.image_url) return product.image_url;
    const productWithGallery = products.find((item) => item.category_id === categoryId && extraImages.some((photo) => photo.product_id === item.id));
    if (productWithGallery) return extraImages.find((photo) => photo.product_id === productWithGallery.id)?.image_url || stockImages[slug] || null;
    return stockImages[slug] || null;
  };
  // Use a clear food photograph for the editorial hero rather than a catalogue logo or placeholder.
  const heroImage = "https://images.pexels.com/photos/7140318/pexels-photo-7140318.jpeg?auto=compress&dpr=1&h=750&w=1260";
  const fishCategory = categories.find((category) => category.slug === "fish");
  const fishImage = fishCategory ? imageForCategory(fishCategory.id, fishCategory.slug) : null;
  const turkeyCategory = categories.find((category) => category.slug === "turkey");
  const turkeyImage = turkeyCategory ? imageForCategory(turkeyCategory.id, turkeyCategory.slug) : null;

  return <main className="tfh-storefront">
    <div className="tfh-announcement">QUALITY FROZEN FOOD <span>•</span> PROUDLY SERVING ABUJA</div>
    <header className="tfh-header">
      <Brand />
      <nav className="tfh-nav" aria-label="Main navigation">
        <Link href="/" aria-current="page">Home</Link>
        <Link href="/shop/chicken">Shop</Link>
        <Link href="/about">About us</Link>
        <a href="#contact">Contact</a>
      </nav>
      <div className="tfh-header-actions">
        <Link className="tfh-cart-link" href="/cart">View cart</Link>
        <a className="tfh-header-cta" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Order on WhatsApp</a>
      </div>
    </header>

    <section className="tfh-hero tfh-editorial-hero">
      <div className="tfh-hero-copy tfh-editorial-copy">
        <p className="tfh-kicker">THE FARM HOUSE · ABUJA</p>
        <p className="tfh-hero-index">QUALITY FROZEN FOOD, THOUGHTFULLY SOURCED</p>
        <h1>Make room for <em>good food.</em></h1>
        <p className="tfh-hero-description">From everyday family favourites to something special for the table, find quality frozen chicken, turkey, fish, seafood and more — selected with care and delivered across Abuja.</p>
        <div className="tfh-hero-actions">
          <Link className="tfh-button tfh-button-primary" href="#shop">Explore the collection <span aria-hidden="true">↗</span></Link>
          <a className="tfh-text-link" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Talk to our team</a>
        </div>
        <div className="tfh-trust-line"><span><Icon name="check" size={15}/> Carefully handled</span><span><Icon name="check" size={15}/> Quality selection</span><span><Icon name="check" size={15}/> Abuja delivery</span></div>
      </div>
      <div className="tfh-hero-visual tfh-editorial-visual">
        <div className="tfh-hero-photo-frame">
          {heroImage ? <img className="tfh-hero-main-image" src={heroImage} alt="A selection of quality frozen food from The Farm House" fetchPriority="high"/> : <div className="tfh-hero-image-pending">Quality frozen food from The Farm House</div>}
          <span className="tfh-photo-index">01 / THE FARM HOUSE EDIT</span>
        </div>
        {fishImage && <div className="tfh-hero-secondary tfh-hero-fish"><img src={fishImage} alt="Fish selection from The Farm House" loading="lazy"/></div>}
        {turkeyImage && <div className="tfh-hero-secondary tfh-hero-turkey"><img src={turkeyImage} alt="Turkey selection from The Farm House" loading="lazy"/></div>}
        <div className="tfh-hero-caption"><span>FRESH. FROZEN. TRUSTED.</span><strong>Good food starts here.</strong></div>
      </div>
    </section>

    <section className="tfh-service-strip" aria-label="Store services">
      <div><Icon name="check" size={19}/><span><strong>Quality selection</strong><small>Products chosen with care</small></span></div>
      <div><Icon name="truck" size={20}/><span><strong>Abuja delivery</strong><small>Convenient delivery to your door</small></span></div>
      <div><Icon name="phone" size={19}/><span><strong>Helpful support</strong><small>Talk to us about your order</small></span></div>
    </section>

    <section className="tfh-section tfh-shop-section" id="shop">
      <div className="tfh-section-heading"><div><p className="tfh-kicker">SHOP BY CATEGORY</p><h2>A better kind of <span>everyday.</span></h2></div><p>Thoughtfully selected essentials for the meals, moments and people that matter.</p></div>
      <div className="tfh-category-grid">
        {categories.map((category) => {
          const image = imageForCategory(category.id, category.slug);
          return <Link className="tfh-category-card" key={category.id} href={`/shop/${category.slug}`}>
            <div className={`tfh-category-image ${image ? "" : "is-image-pending"}`}>
              {image ? <img src={image} alt={category.name + " products"} loading="lazy" decoding="async"/> : <span>Product photography needed</span>}
            </div>
            <div className="tfh-category-info"><div><h3>{category.name}</h3><p>{category.description || categoryCopy[category.slug] || "Browse this category."}</p></div><span className="tfh-category-arrow" aria-hidden="true">↗</span></div>
          </Link>;
        })}
      </div>
    </section>

    <section className="tfh-story-band">
      <div className="tfh-story-image">{fishImage ? <img src={fishImage} alt="A selection from the frozen food range" loading="lazy"/> : null}</div>
      <div className="tfh-story-copy"><p className="tfh-kicker">WELCOME TO THE FARM HOUSE</p><h2>Quality you can feel good <span>about.</span></h2><p>We make it easier to stock your kitchen with quality frozen proteins and helpful service. Explore the range, choose the products you need and place your order with confidence.</p><Link className="tfh-text-link" href="/about">Get to know us</Link></div>
    </section>

    <section className="tfh-section tfh-how-section">
      <div className="tfh-section-heading tfh-section-heading-centered"><div><p className="tfh-kicker">A SIMPLE ORDERING EXPERIENCE</p><h2>From selection to <span>delivery.</span></h2></div><p>Clear steps to help you order with confidence.</p></div>
      <div className="tfh-steps-grid">{steps.map((step) => <article className="tfh-step-card" key={step.number}><span className="tfh-step-number">{step.number}</span><h3>{step.title}</h3><p>{step.description}</p></article>)}</div>
      <p className="tfh-delivery-note">Delivery is currently available within Abuja, Nigeria. Delivery charges are separate from product payment.</p>
    </section>

    <section className="tfh-contact-band" id="contact"><div><p className="tfh-kicker">WE ARE HERE TO HELP</p><h2>Ready to stock your kitchen?</h2><p>Speak with our team about products, orders and delivery.</p></div><a className="tfh-button tfh-button-light" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Chat with us on WhatsApp</a></section>

    <footer className="tfh-footer">
      <div className="tfh-footer-main"><div><Brand footer/><p>Fresh. Frozen. Trusted.</p></div><div><strong>Visit us</strong><p>Back of NYSC, Kubwa,<br/>before Golden Gate, Abuja, Nigeria.</p></div><div><strong>Call or WhatsApp</strong><p><a href="tel:+2348128507293">0812 850 7293</a><br/><a href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Message our team</a></p></div><div><strong>Opening hours</strong><p>Every day<br/>9:00am – 8:00pm</p></div><div><strong>Follow TFH</strong><StoreSocialLinks compact/></div></div>
      <div className="tfh-footer-bottom"><span>© {new Date().getFullYear()} The Farm House Frozen Food.</span><span>Fresh. Frozen. Trusted.</span></div>
    </footer>
  </main>;
}
