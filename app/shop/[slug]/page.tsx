import Link from "next/link";

const catalogue = [
  {
    "slug": "chicken",
    "name": "Chicken",
    "icon": "🍗",
    "description": "Our frozen chicken cuts and portions.",
    "products": [
      {
        "name": "Chicken Wings",
        "pack": "1kg",
        "price": "₦8,000",
        "image": "https://tableviewbutchery.co.za/wp-content/uploads/2020/02/Chicken-Wings-Frozen-.png",
        "visual": "🍗"
      },
      {
        "name": "Chicken Drumstick",
        "pack": "1kg",
        "price": "₦8,500",
        "image": "https://tableviewbutchery.co.za/wp-content/uploads/2020/02/Chicken-Drumsticks-Frozen-.png",
        "visual": "🍗"
      },
      {
        "name": "Chicken",
        "pack": "1kg",
        "price": "₦5,200",
        "image": "https://www.excessrawfoods.com/wp-content/uploads/2020/01/whole-frozeen-chicken.png",
        "visual": "🐔"
      },
      {
        "name": "Chicken Breast",
        "pack": "1kg",
        "price": "₦8,000",
        "image": "https://fishandmore.co.uk/wp-content/uploads/2021/08/fishmonger-near-me-frozen-chicken-breast.jpg",
        "visual": "🍗"
      },
      {
        "name": "Chicken Gizzard",
        "pack": "1kg",
        "price": "₦6,500",
        "image": "https://www.excessrawfoods.com/wp-content/uploads/2019/11/Chicken-Gizzard.jpg",
        "visual": "🥩"
      }
    ]
  },
  {
    "slug": "turkey",
    "name": "Turkey",
    "icon": "🦃",
    "description": "Turkey portions for family meals and special occasions.",
    "products": [
      {
        "name": "Turkey",
        "pack": "1kg",
        "price": "₦11,000",
        "visual": "🦃"
      },
      {
        "name": "Turkey Gizzard",
        "pack": "1kg",
        "price": "₦10,000",
        "visual": "🥩"
      }
    ]
  },
  {
    "slug": "fish",
    "name": "Fish",
    "icon": "🐟",
    "description": "Explore our selection of frozen fish.",
    "products": [
      {
        "name": "Titus Fish",
        "pack": "1kg",
        "price": "₦11,000",
        "visual": "🐟"
      },
      {
        "name": "Kampala",
        "pack": "1kg",
        "price": "₦6,200",
        "visual": "🐟"
      },
      {
        "name": "Kpanla",
        "pack": "1kg",
        "price": "₦5,800",
        "visual": "🐟"
      },
      {
        "name": "Kote",
        "pack": "1kg",
        "price": "₦6,500",
        "visual": "🐟"
      },
      {
        "name": "Hake",
        "pack": "1kg",
        "price": "₦5,700",
        "visual": "🐟"
      },
      {
        "name": "Tilapia",
        "pack": "1kg",
        "price": "₦5,500",
        "visual": "🐟"
      },
      {
        "name": "Croaker",
        "pack": "1kg",
        "price": "₦6,000",
        "visual": "🐟"
      },
      {
        "name": "Shawa",
        "pack": "1kg",
        "price": "₦4,000",
        "visual": "🐟"
      }
    ]
  },
  {
    "slug": "seafood",
    "name": "Seafood",
    "icon": "🦐",
    "description": "Discover our seafood range.",
    "products": [
      {
        "name": "Shrimps",
        "pack": "250g pack",
        "price": "₦3,000",
        "visual": "🦐"
      },
      {
        "name": "Shrimps",
        "pack": "500g pack",
        "price": "₦6,000",
        "visual": "🦐"
      },
      {
        "name": "Snails",
        "pack": "Pack of 5",
        "price": "₦6,500",
        "visual": "🐚"
      }
    ]
  },
  {
    "slug": "sausages",
    "name": "Sausages",
    "icon": "🌭",
    "description": "Quick and tasty frozen options.",
    "products": [
      {
        "name": "Mini Sausages",
        "pack": "Pack",
        "price": "₦2,500",
        "visual": "🌭"
      }
    ]
  },
  {
    "slug": "goat-meat",
    "name": "Goat Meat",
    "icon": "🥩",
    "description": "Goat meat, including dried goat meat.",
    "products": [
      {
        "name": "Goat Meat",
        "pack": "1kg",
        "price": "₦9,000",
        "visual": "🥩"
      },
      {
        "name": "Dry Goat Meat",
        "pack": "0.5kg",
        "price": "₦12,000",
        "visual": "🥩"
      }
    ]
  },
  {
    "slug": "beef",
    "name": "Beef",
    "icon": "🥩",
    "description": "Beef and cow-meat cuts, including dry cow meat.",
    "products": [
      {
        "name": "Beef with Skin",
        "pack": "1kg",
        "price": "₦8,000",
        "visual": "🥩"
      },
      {
        "name": "Intestine",
        "pack": "1kg",
        "price": "₦7,000",
        "visual": "🥩"
      },
      {
        "name": "Tail",
        "pack": "1 piece",
        "price": "₦10,000",
        "visual": "🦴"
      },
      {
        "name": "Leg",
        "pack": "1kg",
        "price": "₦10,000",
        "visual": "🥩"
      },
      {
        "name": "Head",
        "pack": "1kg",
        "price": "₦10,000",
        "visual": "🥩"
      },
      {
        "name": "Biscuit Bone",
        "pack": "1kg",
        "price": "₦6,000",
        "visual": "🦴"
      },
      {
        "name": "Dry Cow Meat",
        "pack": "1kg",
        "price": "₦15,000",
        "visual": "🥩"
      }
    ]
  },
  {
    "slug": "eggs",
    "name": "Eggs",
    "icon": "🥚",
    "description": "A kitchen essential.",
    "products": [
      {
        "name": "Eggs",
        "pack": "1 crate",
        "price": "₦5,800",
        "visual": "🥚"
      }
    ]
  }
];

