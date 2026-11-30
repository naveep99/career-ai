import { ArchLines, Sparkle } from "@/components/ui/Motifs";
import { ButtonLink, TextLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <ArchLines className="pointer-events-none absolute left-1/2 top-8 h-[30rem] w-[26rem] -translate-x-1/2 text-champagne/50" />
      <div className="site-container relative flex min-h-[70svh] flex-col items-center justify-center py-24 text-center">
        <Sparkle className="h-4 w-4 text-champagne" />
        <p className="label mt-6 text-muted">Page not found</p>
        <h1 className="display mt-4 text-title">
          This piece has <em>wandered off.</em>
        </h1>
        <p className="mt-4 max-w-sm text-muted">The page you were looking for isn&rsquo;t here. Let us take you somewhere lovely instead.</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <ButtonLink href="/shop" arrow>
            Shop jewellery
          </ButtonLink>
          <TextLink href="/">Return home</TextLink>
        </div>
      </div>
    </section>
  );
}
