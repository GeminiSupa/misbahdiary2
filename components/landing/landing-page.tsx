"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  Banknote,
  CalendarDays,
  Scale,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Prata } from "next/font/google";
import { LandingFooter } from "@/components/landing/landing-footer";
import { BRAND_ALIASES } from "@/lib/seo";

const prata = Prata({
  subsets: ["latin"],
  weight: "400",
  fallback: ["Georgia", "serif"],
});

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const landingFaqs = [
  {
    question: "What is the best legal software for advocates in Pakistan?",
    answer:
      "The best legal software fits Pakistani workflows: matters, hearings, PKR billing, client updates, and role-based access. Lawyer Diary is built specifically for advocates and firms in Pakistan.",
  },
  {
    question: "Are Vakeel Diary, Vakil Diary, Wakil Diary and Lawyer Diary the same?",
    answer:
      "Vakeel, vakil and wakil are common Latin spellings of the word used for a lawyer or advocate. Lawyer Diary is the product name, while Vakeel Diary, Vakil Diary and Wakil Diary are common ways people search for it; Lawer Diary is a frequent misspelling.",
  },
  {
    question: "Can Lawyer Diary help manage court hearings and cause lists?",
    answer:
      "Yes. You can schedule hearings, track upcoming dates, and keep a searchable timeline so your team stays aligned and prepared for court.",
  },
  {
    question: "Is Lawyer Diary suitable for solo lawyers and law firms?",
    answer:
      "Yes. Solo practitioners can run everything from one workspace, while firms can collaborate using roles, assignments, and shared matter history.",
  },
  {
    question: "Does Lawyer Diary support billing and invoices in PKR?",
    answer:
      "Yes. Lawyer Diary supports PKR billing, invoices, payment tracking, and outstanding balances to help you manage revenue and collections.",
  },
];

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "UX4U",
    url: baseUrl,
    logo: `${baseUrl}/ux4u-logo.png`,
    email: "info@ux4u.online",
    address: {
      "@type": "PostalAddress",
      streetAddress: "I 16/3 Service Road East",
      addressLocality: "Islamabad",
      addressCountry: "PK",
    },
    sameAs: [
      "https://www.facebook.com/ux4u.erpsolutions",
      "https://www.linkedin.com/company/ux4u-erp/?viewAsMember=true",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Lawyer Diary",
    alternateName: [...BRAND_ALIASES],
    url: baseUrl,
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Lawyer Diary",
    alternateName: [...BRAND_ALIASES],
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: baseUrl,
    description:
      "Legal practice management software for Pakistani law firms and solo practitioners. Case management, billing, calendar, and hearing scheduling.",
    image: `${baseUrl}/lawyer-diary-dashboard.png`,
    publisher: {
      "@type": "Organization",
      name: "UX4U",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/ux4u-logo.png`,
      },
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "PKR",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: landingFaqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  },
];

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#free", label: "Free Access" },
  { href: "/blog", label: "Blog" },
  { href: "/guides", label: "Guides" },
  { href: "#lawyers", label: "Lawyers" },
  { href: "/zakat-calculator", label: "Zakat Calculator" },
  { href: "/sign-in", label: "Sign In" },
];

const features = [
  {
    icon: Briefcase,
    title: "Case & Matter Management",
    description:
      "Track clients, matters, court details, and case history in one place. Built for Pakistani law firms.",
    metric: "One central workspace",
  },
  {
    icon: Banknote,
    title: "Billing & Invoicing",
    description:
      "Generate invoices, record payments, and manage time entries. Invoicing and payment tracking for Pakistani law firms.",
    metric: "Faster daily admin",
  },
  {
    icon: CalendarDays,
    title: "Calendar & Hearings",
    description:
      "Schedule hearings, chamber meetings, and deadlines. Stay on top of court dates.",
    metric: "Stay ahead of dates",
  },
  {
    icon: Scale,
    title: "Practice Management",
    description:
      "Team collaboration, document storage, and workflow for firms of any size.",
    metric: "Scale with your firm",
  },
];

const productScreenshots = [
  { src: "/screenshots/Dashboard.png", label: "Dashboard" },
  { src: "/screenshots/Matters.png", label: "Matters" },
  { src: "/screenshots/CalenderAndHearing.png", label: "Hearing Calendar" },
  { src: "/screenshots/ClientProfiles.png", label: "Client Profiles" },
  { src: "/screenshots/BillingAndFinance.png", label: "Billing & Finance" },
  { src: "/screenshots/ActivityLogs.png", label: "Activity Logs" },
  { src: "/screenshots/TeamMessages.png", label: "Team Messages" },
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeScreenshot, setActiveScreenshot] = useState(0);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  const showPreviousScreenshot = () => {
    setActiveScreenshot((current) =>
      current === 0 ? productScreenshots.length - 1 : current - 1,
    );
  };

  const showNextScreenshot = () => {
    setActiveScreenshot((current) => (current + 1) % productScreenshots.length);
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className={`${prata.className} min-h-screen overflow-x-hidden bg-white [&_h1]:font-normal [&_h1]:leading-tight [&_h2]:font-normal [&_h2]:leading-tight [&_h3]:font-normal [&_h3]:leading-[1.3] [&_p]:leading-[1.65]`}>
        {/* Sticky Top Navigation */}
        <header className="sticky top-0 z-50 border-b border-black/10 bg-white/95 backdrop-blur-md">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                <Scale className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="hidden leading-tight min-[360px]:block">
                <span className="block text-sm font-bold text-slate-900">Lawyer Diary</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">by UX4U</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden items-center gap-1 lg:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-black/80 transition hover:bg-black/5 hover:text-black"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/sign-up"
                className="ml-2 inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#f97316] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea580c] active:scale-[0.98]"
              >
                Create Free Account
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <Link
                href="/sign-up"
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl bg-[#f97316] px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#ea580c] active:scale-[0.98]"
              >
                Join Free
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-black/80 transition hover:bg-black/10"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </nav>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div id="mobile-navigation" className="border-t border-black/10 bg-white px-4 py-4 lg:hidden">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="rounded-lg px-4 py-3 text-sm font-medium text-black/80 hover:bg-black/5"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* Hero Section - Split Layout */}
        <section
          id="hero"
          className="relative overflow-hidden bg-white pt-16 sm:pt-24 lg:pt-32 pb-16"
        >
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-8">
              {/* Left: Headline + CTAs */}
              <div className="text-center lg:text-left">
                <h1 className={`${prata.className} text-balance text-4xl tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl`}>
                  Run Your Legal Practice
                  <span className="block text-[#f97316] mt-2">With Less Admin.</span>
                </h1>
                <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-slate-600 sm:text-xl lg:mx-0">
                  Manage matters, clients, hearings, documents, and PKR invoicing in one secure workspace built for advocates in Pakistan.
                </p>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
                  <Link
                    href="/sign-up"
                    className="inline-flex min-h-[56px] w-full sm:w-auto items-center justify-center whitespace-nowrap rounded-xl bg-[#f97316] px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-orange-500/20 transition hover:bg-[#ea580c] active:scale-[0.98]"
                  >
                    Create Your Free Account
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link
                    href="/sign-in"
                    className="inline-flex min-h-[56px] w-full sm:w-auto items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-8 py-4 text-lg font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
                  >
                    Sign In
                  </Link>
                </div>
                <div className="mx-auto mt-10 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-3 lg:mx-0 lg:justify-start">
                  <div className="flex items-center text-sm font-medium text-slate-600">
                    <svg className="mr-2 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    PKR Invoicing
                  </div>
                  <div className="flex items-center text-sm font-medium text-slate-600">
                    <svg className="mr-2 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Hearing Reminders
                  </div>
                  <div className="flex items-center text-sm font-medium text-slate-600">
                    <svg className="mr-2 h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Free to Use
                  </div>
                </div>
              </div>

              {/* Right: Hero Dashboard Image */}
              <div className="flex justify-center lg:justify-end mt-12 lg:mt-0 relative">
                <div className="relative rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-slate-900/5 sm:rounded-3xl lg:p-4 w-full">
                  <Image
                    src="/images/landing/hero-dashboard.png"
                    alt="Lawyer Diary Dashboard Overview"
                    width={1000}
                    height={700}
                    className="rounded-xl shadow-sm ring-1 ring-slate-900/10 object-cover w-full h-auto"
                    priority
                  />
                  <div className="absolute -bottom-6 -left-6 hidden sm:block">
                     <div className="rounded-xl bg-white p-4 shadow-xl ring-1 ring-slate-900/5 flex items-center gap-4">
                        <div className="bg-orange-100 rounded-full p-2">
                           <CalendarDays className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                           <p className="text-sm font-bold text-slate-900">Next Hearing</p>
                           <p className="text-xs text-slate-500">Tomorrow at 9:00 AM</p>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Tour Section */}
        <section className="border-b border-slate-200 bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className={`${prata.className} text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl`}>
                Take a Tour of Lawyer Diary
              </h2>
              <p className="mt-4 text-lg text-slate-600">
                Explore the powerful tools designed to help you run your practice smoothly.
              </p>
            </div>
            <div className="mx-auto max-w-5xl">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xl shadow-slate-200/60">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
                  <p className="font-semibold text-slate-900">
                    {productScreenshots[activeScreenshot].label}
                  </p>
                  <p className="text-sm text-slate-500" aria-live="polite">
                    {activeScreenshot + 1} of {productScreenshots.length}
                  </p>
                </div>
                <div className="relative aspect-[16/10] w-full bg-white sm:aspect-[16/9]">
                  <Image
                    key={productScreenshots[activeScreenshot].src}
                    src={productScreenshots[activeScreenshot].src}
                    alt={`${productScreenshots[activeScreenshot].label} screen in Lawyer Diary`}
                    fill
                    className="object-contain object-top"
                    sizes="(max-width: 1024px) 100vw, 1024px"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={showPreviousScreenshot}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-700"
                  aria-label="Show previous product screen"
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </button>
                <div className="hidden flex-wrap justify-center gap-2 sm:flex" aria-label="Choose product screen">
                  {productScreenshots.map((item, index) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setActiveScreenshot(index)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        activeScreenshot === index
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                      aria-current={activeScreenshot === index ? "true" : undefined}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={showNextScreenshot}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700"
                  aria-label="Show next product screen"
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section - 2x2 with hover and metrics */}
        <section
          id="features"
          className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24 lg:py-32"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className={`${prata.className} text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl`}>
                Everything You Need to Run Your Practice
              </h2>
              <p className="mt-4 text-lg text-slate-600">
                Designed specifically for the Pakistani legal system. From managing cause lists to tracking PKR billing, Lawyer Diary fits your exact workflow.
              </p>
            </div>

            <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
              {/* Features Grid */}
              <div className="grid gap-6 sm:grid-cols-2">
                {features.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.title}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md lg:p-8"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#f97316]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <p className="mt-6 text-sm font-semibold text-[#f97316] uppercase tracking-wider">
                        {feature.metric}
                      </p>
                      <h3 className={`${prata.className} mt-2 text-xl font-normal text-slate-900`}>
                        {feature.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Mockup */}
              <div className="flex justify-center">
                <div className="relative w-full max-w-[320px] lg:max-w-[400px]">
                  <Image
                    src="/images/landing/mobile-app.png"
                    alt="Lawyer Diary Mobile App Mockup"
                    width={800}
                    height={800}
                    className="h-auto w-full object-contain drop-shadow-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product principles */}
        <section
          id="product-principles"
          className="relative py-16 sm:py-24 lg:py-32"
        >
          <div className="absolute inset-0 z-0">
             <Image
                src="/images/landing/legal-lifestyle.png"
                alt="Legal desk background"
                fill
                className="object-cover opacity-10"
             />
          </div>
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className={`${prata.className} text-center text-3xl font-normal tracking-tight text-slate-900 sm:text-4xl`}>
              Designed Around Pakistani Legal Work
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-slate-600">
              Practical tools for the way advocates and firms already manage their work—without forcing a foreign workflow.
            </p>
            <div className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
              {[
                {
                  icon: Scale,
                  title: "Matter-first workflow",
                  text: "Keep parties, court details, history, documents, and assigned counsel together.",
                },
                {
                  icon: CheckCircle2,
                  title: "Clear daily priorities",
                  text: "See hearings and practice metrics at a glance, then move directly into the work.",
                },
                {
                  icon: ShieldCheck,
                  title: "Controlled access",
                  text: "Use team roles and shared records to keep firm information organized and accountable.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <Icon className="h-7 w-7 text-orange-600" aria-hidden="true" />
                  <h3 className={`${prata.className} mt-5 text-xl text-slate-900`}>{title}</h3>
                  <p className="mt-3 text-sm text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Prominent Lawyers by City Section */}
        <section
          id="lawyers"
          className="border-b border-black/10 bg-white py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-12 text-center">
              <h2 className={`${prata.className} text-2xl font-normal leading-tight tracking-normal text-black sm:text-3xl`}>
                Connect with Prominent Lawyers
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-center text-base text-black/70">
                Browse lawyer profiles and legal resources across Pakistan&apos;s major legal hubs.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  city: "Islamabad",
                  href: "/lawyers-in-islamabad",
                  description: "Browse advocates serving Islamabad and the federal courts.",
                  image: "/images/blog/judge.svg",
                },
                {
                  city: "Lahore",
                  href: "/lawyers-in-lahore",
                  description: "Explore legal professionals and resources in Lahore.",
                  image: "/images/blog/documents.svg",
                },
                {
                  city: "Karachi",
                  href: "/lawyers-in-karachi",
                  description: "Explore legal professionals and resources in Karachi.",
                  image: "/images/blog/contract.svg",
                },
              ].map((city) => (
                <Link
                  key={city.city}
                  href={city.href}
                  className="group relative overflow-hidden rounded-2xl border border-black/10 bg-slate-50 p-6 transition-all hover:border-[#f97316]/50 hover:shadow-xl sm:p-8"
                >
                  <div className="relative z-10">
                    <h3 className={`${prata.className} text-xl font-normal text-black group-hover:text-[#f97316]`}>
                      Lawyers in {city.city}
                    </h3>
                    <p className="mt-2 text-sm text-black/60">
                      {city.description}
                    </p>
                    <div className="mt-4 flex items-center text-sm font-semibold text-[#f97316]">
                      View Directory <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 h-32 w-32 opacity-10 transition-transform group-hover:scale-110 group-hover:opacity-20">
                    <Image
                      src={city.image}
                      alt={city.city}
                      width={128}
                      height={128}
                      className="h-full w-full object-contain"
                    />
                  </div>
                </Link>
              ))}
            </div>

          </div>
        </section>

        {/* For Solo / For Firms - Quick sections */}
        <section
          id="for-solo"
          className="border-b border-black/10 bg-white py-12 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid gap-10 md:grid-cols-2">
              <div className="rounded-xl border border-black/10 bg-slate-50 p-6">
                <h3 className={`${prata.className} text-lg font-normal leading-[1.3] tracking-normal text-black`}>
                  For Solo Practitioners
                </h3>
                <p className="mt-2 text-sm text-black/70">
                  One login, one workspace. Manage clients, cases, and billing
                  without overhead. Start free today.
                </p>
              </div>
              <div className="rounded-xl border border-black/10 bg-slate-50 p-6">
                <h3 className={`${prata.className} text-lg font-normal leading-[1.3] tracking-normal text-black`}>
                  For Law Firms
                </h3>
                <p className="mt-2 text-sm text-black/70">
                  Team collaboration, role-based access, and firm-wide
                  reporting. Scale from 2 to 10+ advocates.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="frequently-asked-questions"
          className="border-b border-black/10 bg-slate-50/50 py-16 sm:py-20"
          aria-labelledby="faq-heading"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-700">
                Quick answers
              </p>
              <h2
                id="faq-heading"
                className={`${prata.className} mt-3 text-2xl font-normal leading-tight text-black sm:text-3xl`}
              >
                Frequently Asked Questions
              </h2>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {landingFaqs.map(({ question, answer }) => (
                <article
                  key={question}
                  className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm"
                >
                  <h3 className="text-base font-semibold leading-snug text-slate-950">
                    {question}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Free access */}
        <section
          id="free"
          className="border-b border-black/10 bg-slate-50/50 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className={`${prata.className} text-2xl font-normal leading-tight tracking-normal text-black sm:text-3xl`}>
              Full Practice Management, Free to Use
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-black/70">
              Create an account and use the core Lawyer Diary workspace without a trial, subscription, or payment details.
            </p>
            <Link
              href="/sign-up"
              className="mt-8 inline-flex min-h-[48px] items-center whitespace-nowrap rounded-xl bg-[#f97316] px-8 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#ea580c] active:scale-[0.98]"
            >
              Create free account
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>

            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-black/10 bg-white p-5 text-left shadow-sm">
              <p className="text-sm font-semibold text-black">Talk to UX4U</p>
              <div className="mt-2 grid gap-2 text-sm text-black/70 sm:grid-cols-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">Address</p>
                  <p className="mt-1">I 16/3 Service Road East Islamabad</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">Email</p>
                  <a className="mt-1 inline-block hover:text-[#E9730C] hover:underline" href="mailto:info@ux4u.online">
                    info@ux4u.online
                  </a>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-black/40">WhatsApp</p>
                  <a
                    className="mt-1 inline-block hover:text-[#E9730C] hover:underline"
                    href="https://wa.me/923490554719"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    +92 349 0554719
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <LandingFooter variant="landing" />
      </div>
    </>
  );
}
