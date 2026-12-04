import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { categories } from "@/data/products";
import { useData } from "@/lib/data-store";
import { ProductCard } from "@/components/ProductCard";
import { Reveal, Stagger, StaggerItem, EASE, MouseTilt, Magnetic } from "@/components/Reveal";
import { useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KIDA — Anime Merch" },
      {
        name: "description",
        content:
          "Wear the worlds you love. Shop original anime inspired jewellery and accessories from KIDA.",
      },
      { property: "og:title", content: "KIDA — Anime Merch" },
      {
        property: "og:description",
        content: "Original anime inspired jewellery and accessories, made for your everyday story.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="home-editorial">
      <ScrollProgress />
      <Hero />
      <Ticker />
      <MerchSpotlight />
      <NewArrivals />
      <CategoryTiles />
      <BrandStory />
    </div>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return <motion.div aria-hidden="true" className="home-scroll-progress" style={{ scaleX: scrollYProgress }} />;
}

function OrbitGraphic({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg aria-hidden="true" viewBox="0 0 320 320" fill="none" className={`pointer-events-none absolute ${className}`} animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }}>
      <circle cx="160" cy="160" r="116" stroke="currentColor" strokeOpacity=".2" />
      <circle cx="160" cy="160" r="82" stroke="currentColor" strokeOpacity=".12" />
      <ellipse cx="160" cy="160" rx="145" ry="48" transform="rotate(-35 160 160)" stroke="currentColor" strokeOpacity=".18" />
      <ellipse cx="160" cy="160" rx="145" ry="48" transform="rotate(35 160 160)" stroke="currentColor" strokeOpacity=".12" />
      <circle cx="250" cy="79" r="5" fill="currentColor" fillOpacity=".55" />
      <circle cx="87" cy="231" r="3" fill="currentColor" fillOpacity=".45" />
      <path d="M160 30v18M160 272v18M30 160h18M272 160h18" stroke="currentColor" strokeOpacity=".22" />
    </motion.svg>
  );
}

