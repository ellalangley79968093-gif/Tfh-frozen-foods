import Link from "next/link";
import StoreSocialLinks from "../components/store-social-links";
import Icon from "../components/icon";
import { createSupabaseServerClient } from "../lib/supabase/server";

const categories = [
  { name: "Chicken", note: "Everyday favourites", image: "https://aviagen.com/assets/Product_Hero/2024/ProductHeroBird_800x700_Ross308__ScaleMaxWidthWzgwMF0.png" },
  { name: "Turkey", note: "For special meals", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Living_turkey.jpg" },
  { name: "Fish", note: "Frozen fish favourites", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Frozen_fish_in_ice1.jpg?width=700" },
  { name: "Seafood", note: "A taste of the sea", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Pacific_white_shrimp.jpg" },
  { name: "Sausages", note: "Quick and tasty", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sausages.jpg?width=700" },
  { name: "Goat meat", note: "Fresh and dried goat meat", image: "https://herdhealth.com/wp-content/uploads/2025/04/RAFA-4-768x432.png" },
  { name: "Beef", note: "Beef and cow-meat cuts", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Cattle_on_a_farm%2C_Nigeria.jpg?width=700" },
  { name: "Eggs", note: "Kitchen essentials", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Eggs_in_carton.jpg?width=700" },
];
const steps = [
  ["01", "Choose your products", "Browse our range and add your favourites to your cart."],
  ["02", "Pay for your products", "Pay the full product amount securely before dispatch."],
  ["03", "Receive your delivery", "We deliver within Abuja. Pay the delivery fee separately upon arrival."],
];
function Brand({ footer = false }: { footer?: boolean }) {
  return <a className={`brand ${footer ? "brand-footer" : ""}`} href="/" aria-label="The Farm House Frozen Food home">
    <span className="brand-mark" aria-hidden="true">TFH</span>
    <span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span>
  </a>;
}
export default async function Home() {
  let storefrontCategories = categories;
  try {
    const db = await createSupabaseServerClient();
    const { data } = await db.from("product_categories").select("name,slug,description,image_url").eq("is_active", true).is("archived_at",null).order("sort_order");
    if (data?.length) storefrontCategories = data.map((item) => {
      const fallback = categories.find((category) => category.name.toLowerCase() === item.name.toLowerCase() || category.name.toLowerCase().replaceAll(" ", "-") === item.slug)?.image;
      return { name: item.name, note: item.description || categories.find((category) => category.name.toLowerCase() === item.name.toLowerCase())?.note || "Browse our range", image: item.image_url || fallback || categories[0].image };
    });
  } catch { /* Keep the built-in category images if the public catalogue is unavailable. */ }
  return <main>
    <div className="announcement"><Icon name="snowflake" size={15}/> QUALITY FROZEN FOOD · PROUDLY SERVING ABUJA <Icon name="snowflake" size={15}/></div>
    <header className="site-header">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        <a href="/">Home</a>
        <details className="nav-shop"><summary>Shop <span>⌄</span></summary><div className="nav-dropdown">
          <a href="/shop/chicken">Chicken</a><a href="/shop/turkey">Turkey</a><a href="/shop/fish">Fish</a><a href="/shop/seafood">Seafood</a><a href="/shop/sausages">Sausages</a><a href="/shop/goat-meat">Goat Meat</a><a href="/shop/beef">Beef</a><a href="/shop/eggs">Eggs</a>
        </div></details>
        <Link href="/about">About us</Link><a href="#contact">Contact us</a><a href="#find-us">Find us</a>
      </nav>
      <a className="header-cta" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Order on WhatsApp <span>↗</span></a>
    </header>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">FRESH. FROZEN. TRUSTED.</p><h1>Good food starts with <em>good choices.</em></h1><p className="hero-description">Quality frozen proteins for the meals you love. Shop with confidence from The Farm House Frozen Food.</p><div className="hero-actions"><a className="button button-primary" href="#shop">Explore our range <span>→</span></a><a className="text-link" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Chat with us <span>↗</span></a></div><div className="trust-row"><span><Icon name="check" size={15}/> Carefully handled</span><span><Icon name="check" size={15}/> Quality products</span><span><Icon name="check" size={15}/> Abuja delivery</span></div></div>
      <div className="hero-art" aria-label="Animated frozen food illustration"><div className="art-circle art-circle-one" /><div className="art-circle art-circle-two" /><div className="hero-frozen-backdrop" aria-hidden="true"><Icon name="snowflake" size={110}/></div><div className="hero-orbit-rings" aria-hidden="true"><span className="hero-orbit-ring hero-orbit-ring-back" /><span className="hero-orbit-ring hero-orbit-ring-middle" /><span className="hero-orbit-ring hero-orbit-ring-front" /></div><div className="food-card food-card-main"><div className="hero-brand-lockup"><span className="hero-brand-mark">TFH</span><b>THE FARM HOUSE</b><small>FROZEN FOOD</small></div></div><div className="fresh-stamp"><span><Icon name="snowflake" size={18}/></span> GOODNESS<br/>IN EVERY<br/>ORDER</div></div>
    </section>
    <section className="benefits"><div><span className="benefit-icon"><Icon name="snowflake"/></span><p><b>Quality frozen foods</b><small>Selected with care</small></p></div><div><span className="benefit-icon"><Icon name="map-pin"/></span><p><b>Abuja-wide delivery</b><small>We bring it to your door</small></p></div><div><span className="benefit-icon"><Icon name="heart"/></span><p><b>Friendly service</b><small>Here to make it easy</small></p></div></section>
    <section className="section shop-section" id="shop"><div className="section-heading"><div><p className="eyebrow">SHOP THE RANGE</p><h2>Find something <em>delicious.</em></h2></div><p>Explore our frozen food categories and browse the available products, pack sizes and prices.</p></div><div className="category-grid">{storefrontCategories.map(category => <a className="category-card" key={category.name} href={`/shop/${category.name.toLowerCase().replaceAll(" ", "-")}`} aria-label={`Browse ${category.name}`}><div className="category-art"><img src={category.image} alt={`${category.name} category`} loading="lazy" decoding="async" /></div><div className="category-info"><div><h3>{category.name}</h3><p>{category.note}</p></div><span className="category-arrow">↗</span></div></a>)}</div></section>
    <section className="about-band"><div className="about-emblem">TFH<span><Icon name="snowflake" size={20}/></span></div><div><p className="eyebrow">WELCOME TO THE FARM HOUSE</p><h2>Good food. Thoughtfully <em>handled.</em></h2><p>We bring together quality frozen proteins and helpful service to make stocking your kitchen easier. From chicken and turkey to fish, seafood and more, we are here for your everyday cooking needs.</p><Link className="text-link" href="/about">Discover our story and customer reviews →</Link></div></section>
    <section className="section delivery-section" id="delivery"><div className="section-heading centered"><div><p className="eyebrow">SIMPLE FROM START TO DOOR</p><h2>How ordering <em>works.</em></h2></div><p>Clear steps, so you know what to expect with every order.</p></div><div className="steps-grid">{steps.map(([number,title,description]) => <article className="step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div><p className="delivery-note">Delivery is currently available within Abuja, Nigeria. Delivery charges are separate from product payment.</p></section>
    <section className="contact-band" id="contact"><div><p className="eyebrow">LET'S GET YOUR KITCHEN STOCKED</p><h2>Need a hand with your order?</h2><p>Talk to us on WhatsApp or visit us in Kubwa, Abuja.</p></div><a className="button button-light" href="https://wa.link/d265yg" target="_blank" rel="noreferrer">Chat on WhatsApp <span>↗</span></a></section>
    <footer className="site-footer" id="find-us"><div className="footer-top"><Brand footer /><p>Fresh. Frozen. Trusted.</p></div><div className="footer-details"><div><b>Find us</b><p>Back of NYSC, Kubwa,<br/>before Golden Gate, Abuja, Nigeria.</p></div><div><b>Call or WhatsApp</b><p><a href="tel:+2348128507293">0812 850 7293</a><br/><a href="https://wa.link/d265yg">Chat with us</a></p></div><div><b>Opening hours</b><p>Every day · 9:00am – 8:00pm</p></div><div><b>Follow TFH</b><StoreSocialLinks compact /></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} The Farm House Frozen Food.</span><span>Fresh. Frozen. Trusted.</span></div></footer>
  </main>;
}
