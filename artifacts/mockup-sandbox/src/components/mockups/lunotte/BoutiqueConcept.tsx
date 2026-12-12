import { useEffect, useMemo, useState } from "react";
import "./_group.css";
import "./boutiqueconcept.css";

type Colour = { name: string; hex: string; image?: string };
type Product = { id: string; name: string; descriptor: string; description: string; colours: Colour[]; photos: string[] };
type CartLine = { key: string; productId: string; colour: string; quantity: number };

const baseUrl = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;
const img = (name: string) => `${baseUrl}images/lunotte/${name}`;
const publicAsset = (name: string) => `${baseUrl}${name}`;
const products: Product[] = [
  { id: "structured", name: "Structured Handle Bag", descriptor: "A considered silhouette", description: "A sculptural crochet bag with a defined body and distinctive rounded handles. Each piece brings a tactile finish to everyday dressing.", colours: [
    { name: "Chocolate", hex: "#50352f", image: img("structured-chocolate.png") }, { name: "Burgundy", hex: "#642d3d", image: img("structured-burgundy.png") }, { name: "Cream", hex: "#efe5d5", image: img("structured-cream.png") }, { name: "Navy", hex: "#20283a", image: img("structured-navy.png") }, { name: "Black", hex: "#252321" }, { name: "Dusty Rose", hex: "#b98482" },
  ], photos: [img("structured-chocolate.png"), img("structured-burgundy.png"), img("structured-cream.png"), img("structured-navy.png")] },
  { id: "granny", name: "Granny Square Shoulder Bag", descriptor: "A modern heirloom", description: "A generous shoulder silhouette made distinctive by the timeless geometry of granny squares. A softly expressive piece with a hand-worked feel.", colours: [
    { name: "Cream", hex: "#e8ddcb", image: img("granny-cream.png") }, { name: "Black", hex: "#252321" }, { name: "Chocolate", hex: "#50352f" }, { name: "Burgundy", hex: "#642d3d" }, { name: "Sage", hex: "#89917b" }, { name: "Dusty Blue", hex: "#8b9fac" },
  ], photos: [img("granny-cream.png")] },
  { id: "drawstring", name: "Crochet Drawstring Bag", descriptor: "Soft shape, defined detail", description: "A relaxed drawstring shape with a gathered opening and easy, tactile character. Designed to move naturally from day plans to evening.", colours: [
    { name: "Burgundy", hex: "#642d3d", image: img("drawstring-burgundy.png") }, { name: "Dusty Blue", hex: "#879daa", image: img("drawstring-blue.png") }, { name: "Chocolate", hex: "#50352f", image: img("drawstring-chocolate.png") }, { name: "Black", hex: "#252321" }, { name: "Cream", hex: "#efe5d5" }, { name: "Olive", hex: "#77785f" },
  ], photos: [img("drawstring-burgundy.png"), img("drawstring-blue.png"), img("drawstring-chocolate.png")] },
  { id: "tote", name: "Crochet Tote Bag", descriptor: "Room for the everyday", description: "A generously proportioned crochet tote with a bright, joyful presence. The hand-worked texture makes a familiar shape feel entirely personal.", colours: [
    { name: "Bright Pink", hex: "#e84d96", image: img("tote-pink.png") }, { name: "Black", hex: "#252321" }, { name: "Chocolate", hex: "#50352f" }, { name: "Cream", hex: "#efe5d5" }, { name: "Burgundy", hex: "#642d3d" }, { name: "Lilac", hex: "#a69ab1" },
  ], photos: [img("tote-pink.png")] },
];
const navItems = ["Home", "Shop All", "Crochet Bags", "Crochet Blankets", "About", "Contact"];
const viewFor = (label: string) => label === "About" ? "about" : label === "Contact" ? "contact" : label.toLowerCase().replaceAll(" ", "-");

