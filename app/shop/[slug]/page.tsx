import Link from "next/link";

const catalogue = [
  { slug: "chicken", name: "Chicken", icon: "🍗", description: "Explore our frozen chicken selection." },
  { slug: "turkey", name: "Turkey", icon: "🦃", description: "Turkey options for family meals and special occasions." },
  { slug: "fish", name: "Fish", icon: "🐟", description: "Browse our frozen fish selection." },
  { slug: "seafood", name: "Seafood", icon: "🦐", description: "Discover our seafood range." },
  { slug: "sausages", name: "Sausages", icon: "🌭", description: "Quick and tasty frozen options." },
  { slug: "goat-meat", name: "Goat meat", icon: "🥩", description: "Rich, hearty frozen goat meat." },
  { slug: "eggs", name: "Eggs", icon: "🥚", description: "A kitchen essential." },
];

export function generateStaticParams() {
  return catalogue.map(({ slug }) => ({ slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = catalogue.find((item) => item.slug === slug);

  if (!category) {
    return <main className="category-page"><p>We couldn't find that category.</p><Link href="/">Return to TFH homepage</Link></main>;
  }

  return (
    <main className="category-page">
      <header className="site-header">
        <Link className="brand" href="/" aria-label="The Farm House Frozen Food home">
          <span className="brand-mark">TFH</span>
          <span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span>
        </Link>
        <Link className="header-cta" href="/">Back to home <span>↗</span></Link>
      </header>
      <section className="category-page-hero">
        <p className="eyebrow">SHOP THE RANGE</p>
        <div className="category-page-icon" aria-hidden="true">{category.icon}</div>
        <h1>{category.name}</h1>
        <p>{category.description}</p>
        <p className="catalogue-notice">Our {category.name.toLowerCase()} product list and prices will appear here as the original TFH price list is added to the online catalogue.</p>
        <Link className="button button-primary" href="/">Explore other categories <span>→</span></Link>
      </section>
      <footer className="site-footer">
        <div className="footer-top"><Link className="brand brand-footer" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><p>Fresh. Frozen. Trusted.</p></div>
        <div className="footer-bottom"><span>Back of NYSC, Kubwa, before Golden Gate, Abuja.</span><a href="https://wa.me/2348128507293">WhatsApp 0812 850 7293</a></div>
      </footer>
    </main>
  );
}
