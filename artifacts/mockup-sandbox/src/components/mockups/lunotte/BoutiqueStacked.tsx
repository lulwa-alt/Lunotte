import { useEffect, useMemo, useState } from "react";
import "./boutique-stacked.css";

type Colour = { name: string; hex: string; image?: string };
type Product = { id: string; name: string; descriptor: string; description: string; colours: Colour[]; photos: string[] };
type CartLine = { key: string; productId: string; colour: string; quantity: number };

const image = (name: string) => `/__mockup/images/lunotte/${name}`;
const products: Product[] = [
  {
    id: "structured", name: "Structured Handle Bag", descriptor: "A considered silhouette",
    description: "A sculptural crochet bag with a defined body and distinctive rounded handles. Each piece brings a tactile finish to everyday dressing.",
    colours: [
      { name: "Chocolate", hex: "#50352f", image: image("structured-chocolate.png") },
      { name: "Burgundy", hex: "#642d3d", image: image("structured-burgundy.png") },
      { name: "Cream", hex: "#efe5d5", image: image("structured-cream.png") },
      { name: "Navy", hex: "#20283a", image: image("structured-navy.png") },
      { name: "Black", hex: "#252321" }, { name: "Dusty Rose", hex: "#b98482" },
    ],
    photos: [image("structured-chocolate.png"), image("structured-burgundy.png"), image("structured-cream.png"), image("structured-navy.png")],
  },
  {
    id: "granny", name: "Granny Square Shoulder Bag", descriptor: "A modern heirloom",
    description: "A generous shoulder silhouette made distinctive by the timeless geometry of granny squares. A softly expressive piece with a hand-worked feel.",
    colours: [
      { name: "Cream", hex: "#e8ddcb", image: image("granny-cream.png") },
      { name: "Black", hex: "#252321" }, { name: "Chocolate", hex: "#50352f" },
      { name: "Burgundy", hex: "#642d3d" }, { name: "Sage", hex: "#89917b" },
      { name: "Dusty Blue", hex: "#8b9fac" },
    ], photos: [image("granny-cream.png")],
  },
  {
    id: "drawstring", name: "Crochet Drawstring Bag", descriptor: "Soft shape, defined detail",
    description: "A relaxed drawstring shape with a gathered opening and easy, tactile character. Designed to move naturally from day plans to evening.",
    colours: [
      { name: "Burgundy", hex: "#642d3d", image: image("drawstring-burgundy.png") },
      { name: "Dusty Blue", hex: "#879daa", image: image("drawstring-blue.png") },
      { name: "Chocolate", hex: "#50352f", image: image("drawstring-chocolate.png") },
      { name: "Black", hex: "#252321" }, { name: "Cream", hex: "#efe5d5" }, { name: "Olive", hex: "#77785f" },
    ], photos: [image("drawstring-burgundy.png"), image("drawstring-blue.png"), image("drawstring-chocolate.png")],
  },
  {
    id: "tote", name: "Crochet Tote Bag", descriptor: "Room for the everyday",
    description: "A generously proportioned crochet tote with a bright, joyful presence. The hand-worked texture makes a familiar shape feel entirely personal.",
    colours: [
      { name: "Bright Pink", hex: "#e84d96", image: image("tote-pink.png") },
      { name: "Black", hex: "#252321" }, { name: "Chocolate", hex: "#50352f" },
      { name: "Cream", hex: "#efe5d5" }, { name: "Burgundy", hex: "#642d3d" }, { name: "Lilac", hex: "#a69ab1" },
    ], photos: [image("tote-pink.png")],
  },
];
const links = ["Home", "Shop All", "Crochet Bags", "Crochet Blankets", "About", "Contact"];
const route = (label: string) => label === "About" ? "about" : label === "Contact" ? "contact" : label.toLowerCase().replaceAll(" ", "-");

