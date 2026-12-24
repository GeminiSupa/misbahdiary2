import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import {
  ArrowRight, BadgeCheck, CalendarPlus, Inbox, LockKeyhole, MapPin, Pencil, Plus, ReceiptText, Search, Smartphone, Timer, UserRoundCheck,
} from "lucide-react";
import "@/components/landing/landing.css";
import { AppScreenshot } from "@/components/landing/app-screenshot";
import { DayStory } from "@/components/landing/day-story";
import { FirmTour } from "@/components/landing/firm-tour";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { WHATSAPP_CUSTOM_URL, WhatsAppIcon } from "@/components/landing/whatsapp-button";
import { BRAND_COLORS, BRAND_MARK_PATHS, BRAND_MARK_VIEWBOX } from "@/lib/brand-mark";
import { MAX_OTHER_CITIES, directoryCities, practiceAreaOptions } from "@/lib/constants/directory";
import { cn } from "@/lib/utils";

const landingFont = localFont({
  src: "../../app/fonts/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-landing",
  display: "swap",
});

const FACTS = [
  { icon: ReceiptText, title: "Invoices in PKR", text: "Numbered invoices as PDF, part payments, and a clear overdue list." },
  { icon: Timer, title: "A timer for your work", text: "Start it on a case, stop it when you finish, and add the time to an invoice." },
  { icon: UserRoundCheck, title: "A portal for your clients", text: "Clients sign in to follow their own matter and message you, instead of calling for every date." },
  { icon: LockKeyhole, title: "Your firm’s records stay yours", text: "Each firm sees only its own files, and a client sees only their own matters." },
  { icon: CalendarPlus, title: "Dates in your own calendar", text: "Send a hearing to the calendar already on your phone." },
  { icon: Smartphone, title: "Works like an app", text: "Open it in the browser and add it to your home screen. Nothing to install from a store." },
];

const LISTING_FACTS = [
  { icon: MapPin, title: "All your cities on one listing", text: `Choose a main city and up to ${MAX_OTHER_CITIES} others, with your courts and practice areas.` },
  { icon: BadgeCheck, title: "A badge for checked licences", text: "Send your bar card. When we have checked it with the bar council, your listing shows the badge and the date." },
  { icon: Inbox, title: "Client messages in your diary", text: "People write to you from your listing. You get an email, and you reply from Client Enquiries." },
  { icon: Pencil, title: "Yours to change", text: "Edit your listing whenever your practice changes, or remove it." },
];

const SEARCH_FIELDS = [
  { name: "city", label: "City", any: "Any city", options: directoryCities },
  { name: "practice", label: "Practice area", any: "Any practice area", options: practiceAreaOptions },
];

const CITIES = [
  { city: "Islamabad", court: "Islamabad High Court", slug: "islamabad" },
  { city: "Lahore", court: "Lahore High Court", slug: "lahore" },
  { city: "Karachi", court: "Sindh High Court", slug: "karachi" },
];

export type LandingArticle = {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
};

type LandingPageProps = {
  faqs: { question: string; answer: string }[];
  articles: LandingArticle[];
};

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const heading = "text-balance text-3xl font-bold leading-[1.08] sm:text-5xl";

function HeroMark() {
  return (
    <svg viewBox={BRAND_MARK_VIEWBOX} aria-hidden="true" className="h-auto w-full overflow-visible">
      <path className="mark-left" fill={BRAND_COLORS.white} d={BRAND_MARK_PATHS.leftStem} />
      <path className="mark-right" fill={BRAND_COLORS.amber} d={BRAND_MARK_PATHS.rightStem} />
      <path className="mark-nib" fill={BRAND_COLORS.amber} fillRule="evenodd" d={BRAND_MARK_PATHS.nib} />
      <path className="mark-stroke" fill={BRAND_COLORS.orange} d={BRAND_MARK_PATHS.swoosh} />
    </svg>
  );
}

