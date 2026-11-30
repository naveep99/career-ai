import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Sparkle } from "@/components/ui/Motifs";
import { footerNav, legalNav, social } from "@/content/site";

export function Footer() {
  return (
    <footer className="bg-slate text-ivory">
      <div className="site-container pb-8 pt-16 lg:pt-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="lg:col-span-4">
            <Logo className="w-[140px] text-champagne" />
            <p className="mt-6 max-w-xs text-small leading-relaxed text-mist">
              Contemporary Indian jewellery for every day. Cubic zirconia on stainless steel, from ₹1,199 — made to be reached for often.
            </p>
            <ul className="mt-8 flex gap-6">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="label link-underline text-mist hover:text-ivory">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:col-start-6">
            {footerNav.map((col) => (
              <div key={col.title}>
                <p className="label text-champagne">{col.title}</p>
                <ul className="mt-5 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline text-small text-ivory/85 hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 border-t border-ivory/15 pt-10 lg:mt-24">
          {/* The signature mark set large on a quiet slate field (guidelines p.10, p.19). */}
          <Logo className="w-full text-champagne/90" title="SWRN" />
        </div>

        <div className="mt-10 flex flex-col gap-4 text-[0.75rem] text-mist sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <Sparkle className="h-2 w-2 text-champagne" /> © {new Date().getFullYear()} SWRN. Prices in Indian rupees.
          </p>
          <ul className="flex gap-6">
            {legalNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline hover:text-ivory">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
