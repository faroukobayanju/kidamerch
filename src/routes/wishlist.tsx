import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { categories, formatPrice } from "@/data/products";
import { useData } from "@/lib/data-store";
import { useStore } from "@/lib/store";
import { EASE } from "@/components/Reveal";
import { useCustomerAuth } from "@/lib/customer-auth";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — KIDA" },
      {
        name: "description",
        content:
          "Your saved KIDA pieces. Move items straight to the bag or keep them held for the next drop.",
      },
      { property: "og:title", content: "Wishlist — KIDA" },
      {
        property: "og:description",
        content: "Your saved KIDA pieces, ready to move to the bag.",
      },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const { getProductById } = useData();
  const { user } = useCustomerAuth();
  const reduce = useReducedMotion();
  const items = wishlist
    .map((id) => getProductById(id))
    .filter((product) => product !== undefined);
  const previews = items.length
    ? items.slice(0, 3).map((product) => ({ name: product.name, image: product.images[0] }))
    : categories.slice(0, 3).map((category) => ({ name: category.name, image: category.image }));

  return (
    <div className="-mt-24 bg-[#111113] text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-[#111113] px-5 pb-12 pt-32 sm:px-8 sm:pb-16 sm:pt-36">
        <div className="mx-auto grid max-w-[1500px] items-center gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="eyebrow flex items-center gap-2 text-[#9ec9ff]">
              <Heart size={13} /> Saved for later
            </p>
            <h1 className="mt-4 max-w-3xl font-sans text-5xl font-medium leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[5.8rem]">
              Keep the good ones close.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/65 sm:text-base sm:leading-7">
              Your shortlist of KIDA pieces you love. Come back when you’re ready to make one yours.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="eyebrow inline-flex h-12 items-center gap-3 rounded-full bg-white px-6 text-[10px] text-[#111113] transition-colors hover:bg-[#e9e7e2]"
              >
                Explore the collection <ArrowUpRight size={15} />
              </Link>
              <motion.span
                key={items.length}
                initial={reduce ? false : { opacity: 0, scale: 0.8, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="text-xs tabular-nums text-white/50"
              >
                {items.length} {items.length === 1 ? "piece" : "pieces"} saved
              </motion.span>
            </div>
            {!user && <div className="mt-6 max-w-lg rounded-xl border border-white/15 bg-white/[0.04] p-4">
              <p className="text-sm font-medium text-white/85">Keep your wishlist wherever you go.</p>
              <p className="mt-1 text-xs leading-5 text-white/50">Your guest wishlist stays on this device. Create a free account to sync it and keep future preorder and online payment features ready for you.</p>
              <Link to="/account" className="eyebrow mt-3 inline-flex items-center gap-2 text-[10px] text-[#9ec9ff]">Create an account <ArrowRight size={13} /></Link>
            </div>}
          </motion.div>

          <div className="grid grid-cols-3 items-center gap-3 sm:gap-4 lg:pl-4">
            {previews.map((preview, index) => (
              <motion.div
                key={`${preview.name}-${index}`}
                initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: index === 1 ? -12 : 12, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.12 + index * 0.1, ease: EASE }}
                className="relative aspect-[0.74] overflow-hidden rounded-2xl bg-[#e9e7e2]"
              >
                <img
                  src={preview.image}
                  alt={preview.name}
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="eyebrow absolute bottom-3 left-3 right-3 truncate text-[8px] text-white sm:bottom-4 sm:left-4 sm:right-4 sm:text-[9px]">
                  {preview.name}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-white/15 pb-5 sm:mb-9">
          <div>
            <p className="eyebrow text-[9px] text-white/45">Your collection</p>
            <h2 className="mt-2 font-sans text-2xl font-medium tracking-tight sm:text-3xl">
              Saved pieces
            </h2>
          </div>
          {items.length > 0 && (
            <Link
              to="/shop"
              className="eyebrow inline-flex items-center gap-2 pb-1 text-[9px] text-white/65 transition-colors hover:text-white sm:text-[10px]"
            >
              Keep browsing <ArrowRight size={14} />
            </Link>
          )}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {items.length === 0 ? (
            <motion.div
              key="empty"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.38, ease: EASE }}
              className="relative flex min-h-[330px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/12 bg-white/[0.035] px-6 py-16 text-center sm:min-h-[380px]"
            >
              <div className="pointer-events-none absolute inset-x-1/3 top-0 h-36 rounded-full bg-white/[0.04] blur-[75px]" />
              <motion.span
                {...(reduce ? {} : { animate: { y: [0, -5, 0], rotate: [0, -4, 4, 0] } })}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative grid h-16 w-16 place-items-center rounded-full border border-white/15 bg-white/[0.04]"
              >
                <Heart size={22} className="text-[#9ec9ff]" />
              </motion.span>
              <h3 className="relative mt-6 font-sans text-2xl font-medium tracking-tight sm:text-3xl">
                Your next favourite is out there.
              </h3>
              <p className="relative mt-3 max-w-sm text-sm leading-6 text-white/55">
                Tap the heart on anything you like and we’ll keep it here for you.
              </p>
              <Link
                to="/shop"
                className="eyebrow relative mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-white px-6 text-[10px] text-[#111113] transition-colors hover:bg-[#e9e7e2]"
              >
                Browse the collection <ArrowRight size={14} />
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="items"
              layout
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6"
            >
              <AnimatePresence initial={false}>
                {items.map((product, index) => (
                  <motion.article
                    key={product.id}
                    layout
                    initial={reduce ? false : { opacity: 0, y: 20, scale: 0.985 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.12 }}
                    {...(reduce ? {} : { exit: { opacity: 0, scale: 0.94, y: -10 }, whileHover: { y: -5 } })}
                    transition={{ duration: 0.38, delay: reduce ? 0 : (index % 3) * 0.06, ease: EASE }}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]"
                  >
                    <Link
                      to="/product/$id"
                      params={{ id: product.id }}
                      className="relative block aspect-[4/4.3] overflow-hidden bg-[#e9e7e2] p-2.5"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full rounded-xl object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]"
                      />
                      <span className="absolute left-5 top-5 rounded-full bg-[#111113]/80 px-3 py-1.5 text-[10px] text-white backdrop-blur-sm">
                        {product.category}
                      </span>
                    </Link>
                    <div className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to="/product/$id"
                            params={{ id: product.id }}
                            className="block truncate font-sans text-base font-medium tracking-tight transition-colors hover:text-[#b9d8ff]"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-1 text-sm font-medium tabular-nums text-white/75">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} from wishlist`}
                          onClick={() => toggleWishlist(product)}
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/55 transition-colors hover:border-white/40 hover:text-white"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="mt-5 flex gap-2">
                        <button
                          type="button"
                          disabled={!product.inStock}
                          onClick={() => {
                            addToCart(product, product.variants[0] ?? null);
                            toggleWishlist(product);
                          }}
                          className="eyebrow inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-[9px] text-[#111113] transition-colors hover:bg-[#e9e7e2] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35"
                        >
                          <ShoppingBag size={13} />
                          {product.inStock ? "Move to bag" : "Sold out"}
                        </button>
                        <Link
                          to="/product/$id"
                          params={{ id: product.id }}
                          aria-label={`View ${product.name}`}
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white hover:text-white"
                        >
                          <ArrowUpRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