function MerchSpotlight() {
  const reduce = useReducedMotion();
  const picks = [
    { image: "/merch/cutouts/1688_image_share_1255005fdd3b705de0f80fcf46d7bd54.png", label: "Fanwear" },
    { image: "/merch/cutouts/1688_image_share_2145d0005b77ac39e8d4cecd95aeca8c.png", label: "Graphic tees" },
    { image: "/merch/cutouts/1688_image_share_27ca491fadcb7ea3704ceff6b05ee3b9.png", label: "Caps & beanies" },
    { image: "/merch/cutouts/1688_image_share_33ba4b5f8712162c6b7cc617a0a5b861.png", label: "Collectibles" },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-[#102b4d] px-4 py-12 text-white sm:px-8 sm:py-24">
      <OrbitGraphic className="-right-24 -top-32 z-0 w-[420px] text-[#9ec9ff] opacity-50 sm:right-0 sm:top-0" />
      <div className="relative z-10 mx-auto grid max-w-[1500px] items-center gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <p className="eyebrow flex items-center gap-2 text-[#9ec9ff]"><Sparkles size={13} /> KIDA / FIELD NOTES</p>
          <h2 className="mt-3 max-w-xl font-sans text-3xl font-medium leading-[1.04] tracking-tight sm:mt-4 sm:text-6xl">
            Your fandom,<br /><span className="text-[#9ec9ff]">in the details.</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/65 sm:mt-5 sm:text-base sm:leading-7">
            Wearable pieces and little collectibles inspired by the worlds you love. Find a new favourite for your everyday rotation.
          </p>
          <Magnetic><Link to="/shop" className="eyebrow mt-7 inline-flex h-12 items-center gap-3 rounded-full border border-white/30 px-6 text-[10px] transition-colors hover:border-white hover:bg-white hover:text-[#111113]">Explore the collection <ArrowUpRight size={15} /></Link></Magnetic>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {picks.map((pick, index) => (
            <motion.div
              key={pick.label}
              initial={reduce ? false : { opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, delay: index * 0.09, ease: EASE }}
              className={`group relative aspect-[1.05] overflow-hidden rounded-lg border border-white/10 bg-[#e9e7e2] sm:aspect-[1.13] sm:rounded-xl ${index % 2 ? "sm:translate-y-8" : ""}`}
            >
              <MouseTilt className="absolute inset-0">
                <img src={pick.image} alt={pick.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <span className="eyebrow absolute bottom-3 left-3 rounded-full border border-white/20 bg-[#242428]/90 px-3 py-2 text-[8px] text-white backdrop-blur sm:bottom-4 sm:left-4 sm:text-[9px]">{pick.label}</span>
              </MouseTilt>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroParallax = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 48]);
  const [heroImage, setHeroImage] = useState(0);
  const heroImages = [
    { src: "/merch/1688_image_share_e517d9784410b380980220a5b9f9472a.jpg", alt: "Anime graphic jersey" },
    { src: "/merch/1688_image_share_001d6412dda8f8327ca9801b66898fc7.jpg", alt: "Anime pendant necklace" },
    { src: "/merch/1688_image_share_0f72c565085905de8d883b0e6f6d7395.jpg", alt: "Collectible anime figure" },
    { src: "/merch/1688_image_share_27ca491fadcb7ea3704ceff6b05ee3b9.jpg", alt: "Anime cap" },
  ];
  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => setHeroImage((current) => (current + 1) % heroImages.length), 4000);
    return () => window.clearInterval(timer);
  }, [reduce, heroImages.length]);
  const lead = {
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: 0.1, ease: EASE },
  };

  return (
    <section ref={heroRef} className="relative -mt-24 isolate overflow-hidden bg-[#111113] text-white">
      <div className="relative z-10 mx-auto grid min-h-0 max-w-[1600px] grid-cols-1 items-center gap-8 px-4 pb-10 pt-28 sm:gap-10 sm:px-8 sm:pb-16 sm:pt-12 lg:min-h-[min(830px,calc(100svh-5rem))] lg:grid-cols-[minmax(0,1.35fr)_minmax(290px,0.65fr)] lg:gap-12 lg:px-12 lg:pb-24 lg:pt-14">
        <div className="relative flex min-h-[430px] items-center sm:min-h-[560px] lg:min-h-[660px]">
          <div className="absolute left-0 top-1/2 z-20 hidden -translate-y-1/2 items-center gap-3 text-white/70 lg:flex">
            <span className="h-px w-9 bg-white/40" />
            <span className="eyebrow text-[9px]">01 / 04</span>
          </div>
          <motion.div
            {...lead}
            style={{ y: heroParallax }}
            className="absolute left-[8%] top-[2%] z-10 h-[76%] w-[86%] overflow-hidden rounded-2xl border-[3px] border-[#e9e7e2] bg-[#e9e7e2] shadow-[0_24px_80px_rgba(0,0,0,.36)] sm:left-[17%] sm:top-[4%] sm:h-[80%] sm:w-[68%] sm:rounded-[1.2rem] sm:border-[5px] lg:left-[19%] lg:top-[1%] lg:h-[88%] lg:w-[59%]"
          >
            <motion.img
              key={heroImages[heroImage].src}
              src={heroImages[heroImage].src}
              alt={heroImages[heroImage].alt}
              initial={reduce ? false : { opacity: 0, scale: 1.025 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="hero-main-image-bob h-full w-full rounded-[0.7rem] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-[7px] text-[#111113] sm:bottom-5 sm:left-5 sm:px-4 sm:py-2 sm:text-[9px]">
              Original pieces · Made for fans
            </span>
          </motion.div>

          <motion.h1
            {...lead}
            transition={{ ...lead.transition, delay: 0.24 }}
            className="display-xl relative z-20 -ml-1 mt-16 text-[21vw] leading-[0.72] tracking-[-0.065em] sm:ml-0 sm:mt-32 sm:text-[17vw] lg:mt-44 lg:text-[10.2vw] xl:text-[9.2rem]"
          >
            KIDA
          </motion.h1>
          <p className="eyebrow absolute bottom-5 left-1 z-20 hidden max-w-[150px] text-[9px] leading-[1.7] text-white/60 sm:bottom-8 sm:left-0 sm:block">
            Your favourite worlds, a little closer.
          </p>
          <a
            href="#new-arrivals"
            className="absolute bottom-3 right-0 z-20 inline-flex items-center gap-2 rounded-full border border-white/60 py-1 pl-1.5 pr-3 text-[10px] transition-colors hover:bg-white hover:text-[#111113] sm:bottom-7 sm:right-0 sm:gap-3 sm:py-1.5 sm:pl-2 sm:pr-5 sm:text-xs"
          >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0755b8] text-white sm:h-10 sm:w-10">
              <ArrowDown size={17} />
            </span>
            Explore the drop
          </a>
        </div>

        <motion.aside
          initial={{ opacity: 0, x: reduce ? 0 : 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease: EASE }}
          className="grid grid-cols-1 gap-6 pb-1 sm:gap-7 lg:gap-9 lg:pb-0"
        >
          <div className="max-w-md">
            <p className="eyebrow flex items-center gap-2 text-[#9ec9ff]">
              <Sparkles size={13} /> Anime, worn your way
            </p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75 sm:mt-5 sm:text-lg sm:leading-8">
              Little reminders of the stories that made you. Find your next everyday favourite
              in the KIDA collection.
            </p>
            <Magnetic><Link to="/shop" className="eyebrow mt-5 inline-flex h-11 items-center gap-3 rounded-full bg-white px-5 text-[9px] text-[#111113] transition-colors hover:bg-[#dcecff] sm:mt-7 sm:h-12 sm:px-6 sm:text-[10px]">Shop the collection <ArrowUpRight size={15} /></Link></Magnetic>
          </div>
          <div className="grid max-w-lg grid-cols-3 gap-2.5 sm:gap-3 lg:mt-1">
            {[categories[0], categories[1], categories[2]].map((category, index) => (
              <MouseTilt key={category.name} className={`relative ${index === 1 ? "lg:translate-y-5" : ""}`}>
              <Link
                key={category.name}
                to="/shop"
                search={{ category: category.name } as never}
                className="group relative block aspect-[0.9] overflow-hidden rounded-xl bg-[#e9e7e2] sm:aspect-[0.78] sm:rounded-2xl"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                <span className="eyebrow absolute bottom-3 left-3 text-[8px] text-white sm:bottom-4 sm:left-4 sm:text-[9px]">
                  {category.name}
                </span>
              </Link>
              </MouseTilt>
            ))}
          </div>
        </motion.aside>
      </div>
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-white/15" />
    </section>
  );
}

function Ticker() {
  const messages = Array.from({ length: 8 }, () => "New arrivals");
  return (
    <div className="home-ticker overflow-hidden bg-[#eaf4ff] py-4 text-[#101114] sm:py-5" aria-label="KIDA new arrivals and anime finds">
      <div className="home-ticker-track flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-8 px-4 sm:gap-14 sm:px-7">
            {messages.map((message) => (
              <span key={message} className="flex items-center gap-8 whitespace-nowrap sm:gap-14">
                <span className="font-sans text-lg font-medium tracking-tight sm:text-2xl">{message}</span>
                <span className="h-2 w-2 shrink-0 rotate-45 bg-[#0755b8]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function NewArrivals() {
  const { storefrontProducts } = useData();
  const featured = storefrontProducts.slice(0, 3);

  return (
    <section id="new-arrivals" className="relative isolate overflow-hidden bg-[#111113] px-4 py-14 text-white sm:px-8 sm:py-28">
      <OrbitGraphic className="-left-44 top-16 z-0 w-[430px] text-[#53bdff] opacity-35" />
      <div className="relative z-10 mx-auto max-w-[1500px]">
        <Reveal>
          <div className="mb-7 flex items-end justify-between gap-3 sm:mb-12">
            <div>
              <p className="eyebrow text-[#9ec9ff]">Fresh finds</p>
              <h2 className="mt-2 font-sans text-3xl font-medium tracking-tight sm:mt-3 sm:text-6xl">
                New arrivals
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/55 sm:mt-3 sm:text-base">
                Fresh anime finds, from statement pieces to everyday favourites.
              </p>
            </div>
            <Link
              to="/shop"
              className="eyebrow inline-flex shrink-0 items-center gap-2 pb-1 text-[9px] text-white/70 transition-colors hover:text-white sm:text-[10px]"
            >
              Shop all <ArrowRight size={14} />
            </Link>
          </div>
        </Reveal>
        {featured.length ? (
          <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-9 text-center sm:px-6 sm:py-16">
            <p className="font-sans text-lg text-white/85">The next drop is on its way.</p>
            <p className="mt-2 text-sm text-white/50">Browse the collection and find your favourites.</p>
            <Link
              to="/shop"
              className="eyebrow mt-6 inline-flex items-center gap-2 rounded-full border border-white/50 px-5 py-3 text-[9px] text-white transition-colors hover:bg-white hover:text-[#111113]"
            >
              Explore KIDA <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function CategoryTiles() {
  return (
    <section className="relative isolate overflow-hidden bg-[#f5f3ef] px-4 py-14 text-[#171719] sm:px-8 sm:py-28">
      <OrbitGraphic className="-right-40 top-12 z-0 w-[390px] text-[#0755b8] opacity-20" />
      <div className="relative z-10 mx-auto max-w-[1500px]">
        <Reveal>
          <div className="mb-7 flex items-end justify-between gap-3 sm:mb-14">
            <div>
              <p className="eyebrow text-[#0755b8]">Find your thing</p>
              <h2 className="mt-2 font-sans text-3xl font-medium tracking-tight sm:mt-3 sm:text-6xl">
                Shop by category
              </h2>
            </div>
            <span className="hidden max-w-xs pb-1 text-sm leading-6 text-[#626873] md:block">
              A little piece of the worlds you love, ready to go wherever you do.
            </span>
          </div>
        </Reveal>
        <Stagger className="-mx-4 grid auto-cols-[43vw] grid-flow-col gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid-flow-row sm:auto-cols-auto sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 sm:gap-5 lg:grid-cols-6">
          {categories.map((category, index) => (
            <StaggerItem key={category.name}>
              <MouseTilt className={`h-full ${index % 2 === 1 ? "lg:translate-y-10" : ""}`}>
              <Link
                to="/shop"
                search={{ category: category.name } as never}
                className="group relative block aspect-[0.88] overflow-hidden rounded-xl bg-[#e9e7e2] sm:aspect-[0.78] sm:rounded-2xl"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-white sm:p-4">
                  <span className="font-sans text-sm font-medium sm:text-base">{category.name}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/70 transition-colors group-hover:bg-white group-hover:text-[#111113]">
                    <ArrowUpRight size={14} />
                  </span>
                </span>
              </Link>
              </MouseTilt>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function BrandStory() {
  return (
    <section id="about-kida" className="bg-white px-4 py-4 sm:px-8 sm:py-10">
      <Reveal>
        <div className="relative mx-auto flex min-h-[360px] max-w-[1500px] items-end overflow-hidden rounded-2xl bg-[#171719] p-5 text-white sm:min-h-[560px] sm:rounded-[1.5rem] sm:p-12 lg:min-h-[660px] lg:p-16">
          <img
            src="/merch/1688_image_share_75d54567c88312f8cf5374e67382e9ba.jpg"
            alt="KIDA accessories for your everyday look"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111113]/90 via-[#111113]/15 to-transparent" />
          <div className="relative z-10 max-w-2xl">
            <p className="eyebrow text-[#c6e0ff]">A little more you</p>
            <h2 className="mt-3 font-sans text-3xl font-medium leading-[1.05] tracking-tight sm:mt-4 sm:text-6xl lg:text-7xl">
              Keep your story close.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75 sm:mt-5 sm:text-base sm:leading-7">
              KIDA is for the things you love and the details that make them yours. Pick a piece,
              make it part of your everyday.
            </p>
            <Link
              to="/shop"
              className="eyebrow mt-7 inline-flex h-12 items-center gap-3 rounded-full bg-white px-6 text-[10px] text-[#111113] transition-colors hover:bg-[#dcecff]"
            >
              Find your next favourite <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
