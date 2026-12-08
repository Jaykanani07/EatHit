import MenuBook from "../components/MenuBook";
import { PRODUCTS } from "../data/products";
import { pageMeta, jsonLd, SITE_URL, LEGAL_NAME } from "../site";

/* -------------------------------------------------------------------------- */
/*  EatHit — Products page. A showcase only: no cart, no prices.              */
/* -------------------------------------------------------------------------- */

export const metadata = pageMeta({
  title: "Khakhra Flavours — Masala, Methi, Jeera, Lasan and Plain",
  description:
    "Explore all five EatHit Lite khakhra flavours: spicy Masala, herby Methi, toasty Jeera, garlicky Lasan and classic Plain. Thin, crisp Gujarati khakhra — 100% roasted, never fried.",
  path: "/products",
});

const productsLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "EatHit Lite khakhra flavours",
  itemListElement: PRODUCTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Product",
      name: `EatHit Lite ${p.name} Khakhra`,
      description: p.desc,
      image: `${SITE_URL}${p.pouch}`,
      brand: { "@type": "Brand", name: "EatHit" },
      manufacturer: { "@type": "Organization", name: LEGAL_NAME },
      category: "Snacks > Khakhra",
      url: `${SITE_URL}/products`,
    },
  })),
};

export default function ProductPage() {
  return (
    <main className="overflow-x-clip bg-[#F2E4D6] pt-20 pb-16 text-brand-dark">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productsLd)} />
      <h1 className="sr-only">EatHit Lite khakhra flavours: Masala, Methi, Jeera, Lasan and Plain</h1>
      <MenuBook products={PRODUCTS} />
    </main>
  );
}
