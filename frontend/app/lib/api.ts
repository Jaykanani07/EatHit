import { PRODUCTS, type Product } from "../data/products";

/* Where the EatHit backend lives. Set NEXT_PUBLIC_API_URL when it is deployed. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:4000").replace(/\/+$/, "");

/** A product image as an address the browser can load: "/images/..." files belong to the website itself. */
export const isRemoteImage = (src: string) => /^https?:\/\//i.test(src);

/** The products for the /products notebook, in notebook order. If the backend can't be reached,
    the built-in flavours are shown so the page never breaks. */
export async function fetchProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_URL}/api/products`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`Backend answered ${res.status}`);
    const data = (await res.json()) as { products: Product[] };
    return data.products;
  } catch {
    return PRODUCTS;
  }
}