function FactList({ facts }: { facts: typeof FACTS }) {
  return (
    <ul>
      {facts.map(({ icon: Icon, title, text }) => (
        <li key={title} className="rise flex gap-5 border-t border-border py-6 first:border-0 first:pt-0">
          <Icon className="mt-0.5 h-7 w-7 shrink-0 text-brand-text" aria-hidden="true" />
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-1 text-lg leading-relaxed text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LandingPage({ faqs, articles }: LandingPageProps) {
  return (
    <div className={cn(landingFont.variable, "landing min-h-dvh text-base")}>
      <LandingHeader />
      <main>
        <section className="overflow-hidden bg-brand-navy text-white">
          <div className={cn(wrap, "grid items-center gap-10 pb-12 pt-12 sm:pt-16 lg:grid-cols-[1.45fr_1fr] lg:gap-16 lg:pb-16")}>
            <div>
              <h1 className="text-balance text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
                Every case, hearing and fee in one diary.
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-white/80 sm:text-xl">
                Lawyer Diary is free case management software for advocates and law firms in Pakistan. Keep court dates,
                clients and PKR invoices together, on your phone and your desktop.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/sign-up"
                  className="press inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand px-7 text-lg font-semibold text-brand-navy hover:bg-[#ffa02e]"
                >
                  Create free account <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  href="#day"
                  className="press inline-flex min-h-14 items-center justify-center rounded-xl border border-white/30 px-7 text-lg font-semibold text-white hover:border-white/70"
                >
                  See how it works
                </Link>
              </div>
              <p className="mt-4 text-white/80">
                Need a lawyer?{" "}
                <Link href="#lawyers" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">
                  Search the directory
                </Link>
              </p>
            </div>
            <div className="mx-auto hidden w-full max-w-[380px] lg:block">
              <HeroMark />
            </div>
          </div>

          <div className={cn(wrap, "hero-stage relative")}>
            <div className="hero-screen mx-auto max-h-[420px] max-w-[300px] overflow-hidden rounded-t-[1.75rem] bg-white shadow-[0_-10px_80px_rgba(255,138,0,0.22)] sm:max-h-[520px] sm:max-w-[1080px] sm:rounded-t-2xl">
              <AppScreenshot
                name="dashboard"
                alt="Lawyer Diary dashboard showing today’s hearings, active matters and PKR invoices"
                priority
              />
            </div>
            <div className="hero-phone absolute bottom-0 right-4 hidden w-[210px] translate-y-6 overflow-hidden rounded-t-[1.9rem] bg-[#1a3157] p-1.5 pb-0 shadow-2xl md:block lg:right-8 lg:w-[240px]">
              <Image
                src="/screenshots/app/calendar-phone.webp"
                alt="The same hearings on a phone"
                width={780}
                height={1560}
                sizes="240px"
                className="h-auto w-full rounded-t-[1.6rem]"
              />
            </div>
          </div>
        </section>

        <section id="day" className="bg-[#eef2f8] pb-10 pt-16 sm:pt-24">
          <div className={wrap}>
            <div className="mx-auto mb-10 max-w-6xl">
              <h2 className={cn(heading, "max-w-2xl")}>It follows your day in court.</h2>
            </div>
            <DayStory />
          </div>
        </section>

        <section className="py-16 sm:py-24">
          <div className={cn(wrap, "grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20")}>
            <div>
              <h2 className={heading}>Made for practice in Pakistan.</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
                Not a foreign system with the currency changed. Courts, case numbers, stages and fees work the way you
                already write them.
              </p>
            </div>
            <FactList facts={FACTS} />
          </div>
        </section>

        <section id="firm" className="overflow-hidden bg-brand-navy pt-16 text-white sm:pb-24 sm:pt-24">
          <div className={wrap}>
            <h2 className={cn(heading, "mb-8 max-w-3xl")}>Solo today, a full chamber tomorrow.</h2>
            <FirmTour />
          </div>
        </section>

        <section id="get-listed" className="py-16 sm:py-24">
          <div className={cn(wrap, "grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20")}>
            <div>
              <h2 className={heading}>Let clients find you too.</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
                Every advocate can add a free public listing. It is optional, and your cases and clients are never shown on it.
              </p>
              <Link
                href="/for-lawyers"
                className="press mt-6 inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand-navy px-7 text-lg font-semibold text-white hover:bg-[#1a3157]"
              >
                Add your listing <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <FactList facts={LISTING_FACTS} />
          </div>
        </section>

        <section id="lawyers" className="bg-[#eef2f8] py-16 sm:py-24">
          <div className={wrap}>
            <h2 className={heading}>Looking for a lawyer?</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Search by city and practice area, then call or message the lawyer yourself. Searching and messaging are free, and
              you do not need an account.
            </p>
            <form action="/lawyers" className="mt-8 grid items-end gap-4 rounded-xl bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:p-6">
              {SEARCH_FIELDS.map(({ name, label, any, options }) => (
                <div key={name} className="min-w-0">
                  <label htmlFor={`home-${name}`} className="mb-1.5 block font-semibold">{label}</label>
                  <select
                    id={`home-${name}`}
                    name={name}
                    defaultValue=""
                    className="h-14 w-full rounded-xl border border-[#8492a8] bg-white px-4 text-lg"
                  >
                    <option value="">{any}</option>
                    {options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </div>
              ))}
              <button
                type="submit"
                className="press inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand px-7 text-lg font-semibold text-brand-navy hover:bg-[#ffa02e]"
              >
                <Search className="h-5 w-5" aria-hidden="true" /> Search
              </button>
            </form>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
              <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
                <p>
                  <strong className="text-foreground">Look for the badge.</strong> “Licence checked” means we compared the
                  lawyer’s bar card with the bar council record. It is not a recommendation.
                </p>
                <p>
                  <strong className="text-foreground">Living abroad?</strong> You can use a phone number from any country.{" "}
                  <Link href="/overseas" className="font-semibold text-brand-text underline">
                    How to hire a lawyer in Pakistan from another country
                  </Link>
                </p>
              </div>
              <ul>
                {CITIES.map(({ city, court, slug }) => (
                  <li key={slug} className="border-t border-[#c9d2e0] last:border-b">
                    <Link href={`/lawyers-in-${slug}`} className="group flex min-h-20 items-center justify-between gap-4 py-4">
                      <span>
                        <span className="block text-2xl font-bold tracking-tight">Lawyers in {city}</span>
                        <span className="block text-muted-foreground">{court}</span>
                      </span>
                      <ArrowRight className="h-6 w-6 shrink-0 text-brand-text transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="articles" className="py-16 sm:py-24">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={heading}>Know the law, in plain words.</h2>
              <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-brand-text hover:underline">
                All articles <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-3">
              {articles.map((article) => (
                <li key={article.slug} className="rise">
                  <Link href={`/blog/${article.slug}`} className="group block">
                    <div className="relative aspect-[1200/630] overflow-hidden rounded-xl bg-[#eef2f8]">
                      <Image
                        src={article.image}
                        alt={article.imageAlt}
                        fill
                        sizes="(min-width: 768px) 400px, 100vw"
                        unoptimized={article.image.endsWith(".svg")}
                        className={cn(
                          "transition-transform duration-500 group-hover:scale-[1.03]",
                          article.image.endsWith(".svg") ? "object-contain p-6" : "object-cover",
                        )}
                      />
                    </div>
                    <h3 className="mt-4 text-xl font-bold leading-snug group-hover:underline">{article.title}</h3>
                    <p className="mt-2 line-clamp-2 text-muted-foreground">{article.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="questions" className="py-16 sm:py-24">
          <div className={cn(wrap, "grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-20")}>
            <h2 className={heading}>Common questions</h2>
            <div>
              {faqs.map(({ question, answer }) => (
                <details key={question} className="border-t border-border last:border-b">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4">
                    <h3 className="text-lg font-semibold sm:text-xl">{question}</h3>
                    <Plus className="faq-plus h-6 w-6 shrink-0 text-brand-text transition-transform duration-200" aria-hidden="true" />
                  </summary>
                  <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="free" className="bg-brand text-brand-navy">
          <div className={cn(wrap, "grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-[1.5fr_1fr]")}>
            <div>
              <h2 className={heading}>Start with your next hearing.</h2>
              <p className="mt-4 max-w-xl text-lg sm:text-xl">
                Add one client and one date today. The rest of the files can follow. Lawyer Diary is free to use, and if your firm needs something
                changed or added, message us on WhatsApp.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/sign-up"
                className="press inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-brand-navy px-7 text-lg font-semibold text-white hover:bg-[#1a3157]"
              >
                Create free account <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a
                href={WHATSAPP_CUSTOM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex min-h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-brand-navy px-7 text-lg font-semibold hover:bg-[#ffa02e]"
              >
                <WhatsAppIcon /> Get it customised
              </a>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
