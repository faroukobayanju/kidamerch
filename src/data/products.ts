export const CATEGORY_NAMES = [
  "Necklaces",
  "Rings",
  "Earrings",
  "Figures",
  "Keychains",
  "Accessories",
] as const;

export type Category = (typeof CATEGORY_NAMES)[number];

export type Product = {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  images: string[];
  variants: string[];
  inStock: boolean;
  popularity: number;
  createdAt: string;
  tag?: string;
};

/**
 * Live catalogue registry.
 *
 * The real catalogue is owned by the data store (backed by Supabase). This
 * array mirrors it so non-reactive helpers like `getProduct` — used by the cart
 * and wishlist to rehydrate saved ids — can resolve products without needing
 * access to React context. Components that must re-render on catalogue changes
 * should read `storefrontProducts` from `useData()` instead of this array.
 */
export const products: Product[] = [];

/** Replaces the registry contents in place, keeping the exported reference stable. */
export function setCatalogue(next: Product[]) {
  products.length = 0;
  products.push(...next);
}

export const categories: { name: Category; blurb: string; image: string }[] = [
  { name: "Necklaces", blurb: "Anime pendants & chains", image: "/merch/cutouts/1688_image_share_001d6412dda8f8327ca9801b66898fc7.png" },
  { name: "Rings", blurb: "Character rings & bands", image: "/merch/cutouts/1688_image_share_2187685aa682c6f396bbf7f0c1789c98.png" },
  { name: "Earrings", blurb: "Anime-inspired earrings", image: "/merch/1688_image_share_956963fdfa9280ef285a5ecdaa90e2e3.jpg" },
  { name: "Figures", blurb: "Collectible character figures", image: "/merch/cutouts/1688_image_share_0f72c565085905de8d883b0e6f6d7395.png" },
  { name: "Keychains", blurb: "Small keepsakes for your keys", image: "/merch/cutouts/1688_image_share_0d69884cc25d9c72512000af2b180738.png" },
  { name: "Accessories", blurb: "Wearables, caps & everyday extras", image: "/merch/cutouts/1688_image_share_1255005fdd3b705de0f80fcf46d7bd54.png" },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);

/** Price slider bounds used when the catalogue is empty. */
export const PRICE_FALLBACK_MIN = 0;
export const PRICE_FALLBACK_MAX = 500_000;

/** All KIDA pricing is in Nigerian Naira. */
export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
