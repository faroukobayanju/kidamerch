import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { TikTokIcon, WhatsAppIcon } from "./icons";
import { openWhatsApp, whatsappUrl } from "@/lib/whatsapp";

const TIKTOK_URL = "https://www.tiktok.com/@kidamerch";

type FooterLink = { label: string; to?: string; href?: string };

export function Footer() {
  const [email, setEmail] = useState("");

  const requestUpdates = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    openWhatsApp(`Hi KIDA! I'd like to get new drop updates. My email is ${address}.`);
  };

  return (
    <footer className="relative mt-0 overflow-hidden bg-[#1b1e20] pb-[7vw] text-[#f6faff]">
      <div className="relative z-10 mx-auto grid max-w-[1500px] gap-12 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1.6fr_repeat(4,minmax(0,1fr))] lg:gap-8 xl:gap-12">
        <div className="max-w-sm">
          <p className="font-sans text-xl font-medium tracking-tight sm:text-2xl">
            A little KIDA in your inbox.
          </p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/55">
            Get first dibs on new drops, restocks and the pieces we can’t stop talking about.
          </p>
          <form onSubmit={requestUpdates} className="mt-6">
            <label className="sr-only" htmlFor="kida-updates-email">
              Your email address
            </label>
            <div className="flex items-center border-b border-white/45 transition-colors focus-within:border-[#9ec9ff]">
              <input
                id="kida-updates-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/45"
              />
              <button
                type="submit"
                aria-label="Request KIDA email updates on WhatsApp"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-colors hover:bg-white hover:text-[#111113]"
              >
                <ArrowRight size={19} />
              </button>
            </div>
            <p className="mt-2 text-[10px] leading-5 text-white/40">
              We’ll open WhatsApp with your request. Your email is only shared if you send it.
            </p>
          </form>

          <div className="mt-7 flex flex-wrap gap-2">
            <SocialLink href={TIKTOK_URL} label="KIDA on TikTok">
              <TikTokIcon size={15} /> TikTok
            </SocialLink>
            <SocialLink
              href={whatsappUrl("Hi KIDA! I'd like to join the community.")}
              label="Message KIDA on WhatsApp"
            >
              <WhatsAppIcon size={15} /> WhatsApp
            </SocialLink>
          </div>
        </div>

        <FooterCol
          title="My account"
          links={[
            { label: "Wishlist", to: "/wishlist" },
            { label: "Shopping bag", to: "/cart" },
          ]}
        />
        <FooterCol
          title="About KIDA"
          links={[
            { label: "Our story", href: "/#about-kida" },
            { label: "Shop all", to: "/shop" },
            { label: "Contact us", href: whatsappUrl("Hi KIDA! I have a question.") },
          ]}
        />
        <FooterCol
          title="Support"
          links={[
            { label: "Returns & refunds", to: "/returns" },
            { label: "Terms of service", to: "/terms" },
            { label: "WhatsApp support", href: whatsappUrl("Hi KIDA! I need help with an order.") },
          ]}
        />
        <FooterCol
          title="Community"
          links={[
            { label: "TikTok", href: TIKTOK_URL },
            { label: "WhatsApp", href: whatsappUrl("Hi KIDA! I'd like to join the community.") },
          ]}
        />
      </div>

      <div className="relative z-10 mx-auto flex max-w-[1500px] flex-col gap-2 border-t border-white/15 px-5 py-6 text-[11px] text-white/45 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© {new Date().getFullYear()} KIDA. All rights reserved.</p>
        <p>All artwork original. No franchise properties.</p>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 h-[27vw] w-full select-none overflow-hidden whitespace-nowrap text-center font-sans text-[34vw] font-semibold leading-[0.72] tracking-[-0.085em] text-white/[0.075] lg:h-[24vw] lg:text-[33vw]"
      >
        KIDA
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <nav aria-label={title}>
      <p className="eyebrow text-[10px] text-white/65">{title}</p>
      <ul className="mt-4 space-y-3 text-[13px]">
        {links.map((link) => (
          <li key={link.label}>
            {link.href ? (
              <a
                href={link.href}
                target={link.href.startsWith("https://") ? "_blank" : undefined}
                rel={link.href.startsWith("https://") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1 text-white/75 transition-colors duration-200 hover:text-[#9ec9ff]"
              >
                {link.label}
                {link.href.startsWith("https://") && <ArrowUpRight size={12} />}
              </a>
            ) : (
              <Link
                to={link.to as never}
                className="text-white/75 transition-colors duration-200 hover:text-[#9ec9ff]"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="inline-flex h-10 items-center gap-2 rounded-full bg-white/[0.06] px-4 text-[11px] text-white/80 transition-colors duration-200 hover:bg-white/[0.13] hover:text-white"
    >
      {children}
    </a>
  );
}
