import MenuBook from "../components/MenuBook";
import { PRODUCTS } from "../data/products";

/* -------------------------------------------------------------------------- */
/*  EatHit — Products page. A showcase only: no cart, no prices.              */
/* -------------------------------------------------------------------------- */

export const metadata = {
  title: "Products — EatHit Lite | 100% Baked Not Fried Khakhra",
  description:
    "Five roasted khakhra flavours from EatHit: Masala, Methi, Jeera, Lasan and Plain. Thin, crisp and never fried.",
};

export default function ProductPage() {
  return (
    <main className="overflow-x-clip bg-[#F2E4D6] pt-20 pb-16 text-brand-dark">
      <h1 className="sr-only">EatHit khakhra menu</h1>
      <MenuBook products={PRODUCTS} />
    </main>
  );
}
