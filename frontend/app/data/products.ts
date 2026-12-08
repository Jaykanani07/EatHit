/* The product list shown on /products. A new entry adds its own two pages in the
   menu book, a contents line and a side tab. This is what the admin panel will
   supply later. */

export type Product = {
  id: string;
  name: string;
  line: string;
  desc: string;
  /** Page accent. Keep it dark enough for light text on the side tab. */
  color: string;
  notes: string[];
  pair: string;
  pouch: string;
  disc: string;
  doodle: "chilli" | "leaf" | "seed" | "garlic" | "wheat";
};

export const PRODUCTS: Product[] = [
  {
    id: "masala",
    name: "Masala",
    line: "the spicy one",
    desc: "Big spice, bigger crunch. Red chilli and warm spices roasted right into the dough.",
    color: "#C33130",
    notes: ["Red chilli", "Cumin", "Whole wheat"],
    pair: "Masala chai",
    pouch: "/images/products/masala-pouch.webp",
    disc: "/images/products/masala-khakhra.webp",
    doodle: "chilli",
  },
  {
    id: "methi",
    name: "Methi",
    line: "the herby one",
    desc: "Earthy and full of fenugreek leaves. The one everyone reaches for first.",
    color: "#2F7A32",
    notes: ["Fenugreek leaves", "Rock salt", "Whole wheat"],
    pair: "Morning tea",
    pouch: "/images/products/methi-pouch.webp",
    disc: "/images/products/methi-khakhra.webp",
    doodle: "leaf",
  },
  {
    id: "jeera",
    name: "Jeera",
    line: "the toasty one",
    desc: "A little cumin, a lot of character. Warm, nutty and easy on the stomach.",
    color: "#A55D06",
    notes: ["Roasted cumin", "Black pepper", "Whole wheat"],
    pair: "Evening chai",
    pouch: "/images/products/jeera-pouch.webp",
    disc: "/images/products/jeera-khakhra.webp",
    doodle: "seed",
  },
  {
    id: "lasan",
    name: "Lasan",
    line: "the garlicky one",
    desc: "A bold roasted garlic hit in every bite. Made for people who like it loud.",
    color: "#B5400F",
    notes: ["Roasted garlic", "Chilli", "Whole wheat"],
    pair: "Friends over",
    pouch: "/images/products/lasun-pouch.webp",
    disc: "/images/products/lasan-khakhra.webp",
    doodle: "garlic",
  },
  {
    id: "plain",
    name: "Plain",
    line: "the classic one",
    desc: "Pure, simple and timeless. Great on its own, better with pickle or butter.",
    color: "#8C5A1E",
    notes: ["Whole wheat", "Rock salt", "Nothing else"],
    pair: "Pickle",
    pouch: "/images/products/plain-pouch.webp",
    disc: "/images/products/plain-khakhra.webp",
    doodle: "wheat",
  },
];
