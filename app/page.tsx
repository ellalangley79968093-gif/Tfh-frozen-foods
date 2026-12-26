const categories = [
  { name: "Chicken", note: "Everyday favourites", icon: "🍗" },
  { name: "Turkey", note: "For special meals", icon: "🦃" },
  { name: "Fish", note: "Fresh frozen picks", icon: "🐟" },
  { name: "Seafood", note: "A taste of the sea", icon: "🦐" },
  { name: "Sausages", note: "Quick and tasty", icon: "🌭" },
  { name: "Goat meat", note: "Rich, hearty flavour", icon: "🥩" },
  { name: "Eggs", note: "Kitchen essentials", icon: "🥚" },
];

const steps = [
  ["01", "Choose your products", "Browse our range and add your favourites to your cart."],
  ["02", "Pay for your products", "Pay the full product amount securely before dispatch."],
  ["03", "Receive your delivery", "We deliver within Abuja. Pay the delivery fee separately upon arrival."],
];

export default function Home() {
  return (
    <main>
      <div className="announcement">Quality frozen food, delivered across Abuja</div>
      <header className="site-header">
        <a className="brand" href="/" aria-label="TFH Frozen Food home">
          <span className="brand-mark">TFH</span>
          <span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#shop">Shop</a>
          <a href="#about">About us</a>
          <a href="#delivery">Delivery</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-cta" href="https://wa.me/2348128507293" target="_blank" rel="noreferrer">Order on WhatsApp <span>↗</span></a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> FRESH. FROZEN. TRUSTED.</p>
          <h1>Good food starts with <em>good choices.</em></h1>
          <p className="hero-description">Quality frozen proteins for the meals you love. Shop with confidence from The Farm House Frozen Food.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#shop">Explore our range <span>→</span></a>
            <a className="text-link" href="https://wa.me/2348128507293" target="_blank" rel="noreferrer">Chat with us <span>↗</span></a>
          </div>
          <div className="trust-row"><span>✓ Carefully handled</span><span>✓ Quality products</span><span>✓ Abuja delivery</span></div>
        </div>
        <div className="hero-art" aria-label="Illustration of frozen food ingredients">
          <div className="art-circle art-circle-one" />
          <div className="art-circle art-circle-two" />
          <div className="food-card food-card-main"><span>🍗</span><b>Quality proteins</b><small>For every kind of meal</small></div>
          <div className="food-float food-float-one">🐟</div>
          <div className="food-float food-float-two">🥦</div>
          <div className="fresh-stamp"><span>✳</span> GOODNESS<br/>IN EVERY<br/>ORDER</div>
        </div>
      </section>

      <section className="benefits" aria-label="Why shop with us">
        <div><span className="benefit-icon">❄</span><p><b>Quality frozen foods</b><small>Selected with care</small></p></div>
        <div><span className="benefit-icon">📍</span><p><b>Abuja-wide delivery</b><small>We bring it to your door</small></p></div>
        <div><span className="benefit-icon">♡</span><p><b>Friendly service</b><small>Here to make it easy</small></p></div>
      </section>

      <section className="section shop-section" id="shop">
        <div className="section-heading">
          <div><p className="eyebrow">SHOP THE RANGE</p><h2>Find something <em>delicious.</em></h2></div>
          <p>Explore our frozen food categories. Product listings and live prices are coming in the next build stage.</p>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <article className="category-card" key={category.name}>
              <div className="category-art"><span>{category.icon}</span></div>
              <div className="category-info"><div><h3>{category.name}</h3><p>{category.note}</p></div><span className="category-arrow">↗</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-band" id="about">
        <div className="about-emblem">TFH<span>✳</span></div>
        <div><p className="eyebrow">WELCOME TO THE FARM HOUSE</p><h2>Good food. Thoughtfully <em>handled.</em></h2><p>We bring together quality frozen proteins and helpful service to make stocking your kitchen easier. From chicken and turkey to fish, seafood and more, we are here for your everyday cooking needs.</p></div>
      </section>

      <section className="section delivery-section" id="delivery">
        <div className="section-heading centered"><div><p className="eyebrow">SIMPLE FROM START TO DOOR</p><h2>How ordering <em>works.</em></h2></div><p>Clear steps, so you know what to expect with every order.</p></div>
        <div className="steps-grid">{steps.map(([number, title, description]) => <article className="step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}</div>
        <p className="delivery-note">Delivery is currently available within Abuja, Nigeria. Delivery charges are separate from product payment.</p>
      </section>

      <section className="contact-band" id="contact">
        <div><p className="eyebrow">LET'S GET YOUR KITCHEN STOCKED</p><h2>Need a hand with your order?</h2><p>Talk to us on WhatsApp or visit us in Kubwa, Abuja.</p></div>
        <a className="button button-light" href="https://wa.me/2348128507293" target="_blank" rel="noreferrer">Chat on WhatsApp <span>↗</span></a>
      </section>

      <footer className="site-footer">
        <div className="footer-top"><a className="brand brand-footer" href="/"><span className="brand-mark">TFH</span><span className="brand-copy"><strong>THE FARM HOUSE</strong><small>FROZEN FOOD</small></span></a><p>Fresh. Frozen. Trusted.</p></div>
        <div className="footer-details"><div><b>Find us</b><p>Back of NYSC, Kubwa,<br/>before Golden Gate, Abuja, Nigeria.</p></div><div><b>Call or WhatsApp</b><p><a href="tel:+2348128507293">0812 850 7293</a><br/><a href="https://wa.me/2348128507293">Chat with us</a></p></div><div><b>Opening hours</b><p>Every day · 9:00am – 8:00pm</p></div><div><b>Follow TFH</b><p><a href="https://instagram.com/tfh_frozenfood" target="_blank" rel="noreferrer">Instagram</a> · <a href="https://tiktok.com/@tfh_frozenfood" target="_blank" rel="noreferrer">TikTok</a> · <a href="https://facebook.com/tfh_frozenfood" target="_blank" rel="noreferrer">Facebook</a></p></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} The Farm House Frozen Food.</span><span>Fresh. Frozen. Trusted.</span></div>
      </footer>
    </main>
  );
}
