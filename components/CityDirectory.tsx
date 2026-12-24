import Link from "@/components/i18n/link";
import { JsonLd } from "@/components/seo/json-ld";
import { CITY_DATA, COMMON_FAQS } from "@/lib/city-data";
import { useT } from "#i18n";

interface CityDirectoryProps {
  cityKey: string;
}

export function CityDirectory({ cityKey }: CityDirectoryProps) {
  const t = useT();
  const data = CITY_DATA[cityKey.toLowerCase()];

  if (!data) {
    return <div>{t("City not found")}</div>;
  }

  const allFaqs = [...data.faqs, ...COMMON_FAQS];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Law firms in ${data.city}`,
        description: data.intro,
      },
      {
        "@type": "ItemList",
        itemListElement: data.lawyers.map((l, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "LegalService",
            name: l.name,
            url: l.website || undefined,
            telephone: l.contact || undefined,
            address: {
              "@type": "PostalAddress",
              addressLocality: data.city,
              addressCountry: "PK"
            }
          },
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: allFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      }
    ]
  };

  return (
    <div className="sap-shell">
      <JsonLd id={`city-jsonld-${cityKey}`} data={jsonLd} />

      {/* Hero Section */}
      <div className="bg-gradient-to-b from-slate-50 to-white border-b border-black/5">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 text-center space-y-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#f97316]">
            {t("City Directory • {0}", [t(data.city)])}
          </p>
          <h1 className="text-4xl font-normal tracking-tight sm:text-5xl md:text-6xl text-black">
            {t.rich("Law firms in <0>{1}</0>", [(children) => <span className="text-[#f97316]">{children}</span>, t(data.city)])}
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-black/60 sm:text-xl">
            {t(data.intro)}
          </p>
          <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:justify-center">
            <Link
              href={`/lawyers?city=${data.city}`}
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 active:scale-95"
            >
              {t("Search the lawyer directory")}
            </Link>
            <Link
              href="#listings"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-black/10 bg-white px-8 text-base font-semibold text-black shadow-sm transition-all hover:bg-slate-50 active:scale-95"
            >
              {t("See law firms")}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Main Content: Lawyer Listings */}
          <div className="lg:col-span-2 space-y-12">
            <section id="listings" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-black">{t("Law firms")}</h2>
                <span className="text-sm font-medium text-black/40">{t("{0} Results", [data.lawyers.length])}</span>
              </div>
              <p className="text-sm text-black/60">
                {t.rich("We have not checked, ranked or recommended these firms. If this is your firm, <0>ask us to correct or remove it</0>.", [(children) => <Link href="/contact" className="font-semibold underline">{children}</Link>])}
              </p>
              <div className="space-y-6">
                {data.lawyers.map((lawyer, i) => (
                  <div key={i} className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm transition-all hover:border-[#f97316]/30 hover:shadow-md">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <h3 className="text-xl font-bold text-black">{lawyer.name}</h3>
                        <p className="text-sm font-semibold text-[#f97316]">{t(lawyer.specialization)}</p>
                      </div>
                      {lawyer.website && (<Link
                          href={lawyer.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-bold text-[#f97316] hover:underline"
                        >
                          {t("Visit Website")}
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </Link>)}
                    </div>
                    {lawyer.contact && (<div className="flex items-center gap-2 pt-4 text-sm font-medium text-black/80">
                        <svg className="h-4 w-4 text-[#f97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        {lawyer.contact}
                      </div>)}
                  </div>
                ))}
              </div>
            </section>

            {/* FAQs */}
            <section id="faqs" className="space-y-8 pt-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-black">{t("Frequently Asked Questions")}</h2>
                <p className="text-sm text-black/50">{t("Everything you need to know about legal help in {0}", [t(data.city)])}</p>
              </div>
              <div className="grid gap-6">
                {allFaqs.map((faq, i) => (
                  <div key={i} className="rounded-xl border border-black/5 bg-slate-50/50 p-6">
                    <h4 className="font-bold text-black">{t(faq.question)}</h4>
                    <p className="mt-2 text-sm text-black/60">{t(faq.answer)}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <aside className="rounded-2xl bg-brand-navy p-6 text-white shadow-xl">
              <h3 className="text-lg font-bold">{t("Are you a lawyer?")}</h3>
              <p className="mt-2 text-sm text-white/70">
                {t("Create a free account, then open Public Listing to be found by city, court and practice area.")}
              </p>
              <Link
                href="/sign-up"
                className="mt-6 inline-flex w-full h-11 items-center justify-center rounded-lg bg-white px-4 text-sm font-bold text-black transition-all hover:bg-white/90"
              >
                {t("Create Free Account")}
              </Link>
            </aside>

            <aside className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-black">{t("Practice Areas")}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {data.practiceAreas.map((area, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-black/70"
                  >
                    {t(area)}
                  </span>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
