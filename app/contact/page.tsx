import { ContactForm } from "@/components/contact/contact-form";
import { Mail, MessageCircle, MapPin } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact the Lawyer Diary team in Islamabad by form, email or WhatsApp for help with your account, cases, hearings or billing.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:gap-4 md:gap-5">
        <Link href="/" className="w-fit text-sm font-medium text-primary hover:underline">
          ← Back to Lawyer Diary
        </Link>
      {/* Hero Header - SAP Fiori Horizon Style */}
      <div className="sap-card-hero">
        <div className="sap-card-body">
          <div className="sap-card-header">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0 sm:h-14 sm:w-14">
                <Mail className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-foreground sm:text-2xl">Contact Us</h1>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  Get in touch with our support team.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:gap-4 md:gap-5 md:grid-cols-2">
        <div className="sap-card-success">
          <div className="sap-card-body space-y-4">
            <div className="sap-card-header">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground sm:text-lg">Get in Touch</h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  We&apos;re here to help! Reach out to us through any of these channels.
                </p>
              </div>
            </div>
            <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Email</p>
                <a
                  href="mailto:info@ux4u.site"
                  className="text-primary hover:underline"
                >
                  info@ux4u.site
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">WhatsApp</p>
                <a
                  href="https://wa.me/923490554719"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  +92 349 0554719
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Location</p>
                <p className="text-muted-foreground">Pakistan</p>
              </div>
            </div>
          </div>
        </div>
        </div>

        <div className="sap-card-success">
          <div className="sap-card-body space-y-4">
            <div className="sap-card-header">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-foreground sm:text-lg">Send us a Message</h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Fill out the form below and we&apos;ll get back to you as soon as possible.
                </p>
              </div>
            </div>
            <ContactForm />
          </div>
        </div>
      </div>
      </div>
    </main>
  );
}