export function generateStaticParams() {
  return catalogue.map(({ slug }) => ({ slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = catalogue.find((item) => item.slug === slug);
  if (!category) return <main className="category-page"><p>Category not found.</p><Link href="/">Return home</Link></main>;

  return <main className="category-page">
    <header className="site-header">
      <Link className="brand" href="/" aria-label="The Farm House Frozen Food home"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link>
      <Link className="header-cta" href="/">Back to home <span>↗</span></Link>
    </header>
    <section className="catalogue-heading">
      <p className="eyebrow">SHOP THE RANGE</p><div className="category-page-icon" aria-hidden="true">{category.icon}</div>
      <h1>{category.name}</h1><p>{category.description}</p>
    </section>
    <section className="product-catalogue" aria-label={category.name + " products"}>
      <div className="product-grid">{category.products.map((product,index) => <article className="product-card" key={product.name + product.pack}>
        <div className="product-visual" role="img" aria-label={product.name}>{"image" in product && product.image ? <img src={product.image} alt={product.name} loading="eager" referrerPolicy="no-referrer" /> : <span>{product.visual}</span>}<small>TFH FROZEN FOOD</small></div>
        <div className="product-details"><h2>{product.name}</h2><p className="product-pack">{product.pack}</p><p className="product-price">{product.price}</p>
        <Link className="product-order" href="https://wa.link/d265yg" target="_blank">Enquire on WhatsApp <span>↗</span></Link></div>
      </article>)}</div>
      <aside className="price-note"><strong>PLEASE NOTE</strong><p>Prices are subject to market changes. Some products, especially fish and chicken, may weigh more than 1kg. Where this happens, the total price will be calculated using the actual weight supplied.</p></aside>
    </section>
    <nav className="category-switcher" aria-label="Browse other categories"><span>Explore more categories</span><div>{catalogue.filter(item => item.slug !== slug).map(item => <Link href={"/shop/" + item.slug} key={item.slug}>{item.name}</Link>)}</div></nav>
    <footer className="site-footer"><div className="footer-top"><Link className="brand brand-footer" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></Link><p>Fresh. Frozen. Trusted.</p></div><div className="footer-bottom"><span>Back of NYSC, Kubwa, before Golden Gate, Abuja.</span><a href="https://wa.link/d265yg">WhatsApp 0812 850 7293</a></div></footer>
  </main>;
}
