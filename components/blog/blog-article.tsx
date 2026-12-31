import Image from "next/image";
import Link from "@/components/i18n/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { proseClass } from "@/components/blog/article-prose";
import { BlogShareActions } from "@/components/blog/blog-share-actions";
import type { BlogTocItem } from "@/lib/blog-content-utils";
import type { BlogTopic } from "@/lib/blog-topics";
import { useT } from "#i18n";

type Props = {
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  minutes: number;
  topic: BlogTopic;
  topicLabel: string;
  authorLabel: string;
  authorHref?: string;
  image: string;
  imageAlt: string;
  toc: BlogTocItem[];
  contentHtml: string;
  postUrl: string;
  /** The same article in the other language. */
  translationHref?: string;
  related: { href: string; title: string; description: string }[];
  isUrdu: boolean;
};

/** Keep codes such as "E-12" and "489-F" on one line and in the right order in Urdu, without changing the text. */
function keepCodesTogether(text: string) {
  return text.split(/(\b[A-Z]-\d+\b|\b\d+-[A-Z]\b)/).map((part, i) =>
    i % 2 === 1 ? <bdi key={i} dir="ltr" className="whitespace-nowrap">{part}</bdi> : part,
  );
}

function TocLinks({ toc }: { toc: BlogTocItem[] }) {
  return (
    <ul className="space-y-1">
      {toc.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className="block py-1.5 leading-snug text-muted-foreground hover:text-brand-text hover:underline">
            {keepCodesTogether(item.text)}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function BlogArticle({
  title, description, publishedAt, updatedAt, minutes, topic, topicLabel, authorLabel, authorHref,
  image, imageAlt, toc, contentHtml, postUrl, translationHref, related, isUrdu,
}: Props) {
  const t = useT();
  const day = (iso: string) => t.date(new Date(iso).toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" }));
  const isDrawing = image.endsWith(".svg");
  const isLegal = topic === "courts" || topic === "rights";
  const language = isUrdu ? { lang: "ur-PK", dir: "rtl" as const } : { lang: "en-PK", dir: "ltr" as const };

  return (
    <article>
      <header className="bg-brand-navy text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pb-14 lg:px-8">
          <nav aria-label={t("Breadcrumb")} className="text-[15px] text-white/75">
            <ol className="flex flex-wrap items-center gap-1">
              <li><Link href="/" className="inline-flex min-h-11 items-center hover:text-white hover:underline">{t("Home")}</Link></li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-4 w-4" aria-hidden />
                <Link href="/blog" className="inline-flex min-h-11 items-center hover:text-white hover:underline">{t("Blog")}</Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="h-4 w-4" aria-hidden />
                <Link href={`/blog#${topic}`} className="inline-flex min-h-11 items-center hover:text-white hover:underline">{t(topicLabel)}</Link>
              </li>
            </ol>
          </nav>

          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div {...language}>
              <h1 className="max-w-3xl text-balance text-3xl font-bold leading-[1.12] sm:text-5xl rtl:text-2xl rtl:sm:text-4xl">
                {keepCodesTogether(title)}
              </h1>
            </div>
            <div className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-white lg:block">
              <Image src={image} alt={imageAlt} fill sizes="280px" priority unoptimized={isDrawing} className={isDrawing ? "object-contain p-6" : "object-cover"} />
            </div>
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-white/80">
            {authorHref ? <Link href={authorHref} rel="author" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">{authorLabel}</Link> : <span className="font-semibold text-white">{authorLabel}</span>}
            <span>{t("Published")}{" "}<time dateTime={publishedAt}>{day(publishedAt)}</time></span>
            {updatedAt && updatedAt !== publishedAt ? <span>{t("Updated")}{" "}<time dateTime={updatedAt}>{day(updatedAt)}</time></span> : null}
            <span>{t("{0} min read", [minutes])}</span>
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16 lg:px-8">
        <div className="min-w-0">
          <section aria-labelledby="quick-answer" className="rounded-xl border border-brand/30 bg-brand-soft/60 p-5 sm:p-6" {...language}>
            <h2 id="quick-answer" className="text-base font-bold text-brand-text">{isUrdu ? "مختصر جواب" : "Quick answer"}</h2>
            <p className="mt-1.5 text-lg font-medium leading-relaxed">{keepCodesTogether(description)}</p>
          </section>

          {translationHref ? (
            <Link href={translationHref} hrefLang={isUrdu ? "en" : "ur"} lang={isUrdu ? "en" : "ur"} dir={isUrdu ? "ltr" : "rtl"} className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-border px-4 py-1 font-semibold text-brand-text hover:border-brand">
              {isUrdu ? "Read this in English" : "یہ مضمون اردو میں پڑھیں"}
            </Link>
          ) : null}

          {toc.length > 2 ? (
            <details className="mt-4 rounded-xl border border-border lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-semibold">
                {t("On this page")}
                <ChevronDown className="h-5 w-5" aria-hidden />
              </summary>
              <nav aria-label={t("On this page")} className="px-4 pb-3" {...language}><TocLinks toc={toc} /></nav>
            </details>
          ) : null}

          <div className={`mt-8 ${proseClass}`} {...language} dangerouslySetInnerHTML={{ __html: contentHtml }} />

          {isLegal ? (
            <p className="mt-10 border-t border-border pt-5 text-muted-foreground">
              {t("This is general information, not legal advice. Laws and fees change, so check the current rule or ask an advocate before you act.")}
            </p>
          ) : null}
          <BlogShareActions url={postUrl} title={title} />
        </div>

        {toc.length > 2 ? (
          <aside className="hidden lg:block">
            <nav aria-label={t("On this page")} className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto border-s border-border ps-6" {...language}>
              <h2 className="mb-2 text-base font-bold">{isUrdu ? "اس صفحے پر" : "On this page"}</h2>
              <TocLinks toc={toc} />
            </nav>
          </aside>
        ) : null}
      </div>

      <section className="bg-brand-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{topic === "rights" ? t("Need a lawyer for this?") : t("Are you an advocate? Keep your cases in one diary")}</h2>
            <p className="mt-2 max-w-2xl text-lg text-white/80">
              {topic === "rights"
                ? t("Search by city and practice area, then call or message the lawyer yourself. Searching and messaging are free, and you do not need an account.")
                : <>{t("Save court dates, clients, documents and PKR fees on your phone, in Urdu or English.")}{" "}{t("Free for solo advocates and firms. No card needed.")}</>}
            </p>
          </div>
          <Link href={topic === "rights" ? "/lawyers" : "/sign-up"} className="press inline-flex min-h-14 shrink-0 items-center justify-center rounded-xl bg-brand px-7 text-lg font-semibold text-brand-navy hover:bg-[#ffa02e]">
            {topic === "rights" ? t("Find a lawyer") : t("Create free account")}
          </Link>
        </div>
      </section>

      {related.length ? (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <h2 className="text-2xl font-bold sm:text-3xl">{t("Read next")}</h2>
          <ul className="mt-6 grid gap-x-10 sm:grid-cols-2" {...language}>
            {related.map((item) => (
              <li key={item.href} className="border-t border-border">
                <Link href={item.href} className="group block py-5">
                  <h3 className="text-lg font-bold leading-snug group-hover:underline">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-muted-foreground">{item.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
