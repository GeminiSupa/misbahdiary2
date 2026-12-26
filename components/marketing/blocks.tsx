import type { ReactNode } from "react";
import Link from "@/components/i18n/link";
import { ChevronRight } from "lucide-react";
import { CITY_SLUGS, cityName } from "@/lib/constants/city-slugs";
import { blogPathIn } from "@/lib/blog-posts";
import type { Faq } from "@/lib/seo";
import { useT } from "#i18n";

export function PageHero({ title, intro, note, children }: { title: string; intro: string; note?: ReactNode; children?: ReactNode }) {
  const t = useT();
  return (
    <div className="bg-brand-navy text-white">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{t(title)}</h1>
        <p className="mt-4 max-w-2xl text-pretty text-lg text-white/80">{t(intro)}</p>
        {children ? <div className="mt-7 flex flex-col gap-3 sm:flex-row">{children}</div> : null}
        {note}
      </div>
    </div>
  );
}

/** What a visitor wants to know before pressing the button. */
export function FreeNote({ className = "mt-4 text-white/80" }: { className?: string }) {
  const t = useT();
  return <p className={className}>{t("Free for solo advocates and firms. No card needed.")}</p>;
}

/** Links to the page for advocates in each city. */
export function CityLinks({ className }: { className: string }) {
  const t = useT();
  return (
    <ul className="flex flex-wrap gap-x-5">
      {CITY_SLUGS.map((slug) => (
        <li key={slug}>
          <Link href={`/${slug}`} className={className}>{t(cityName(slug))}</Link>
        </li>
      ))}
    </ul>
  );
}

const cta = "inline-flex min-h-12 items-center justify-center rounded-lg px-6 font-semibold";
export const heroPrimary = `${cta} bg-brand text-brand-navy hover:bg-[#ffa02e]`;
export const heroSecondary = `${cta} border border-white/40 text-white hover:bg-white/10`;

export function Crumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  const t = useT();
  return (
    <nav aria-label={t("Breadcrumb")} className="mx-auto max-w-5xl px-4 pt-5 text-sm sm:px-6">
      <ol className="flex flex-wrap items-center gap-1 text-muted-foreground">
        {[{ label: "Home", href: "/" }, ...trail].map(({ label, href }, index) => (
          <li key={label} className="flex items-center gap-1">
            {index ? <ChevronRight className="h-4 w-4" aria-hidden /> : null}
            {href ? <Link href={href} className="hover:text-foreground hover:underline">{t(label)}</Link> : <span aria-current="page">{t(label)}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Links to pages that go further, at the end of a section. */
export function RelatedLinks({ links }: { links: [href: string, label: string][] }) {
  const t = useT();
  return (
    <ul className="flex flex-wrap gap-x-6 text-base">
      {links.map(([href, label]) => (
        <li key={href}>
          <Link href={blogPathIn(t.locale, href)} className="inline-flex min-h-11 items-center font-semibold text-brand-text underline underline-offset-4">{t(label)}</Link>
        </li>
      ))}
    </ul>
  );
}

export function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  const t = useT();
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{t(title)}</h2>
      <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed sm:text-lg">{children}</div>
    </section>
  );
}

export function Steps({ items }: { items: { title: string; text: ReactNode }[] }) {
  const t = useT();
  return (
    <ol className="space-y-5">
      {items.map(({ title, text }, index) => (
        <li key={title} className="flex gap-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-text" aria-hidden>
            {index + 1}
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold">{t(title)}</h3>
            <p className="mt-1 text-muted-foreground">{typeof text === "string" ? t.msg(text) : text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const t = useT();
  return (
    <dl className="divide-y divide-border border-y border-border">
      {faqs.map(({ question, answer }) => (
        <div key={question} className="py-5">
          <dt className="font-semibold">{t.msg(question)}</dt>
          <dd className="mt-1 text-muted-foreground">{t.msg(answer)}</dd>
        </div>
      ))}
    </dl>
  );
}
