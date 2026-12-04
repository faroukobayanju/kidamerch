import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  categories,
  formatPrice,
  PRICE_FALLBACK_MAX,
  PRICE_FALLBACK_MIN,
  type Category,
} from "@/data/products";
import { useData } from "@/lib/data-store";
import { ProductCard } from "@/components/ProductCard";
import { EASE } from "@/components/Reveal";

type Sort = "newest" | "price-asc" | "price-desc" | "popular";

/**
 * Price slider bounds, derived from the catalogue so the range always covers
 * every product. Rounded to the nearest ₦5,000 to match the slider step.
 * Falls back to a fixed range while the catalogue is empty, since Math.min of
 * an empty list returns Infinity and would hide everything.
 */
const round5k = (n: number, dir: "up" | "down") =>
  (dir === "up" ? Math.ceil(n / 5000) : Math.floor(n / 5000)) * 5000;

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): { category?: string } =>
    typeof search["category"] === "string" ? { category: search["category"] as string } : {},

  head: () => ({
    meta: [
      { title: "Shop All — KIDA" },
      {
        name: "description",
        content:
          "Browse every piece in the KIDA catalogue: apparel, figures, accessories and numbered prints. Filter by category, price and availability.",
      },
      { property: "og:title", content: "Shop All — KIDA" },
      {
        property: "og:description",
        content: "Every piece in the catalogue: apparel, figures, accessories and prints.",
      },
    ],
  }),
  component: Shop,
});