export function BoutiqueConcept() {
  const [view, setView] = useState("home");
  const [activeProductId, setActiveProductId] = useState("structured");
  const [selectedColour, setSelectedColour] = useState("Chocolate");
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [carousel, setCarousel] = useState(0);
  const [added, setAdded] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const activeProduct = products.find((product) => product.id === activeProductId) ?? products[0];
  const selected = activeProduct.colours.find((colour) => colour.name === selectedColour) ?? activeProduct.colours[0];

  useEffect(() => {
    try { const stored = localStorage.getItem("lunotte-demo-cart"); if (stored) setCart(JSON.parse(stored) as CartLine[]); }
    catch { setCart([]); }
  }, []);
  useEffect(() => { localStorage.setItem("lunotte-demo-cart", JSON.stringify(cart)); }, [cart]);
  const cartCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const go = (next: string) => { setView(next); setMenuOpen(false); setAdded(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openProduct = (product: Product) => {
    setActiveProductId(product.id);
    setSelectedColour(product.colours.find((colour) => colour.image)?.name ?? product.colours[0].name);
    setQuantity(1); go(`product:${product.id}`);
  };
  const addToCart = () => {
    const key = `${activeProduct.id}:${selectedColour}`;
    setCart((current) => {
      const match = current.find((line) => line.key === key);
      return match ? current.map((line) => line.key === key ? { ...line, quantity: line.quantity + quantity } : line)
        : [...current, { key, productId: activeProduct.id, colour: selectedColour, quantity }];
    });
    setAdded(true);
  };
  const updateLine = (key: string, amount: number) => setCart((current) => current.map((line) => line.key === key ? { ...line, quantity: Math.max(1, amount) } : line));
  const orderedProducts = products.map((_, index) => products[(index + carousel) % products.length]);
  const selectedImage = selected?.image;
  const productCard = (product: Product) => {
    const photo = product.colours.find((colour) => colour.image)?.image ?? product.photos[0];
    return <article className="product-card" key={product.id} onClick={() => openProduct(product)} tabIndex={0}
      onKeyDown={(event) => { if (event.key === "Enter") openProduct(product); }}>
      <div className="product-photo"><img src={photo} alt={product.name} /><span className="card-tag">Handmade crochet</span></div>
      <div className="product-meta"><h3>{product.name}</h3><p>Price to be confirmed</p></div>
    </article>;
  };
  const nav = <nav className={`nav ${menuOpen ? "open" : ""}`}>{navItems.map((item) =>
    <button key={item} onClick={() => go(viewFor(item))}>{item}</button>)}</nav>;

  return <div className="lunotte">
    <div className="announcement">Small-batch crochet · Made by hand, chosen by you</div>
    <header className="header">
      <button className="mobile-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
      <div className="wordmark" onClick={() => go("home")}>LUNOTTE</div>{nav}
      <div className="header-tools"><button className="header-action" onClick={() => go("shop-all")}>Discover</button><button className="header-action" onClick={() => go("cart")}>Bag <span className="bag-count">({cartCount})</span></button></div>
    </header>

    {view === "home" && <main className="page">
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">A little luxury, made slowly</span><h1 className="serif">Made by Hand.<br />Chosen by You.</h1>
          <p>Distinctive crochet pieces, thoughtfully made for the way you choose to carry your day.</p><button className="button-primary" onClick={() => go("shop-all")}>Shop the collection</button>
        </div>
        <div className="hero-image"><img src={img("structured-chocolate.png")} alt="Actual product photograph: structured crochet handle bag in chocolate" /><span className="hero-caption">The structured handle bag · product photograph</span></div>
      </section>

      <section className="concept-editorial" aria-label="Lifestyle concept imagery">
        <div className="concept-image-wrap"><img src={publicAsset("images/lunotte-boutique-variant-lifestyle.png")} alt="Lifestyle concept: a styled fashion scene with crochet bag, not a photograph of a specific product" />
          <span className="concept-stamp">LIFESTYLE CONCEPT<br /><small>Styled inspiration · not product photography</small></span>
        </div>
        <div className="concept-copy"><span className="eyebrow">A study in everyday rituals</span><h2 className="serif">Carry a little<br />of your own story.</h2>
          <p>A mood, a texture, a way of moving through the day. This imagined scene is here to set the feeling—not to represent an item for sale.</p>
          <button className="button-outline" onClick={() => go("shop-all")}>Shop the actual pieces</button>
          <span className="concept-disclosure">Concept imagery is clearly separated from all product photographs.</span>
        </div>
      </section>

      <section className="section">
        <div className="section-heading"><div><span className="eyebrow">The LUNOTTE edit</span><h2 className="serif">Pieces to keep close</h2></div>
          <div className="carousel-controls"><button aria-label="Previous products" onClick={() => setCarousel((carousel + products.length - 1) % products.length)}>‹</button><button aria-label="Next products" onClick={() => setCarousel((carousel + 1) % products.length)}>›</button></div>
        </div><div className="product-grid">{orderedProducts.map(productCard)}</div>
      </section>
      <section className="craft">
        <div className="craft-image"><img src={img("granny-cream.png")} alt="Actual product photograph: cream granny square shoulder bag, handmade crochet" /></div>
        <div className="craft-copy"><span className="eyebrow">Made slowly, kept longer</span><h2 className="serif">Texture you can feel.<br />Character you can keep.</h2>
          <p>Every loop and stitch brings a little individuality to the finished piece. LUNOTTE brings the intimacy of handwork into a more considered, quietly confident wardrobe.</p><button className="button-outline" onClick={() => go("about")}>The LUNOTTE story</button>
        </div>
      </section>
      <section className="section"><div className="section-heading"><div><span className="eyebrow">A closer look</span><h2 className="serif">The collection</h2></div><button className="button-outline" onClick={() => go("crochet-bags")}>Explore crochet bags</button></div><div className="product-grid">{products.slice(0, 4).map(productCard)}</div></section>
      <section className="newsletter"><span className="eyebrow">Notes from LUNOTTE</span><h2 className="serif">A softer kind of update.</h2><p>Leave your email to save your interest in the LUNOTTE journal.</p>
        <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); const email = String(data.get("email") ?? "").trim(); if (email) { const saved = JSON.parse(localStorage.getItem("lunotte-demo-interest") ?? "[]") as string[]; if (!saved.includes(email)) localStorage.setItem("lunotte-demo-interest", JSON.stringify([...saved, email])); setNewsletterMsg("Saved in this browser demo. No email was sent."); } }}>
          <input name="email" type="email" placeholder="Your email address" aria-label="Your email address" required /><button type="submit">Keep me posted</button>
        </form><p className="demo-note">{newsletterMsg || "Preview form only — no mailing list is connected."}</p>
      </section>
    </main>}

    {(view === "shop-all" || view === "crochet-bags") && <main className="page"><section className="catalog-head"><span className="eyebrow">The collection</span><h1 className="page-title serif">{view === "shop-all" ? "Shop all" : "Crochet bags"}</h1><p>Four distinct silhouettes. One considered approach to handwork.</p></section><section className="catalog-body"><div className="product-grid">{products.map(productCard)}</div></section></main>}
    {view === "crochet-blankets" && <main className="page editorial"><span className="eyebrow">Coming soon</span><h1 className="serif">A new kind of comfort.</h1><p>Our crochet blanket collection is in the making. We’ll share more when the pieces are ready. For now, explore the bags that are available to preview.</p><button className="button-primary" onClick={() => go("crochet-bags")}>Discover the bags</button></main>}
    {view.startsWith("product:") && <main className="page product-detail">
      <div className="detail-gallery">{selectedImage ? <div className="detail-image"><img src={selectedImage} alt={`Actual product photograph: ${activeProduct.name} in ${selectedColour}`} /></div> :
        <div className="detail-image colour-placeholder"><div><span className="swatch-dot" style={{ backgroundColor: selected?.hex }} /><p>Colour photograph coming soon</p></div></div>}
        {activeProduct.photos.filter((photo) => photo !== selectedImage).slice(0, 2).map((photo) => <div className="detail-image" key={photo}><img src={photo} alt={`Actual product photograph: ${activeProduct.name}`} /></div>)}
      </div>
      <section className="detail-panel"><span className="eyebrow">{activeProduct.descriptor}</span><h1 className="serif">{activeProduct.name}</h1><p className="price-note">Price to be confirmed</p><p className="detail-description">{activeProduct.description}</p>
        <span className="label">Choose a colour · {selectedColour}</span><div className="swatches">{activeProduct.colours.map((colour) => <button className={`swatch ${selectedColour === colour.name ? "selected" : ""}`} key={colour.name} onClick={() => { setSelectedColour(colour.name); setAdded(false); }} aria-label={`Choose ${colour.name}`} title={colour.name}><span className="swatch-dot" style={{ backgroundColor: colour.hex }} />{colour.name}</button>)}</div>
        {!selected?.image && <p className="selection-note">Visual preview — colour may vary. Photograph for this colour is coming soon; the available photograph is not recoloured.</p>}
        <span className="label">Quantity</span><div className="quantity-row"><button aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}>+</button></div>
        <button className="button-primary add-button" onClick={addToCart}>Add to bag</button>{added && <p className="added-msg">Added to your local preview bag.</p>}
      </section>
    </main>}
    {view === "cart" && <main className="page cart-page"><span className="eyebrow">Your selection</span><h1 className="serif">Shopping bag</h1>
      {cart.length === 0 ? <div className="empty-cart"><h2 className="serif">Nothing in your bag just yet.</h2><p>Take a look around and find a piece that feels like you.</p><button className="button-primary" onClick={() => go("shop-all")}>Explore the collection</button></div> : <>
        {cart.map((line) => { const product = products.find((item) => item.id === line.productId)!; const colour = product.colours.find((item) => item.name === line.colour)!; return <div className="cart-row" key={line.key}>
          {colour.image ? <img className="cart-thumb" src={colour.image} alt={`Actual product photograph: ${product.name} ${line.colour}`} /> : <div className="cart-thumb colour-placeholder"><span className="swatch-dot" style={{ backgroundColor: colour.hex }} /></div>}
          <div><h3>{product.name}</h3><p>Colour: {line.colour}</p><p>Price to be confirmed</p></div>
          <div className="cart-quantity"><button aria-label="Decrease item quantity" onClick={() => line.quantity === 1 ? setCart((items) => items.filter((item) => item.key !== line.key)) : updateLine(line.key, line.quantity - 1)}>−</button><span>{line.quantity}</span><button aria-label="Increase item quantity" onClick={() => updateLine(line.key, line.quantity + 1)}>+</button></div>
          <button className="remove-button" onClick={() => setCart((items) => items.filter((item) => item.key !== line.key))}>Remove</button>
        </div>; })}
        <div className="cart-checkout"><p>Pricing and checkout are unavailable in this design preview.<br />Your bag is saved on this device only.</p><button className="button-primary" onClick={() => go("shop-all")}>Continue browsing</button></div>
      </>}</main>}
    {view === "about" && <main className="page editorial"><span className="eyebrow">About LUNOTTE</span><h1 className="serif">The beauty of a thing made by hand.</h1><p>LUNOTTE is a crochet bag and blanket label for those drawn to texture, individuality and a quieter kind of luxury. Our pieces begin with the patient rhythm of handwork and take shape as objects to live with, carry and make your own.</p><div className="editorial-panel"><span className="eyebrow">Made by hand. Chosen by you.</span><h2 className="serif">A personal way to wear craft.</h2><p>Distinctive silhouettes meet the natural character of crochet. Select a colour that feels like yours and discover a piece with its own tactile point of view.</p><button className="button-outline" onClick={() => go("shop-all")}>Explore the collection</button></div></main>}
    {view === "contact" && <main className="page editorial"><span className="eyebrow">Contact</span><h1 className="serif">We’d love to hear from you.</h1><p>Send a note using this preview form. Your message will be saved only in this browser demo; it will not be sent to LUNOTTE.</p>
      <form className="contact-form" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); const entry = { name: data.get("name"), email: data.get("email"), message: data.get("message") }; const saved = JSON.parse(localStorage.getItem("lunotte-demo-messages") ?? "[]") as unknown[]; localStorage.setItem("lunotte-demo-messages", JSON.stringify([...saved, entry])); setContactMsg("Your message was saved in this browser demo only. It has not been sent."); form.reset(); }}>
        <label>Your name<input name="name" required /></label><label>Email address<input type="email" name="email" required /></label><label>Your note<textarea name="message" required /></label><button className="button-primary" type="submit">Save message locally</button>{contactMsg && <p className="form-feedback">{contactMsg}</p>}
      </form></main>}
    <footer className="footer"><div className="footer-top"><div><div className="footer-brand">LUNOTTE</div><p>Handmade crochet bags and blankets, with a distinctively personal touch.</p></div>
      <div className="footer-links">{navItems.slice(1).map((item) => <button key={item} onClick={() => go(viewFor(item))}>{item}</button>)}<button onClick={() => go("cart")}>Shopping bag</button></div></div><div className="copyright">© LUNOTTE · Design preview</div>
    </footer>
  </div>;
}