export function BoutiqueStacked() {
  const [view, setView] = useState("home");
  const [activeId, setActiveId] = useState("structured");
  const [colourName, setColourName] = useState("Chocolate");
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [carousel, setCarousel] = useState(0);
  const [added, setAdded] = useState(false);
  const [newsletterMsg, setNewsletterMsg] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const active = products.find((item) => item.id === activeId) ?? products[0];
  const selected = active.colours.find((item) => item.name === colourName) ?? active.colours[0];
  const count = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("lunotte-demo-cart");
      if (stored) setCart(JSON.parse(stored) as CartLine[]);
    } catch { setCart([]); }
  }, []);
  useEffect(() => { localStorage.setItem("lunotte-demo-cart", JSON.stringify(cart)); }, [cart]);

  const go = (next: string) => {
    setView(next);
    setMenuOpen(false);
    setAdded(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openProduct = (product: Product) => {
    setActiveId(product.id);
    setColourName(product.colours.find((item) => item.image)?.name ?? product.colours[0].name);
    setQuantity(1);
    go(`product:${product.id}`);
  };
  const addToBag = () => {
    const key = `${active.id}:${colourName}`;
    setCart((current) => {
      const found = current.find((line) => line.key === key);
      return found
        ? current.map((line) => line.key === key ? { ...line, quantity: line.quantity + quantity } : line)
        : [...current, { key, productId: active.id, colour: colourName, quantity }];
    });
    setAdded(true);
  };
  const card = (product: Product, index = 0) => {
    const photo = product.colours.find((item) => item.image)?.image ?? product.photos[0];
    return <button className={`bs-product bs-product-${index % 4}`} key={product.id} onClick={() => openProduct(product)}>
      <span className="bs-product-photo"><img src={photo} alt={product.name} /><span className="bs-photo-index">0{index + 1}</span></span>
      <span className="bs-product-caption"><strong>{product.name}</strong><span>Price to be confirmed <b aria-hidden="true">↗</b></span></span>
    </button>;
  };

  return <div className="boutique-stacked">
    <div className="bs-announcement">Small-batch crochet <i /> Made by hand, chosen by you</div>
    <header className="bs-header">
      <button className="bs-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? "Close" : "Menu"}</button>
      <button className="bs-wordmark" onClick={() => go("home")}>LUNOTTE<span>STUDIO</span></button>
      <nav className={menuOpen ? "bs-nav bs-nav-open" : "bs-nav"}>
        {links.map((label, index) => <button className={index === 0 && view === "home" ? "active" : ""} key={label} onClick={() => go(route(label))}><span>0{index + 1}</span>{label}</button>)}
      </nav>
      <button className="bs-bag" onClick={() => go("cart")}>Your bag <span>{String(count).padStart(2, "0")}</span></button>
    </header>

    {view === "home" && <main className="bs-main">
      <section className="bs-hero">
        <div className="bs-hero-image"><img src={image("structured-chocolate.png")} alt="Structured crochet handle bag in chocolate" /><span className="bs-image-note">01 / THE EVERYDAY OBJECT</span></div>
        <div className="bs-hero-copy">
          <span className="bs-kicker">A little luxury, made slowly</span>
          <h1>Made by hand.<br /><em>Chosen by you.</em></h1>
          <div className="bs-hero-bottom"><p>Distinctive crochet pieces, thoughtfully made for the way you choose to carry your day.</p><button className="bs-link-button" onClick={() => go("shop-all")}>Shop the collection <span>↗</span></button></div>
          <span className="bs-hero-number">01—04</span>
        </div>
      </section>

      <section className="bs-edit">
        <div className="bs-section-intro"><span className="bs-kicker">The LUNOTTE edit / 01</span><h2>Pieces to<br /><em>keep close.</em></h2><p>Four silhouettes. The small details make them yours.</p><div className="bs-controls"><button onClick={() => setCarousel((carousel + products.length - 1) % products.length)} aria-label="Previous products">←</button><span>0{carousel + 1} / 04</span><button onClick={() => setCarousel((carousel + 1) % products.length)} aria-label="Next products">→</button></div></div>
        <div className="bs-feature-products">
          {card(products[carousel], carousel)}
          <div className="bs-secondary-products">{[1, 2].map((step) => card(products[(carousel + step) % products.length], (carousel + step) % products.length))}</div>
        </div>
      </section>

      <section className="bs-craft">
        <div className="bs-craft-image"><img src={image("granny-cream.png")} alt="Cream granny square shoulder bag, handmade crochet" /><span>HANDWORK, IN EVERY LOOP</span></div>
        <div className="bs-craft-copy"><span className="bs-kicker">Made slowly, kept longer</span><h2>Texture you can feel.<br /><em>Character you can keep.</em></h2><p>Every loop and stitch brings a little individuality to the finished piece. LUNOTTE brings the intimacy of handwork into a more considered, quietly confident wardrobe.</p><button className="bs-link-button" onClick={() => go("about")}>The LUNOTTE story <span>↗</span></button><b className="bs-craft-mark">L.</b></div>
      </section>

      <section className="bs-collection">
        <div className="bs-collection-top"><span className="bs-kicker">A closer look / 02</span><h2>The collection,<br /><em>in good company.</em></h2><button className="bs-link-button" onClick={() => go("crochet-bags")}>Explore crochet bags <span>↗</span></button></div>
        <div className="bs-collection-grid">{products.map((product, index) => card(product, index))}</div>
      </section>

      <section className="bs-newsletter"><div><span className="bs-kicker">Notes from LUNOTTE</span><h2>A softer kind<br />of update.</h2></div><div className="bs-news-copy"><p>Leave your email to save your interest in the LUNOTTE journal.</p><form onSubmit={(event) => { event.preventDefault(); const email = String(new FormData(event.currentTarget).get("email") ?? "").trim(); if (!email) return; const saved = JSON.parse(localStorage.getItem("lunotte-demo-interest") ?? "[]") as string[]; if (!saved.includes(email)) localStorage.setItem("lunotte-demo-interest", JSON.stringify([...saved, email])); setNewsletterMsg("Saved in this browser demo. No email was sent."); }}><input name="email" type="email" placeholder="Your email address" aria-label="Your email address" required /><button type="submit">Keep me posted <span>↗</span></button></form><small>{newsletterMsg || "Preview form only — no mailing list is connected."}</small></div></section>
    </main>}

    {(view === "shop-all" || view === "crochet-bags") && <main className="bs-main bs-catalog"><span className="bs-kicker">The collection / 04 pieces</span><h1>{view === "shop-all" ? "Shop all" : "Crochet bags"}<em>, made slowly.</em></h1><p className="bs-catalog-lead">Four distinct silhouettes. One considered approach to handwork.</p><div className="bs-collection-grid">{products.map((product, index) => card(product, index))}</div></main>}
    {view === "crochet-blankets" && <main className="bs-main bs-editorial"><span className="bs-kicker">Coming soon / A new collection</span><h1>A new kind<br /><em>of comfort.</em></h1><p>Our crochet blanket collection is in the making. We’ll share more when the pieces are ready. For now, explore the bags that are available to preview.</p><button className="bs-link-button" onClick={() => go("crochet-bags")}>Discover the bags <span>↗</span></button></main>}

    {view.startsWith("product:") && <main className="bs-main bs-product-detail">
      <div className="bs-detail-gallery">{selected.image ? <div className="bs-detail-main"><img src={selected.image} alt={`${active.name} in ${colourName}`} /><span>THE OBJECT / {active.id.toUpperCase()}</span></div> : <div className="bs-detail-main bs-colour-placeholder"><i style={{ background: selected.hex }} /><span>Colour photograph coming soon</span></div>}{active.photos.filter((photo) => photo !== selected.image).slice(0, 2).map((photo) => <img className="bs-detail-thumb" src={photo} alt={`${active.name} product photograph`} key={photo} />)}</div>
      <section className="bs-detail-panel"><button className="bs-back" onClick={() => go("shop-all")}>← Back to collection</button><span className="bs-kicker">{active.descriptor}</span><h1>{active.name}</h1><p className="bs-price">Price to be confirmed</p><p className="bs-description">{active.description}</p><span className="bs-label">Colour / {colourName}</span><div className="bs-swatches">{active.colours.map((item) => <button className={colourName === item.name ? "chosen" : ""} key={item.name} onClick={() => { setColourName(item.name); setAdded(false); }} aria-label={`Choose ${item.name}`} title={item.name}><i style={{ background: item.hex }} />{item.name}</button>)}</div>{!selected.image && <p className="bs-notice">Colour preview only. A photograph for this colour is coming soon; the available photograph is not recoloured.</p>}<span className="bs-label">Quantity</span><div className="bs-quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Increase quantity">+</button></div><button className="bs-add" onClick={addToBag}>Add to your bag <span>↗</span></button>{added && <p className="bs-notice">Added to your local preview bag.</p>}</section>
    </main>}

    {view === "cart" && <main className="bs-main bs-cart"><span className="bs-kicker">Your selection / {count} pieces</span><h1>Your bag.</h1>{cart.length === 0 ? <div className="bs-empty"><h2>Nothing in your bag just yet.</h2><p>Take a look around and find a piece that feels like you.</p><button className="bs-link-button" onClick={() => go("shop-all")}>Explore the collection <span>↗</span></button></div> : <><div className="bs-cart-list">{cart.map((line) => { const product = products.find((item) => item.id === line.productId)!; const shade = product.colours.find((item) => item.name === line.colour)!; return <article className="bs-cart-row" key={line.key}>{shade.image ? <img src={shade.image} alt={`${product.name} ${line.colour}`} /> : <div className="bs-cart-placeholder"><i style={{ background: shade.hex }} /></div>}<div className="bs-cart-info"><span className="bs-kicker">{line.colour}</span><h2>{product.name}</h2><p>Price to be confirmed</p></div><div className="bs-cart-controls"><button aria-label="Decrease item quantity" onClick={() => line.quantity === 1 ? setCart((all) => all.filter((item) => item.key !== line.key)) : setCart((all) => all.map((item) => item.key === line.key ? { ...item, quantity: item.quantity - 1 } : item))}>−</button><span>{line.quantity}</span><button aria-label="Increase item quantity" onClick={() => setCart((all) => all.map((item) => item.key === line.key ? { ...item, quantity: item.quantity + 1 } : item))}>+</button></div><button className="bs-remove" onClick={() => setCart((all) => all.filter((item) => item.key !== line.key))}>Remove</button></article>; })}</div><div className="bs-cart-note"><p>Pricing and checkout are unavailable in this design preview.<br />Your bag is saved on this device only.</p><button className="bs-link-button" onClick={() => go("shop-all")}>Continue browsing <span>↗</span></button></div></>}</main>}

    {view === "about" && <main className="bs-main bs-editorial"><span className="bs-kicker">About LUNOTTE</span><h1>The beauty of<br />a thing <em>made by hand.</em></h1><p>LUNOTTE is a crochet bag and blanket label for those drawn to texture, individuality and a quieter kind of luxury. Our pieces begin with the patient rhythm of handwork and take shape as objects to live with, carry and make your own.</p><div className="bs-story-note"><span className="bs-kicker">Made by hand. Chosen by you.</span><h2>A personal way<br />to wear craft.</h2><p>Distinctive silhouettes meet the natural character of crochet. Select a colour that feels like yours and discover a piece with its own tactile point of view.</p><button className="bs-link-button" onClick={() => go("shop-all")}>Explore the collection <span>↗</span></button></div></main>}

    {view === "contact" && <main className="bs-main bs-editorial"><span className="bs-kicker">Contact / A note to the studio</span><h1>We’d love<br />to hear <em>from you.</em></h1><p>Send a note using this preview form. Your message will be saved only in this browser demo; it will not be sent to LUNOTTE.</p><form className="bs-contact" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); const entry = { name: data.get("name"), email: data.get("email"), message: data.get("message") }; const saved = JSON.parse(localStorage.getItem("lunotte-demo-messages") ?? "[]") as unknown[]; localStorage.setItem("lunotte-demo-messages", JSON.stringify([...saved, entry])); setContactMsg("Your message was saved in this browser demo only. It has not been sent."); form.reset(); }}><label>Your name<input name="name" required /></label><label>Email address<input type="email" name="email" required /></label><label>Your note<textarea name="message" required /></label><button className="bs-link-button" type="submit">Save message locally <span>↗</span></button>{contactMsg && <p>{contactMsg}</p>}</form></main>}

    <footer className="bs-footer"><div><button className="bs-footer-mark" onClick={() => go("home")}>LUNOTTE</button><p>Handmade crochet bags and blankets, with a distinctively personal touch.</p></div><div className="bs-footer-links">{links.slice(1).map((label) => <button key={label} onClick={() => go(route(label))}>{label}</button>)}<button onClick={() => go("cart")}>Shopping bag ({count})</button></div><small>© LUNOTTE · Design preview</small></footer>
  </div>;
}