function Shop() {
  const search = Route.useSearch();
  const { storefrontProducts: products } = useData();
  const reduce = useReducedMotion();
  const initial = categories.find((c) => c.name === search.category)?.name;

  // Bounds follow the live catalogue, so the slider always covers every product.
  const [PRICE_MIN, PRICE_MAX] = useMemo(() => {
    if (!products.length) return [PRICE_FALLBACK_MIN, PRICE_FALLBACK_MAX];
    const prices = products.map((p) => p.price);
    return [round5k(Math.min(...prices), "down"), round5k(Math.max(...prices), "up")];
  }, [products]);

  const [selected, setSelected] = useState<Category[]>(initial ? [initial] : []);
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("newest");
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Widen the slider once products arrive, otherwise everything filters out.
  useEffect(() => setMaxPrice(PRICE_MAX), [PRICE_MAX]);
  useEffect(() => setSelected(initial ? [initial] : []), [initial]);

  const filtered = useMemo(() => {
    const list = products.filter(
      (p) =>
        (selected.length === 0 || selected.includes(p.category)) &&
        p.price <= maxPrice &&
        (!inStockOnly || p.inStock),
    );
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "popular") sorted.sort((a, b) => b.popularity - a.popularity);
    if (sort === "newest") sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    return sorted;
  }, [products, selected, maxPrice, inStockOnly, sort]);

  const reset = () => {
    setSelected([]);
    setMaxPrice(PRICE_MAX);
    setInStockOnly(false);
  };

  const filters = (
    <Filters
      selected={selected}
      setSelected={setSelected}
      maxPrice={maxPrice}
      setMaxPrice={setMaxPrice}
      inStockOnly={inStockOnly}
      setInStockOnly={setInStockOnly}
      reset={reset}
      countFor={(c) => products.filter((p) => p.category === c).length}
      priceMin={PRICE_MIN}
      priceMax={PRICE_MAX}
    />
  );

  return (
    <div className="-mt-24 bg-[#111113] text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-[#111113] px-5 pb-12 pt-32 sm:px-8 sm:pb-16 sm:pt-36">
        <div className="mx-auto grid max-w-[1500px] items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="eyebrow text-[#9ec9ff]">The KIDA collection</p>
            <h1 className="mt-4 max-w-3xl font-sans text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[5.8rem]">
              Find your <span className="text-[#9ec9ff]">next</span> favourite.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/65 sm:text-base sm:leading-7">
              Wear the stories you love. Browse original anime inspired jewellery and accessories
              made for your everyday.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  to="/shop"
                  search={{ category: category.name } as never}
                  className={`rounded-full border px-4 py-2.5 text-xs transition-colors duration-200 ${
                    selected.includes(category.name)
                      ? "border-white bg-white text-[#111113]"
                      : "border-white/25 text-white/75 hover:border-white/70 hover:text-white"
                  }`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-3 items-center gap-3 sm:gap-4 lg:pl-4">
            {categories.slice(0, 3).map((category, index) => (
              <motion.div
                key={category.name}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 + index * 0.1, ease: EASE }}
                className={index === 1 ? "-translate-y-5" : "translate-y-5"}
              >
                <Link
                  to="/shop"
                  search={{ category: category.name } as never}
                  className="group relative block aspect-[0.72] overflow-hidden rounded-2xl bg-[#e9e7e2]"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-1 text-white sm:bottom-4 sm:left-4 sm:right-4">
                    <span className="eyebrow text-[8px] sm:text-[9px]">{category.name}</span>
                    <ArrowUpRight size={14} />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-white/15 py-5 sm:py-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <p className="font-sans text-lg font-medium tracking-tight sm:text-xl">Shop all</p>
            <span className="h-4 w-px bg-white/20" />
            <p className="truncate text-xs text-white/55 tabular-nums">
              {filtered.length} of {products.length} pieces
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="eyebrow inline-flex h-10 items-center gap-2 rounded-full border border-white/30 px-3 text-[9px] transition-colors hover:bg-white hover:text-[#111113] lg:hidden sm:px-4"
            >
              <SlidersHorizontal size={14} /> Filters
            </button>
            <span className="eyebrow hidden text-[9px] text-white/45 lg:inline">Sort by</span>
            <label className="sr-only" htmlFor="shop-sort">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-10 max-w-[130px] rounded-full border border-white/25 bg-[#111113] px-3 text-[11px] text-white outline-none transition-colors focus:border-white/70 sm:max-w-none sm:px-4 sm:text-xs"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="popular">Popularity</option>
            </select>
          </div>
        </div>

        <div className="grid gap-8 py-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:py-10">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <div className="mb-5 flex items-center justify-between">
                <p className="eyebrow text-[10px] text-white/70">Refine</p>
                <button
                  type="button"
                  onClick={reset}
                  className="text-[11px] text-white/45 underline underline-offset-4 transition-colors hover:text-white"
                >
                  Reset
                </button>
              </div>
              {filters}
            </div>
          </aside>

          <div>
            {filtered.length === 0 ? (
              <EmptyResults onReset={reset} />
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-6"
              >
                <AnimatePresence initial={false}>
                  {filtered.map((p) => (
                    <motion.div
                      key={p.id}
                      layout
                      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.12, margin: "0px 0px -35px 0px" }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.42, ease: EASE }}
                    >
                      <ProductCard product={p} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-[85] bg-ink/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-[90] max-h-[85svh] overflow-y-auto rounded-t-[1.5rem] border-t border-border bg-background p-6 lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.38, ease: EASE }}
            >
              <div className="flex items-center justify-between pb-6">
                <p className="display-xl text-xl">Filters</p>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setDrawerOpen(false)}
                  className="grid h-11 w-11 place-items-center rounded-full border border-border"
                >
                  <X size={18} />
                </button>
              </div>
              {filters}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="eyebrow mt-8 h-14 w-full rounded-sm bg-primary text-primary-foreground"
              >
                Show {filtered.length} items <ArrowRight size={15} className="ml-2 inline" />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Filters({
  selected,
  setSelected,
  maxPrice,
  setMaxPrice,
  inStockOnly,
  setInStockOnly,
  reset,
  countFor,
  priceMin,
  priceMax,
}: {
  selected: Category[];
  setSelected: (next: Category[]) => void;
  maxPrice: number;
  setMaxPrice: (n: number) => void;
  inStockOnly: boolean;
  setInStockOnly: (b: boolean) => void;
  reset: () => void;
  countFor: (category: Category) => number;
  priceMin: number;
  priceMax: number;
}) {
  const toggle = (c: Category) =>
    setSelected(selected.includes(c) ? selected.filter((x) => x !== c) : [...selected, c]);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-[10px] text-muted-foreground">Category</p>
        <div className="mt-4 space-y-1">
          {categories.map((c) => {
            const active = selected.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggle(c.name)}
                aria-pressed={active}
                className={`flex h-11 w-full items-center justify-between rounded-sm px-3 text-sm transition-colors duration-150 ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                {c.name}
                <span className="text-xs opacity-70 tabular-nums">{countFor(c.name)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <p className="eyebrow text-[10px] text-muted-foreground">Max price</p>
          <p className="text-sm font-semibold tabular-nums text-primary">{formatPrice(maxPrice)}</p>
        </div>
        <input
          type="range"
          min={priceMin}
          max={priceMax}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum price"
          className="mt-4 h-11 w-full accent-[var(--primary)]"
        />
      </div>

      <div>
        <p className="eyebrow text-[10px] text-muted-foreground">Availability</p>
        <button
          type="button"
          onClick={() => setInStockOnly(!inStockOnly)}
          aria-pressed={inStockOnly}
          className="mt-4 flex h-11 w-full items-center gap-3 rounded-sm px-3 text-sm hover:bg-secondary"
        >
          <span
            className={`grid h-5 w-5 place-items-center rounded-sm border transition-colors duration-150 ${
              inStockOnly ? "border-primary bg-primary" : "border-border"
            }`}
          >
            {inStockOnly && (
              <span className="h-1.5 w-2.5 -translate-y-0.5 rotate-[-45deg] border-b-2 border-l-2 border-primary-foreground" />
            )}
          </span>
          In stock only
        </button>
      </div>

      <button
        type="button"
        onClick={reset}
        className="text-xs text-muted-foreground underline underline-offset-4 transition-colors duration-150 hover:text-primary"
      >
        Reset filters
      </button>
    </div>
  );
}

function EmptyResults({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-border py-24 text-center">
      <span className="display-xl text-6xl text-primary">00</span>
      <p className="mt-4 max-w-xs text-sm text-muted-foreground">
        Nothing matches those filters. Widen the price range or clear a category.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="eyebrow h-12 rounded-sm bg-primary px-6 text-primary-foreground"
        >
          Reset filters
        </button>
        <Link
          to="/"
          className="eyebrow inline-flex h-12 items-center rounded-sm border border-border px-6"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
