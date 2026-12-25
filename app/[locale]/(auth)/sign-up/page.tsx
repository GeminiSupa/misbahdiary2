import { SignUpForm } from "@/components/auth/sign-up-form";
import { pageMetadata } from "@/lib/i18n/metadata";

const title = "Create a Free Lawyer Account";
const description =
  "Create a free Lawyer Diary account. Keep cases, court dates, clients and PKR invoices in one place, in Urdu or English. No card needed.";

export const generateMetadata = pageMetadata({
  title,
  description,
  alternates: { canonical: "/sign-up" },
  openGraph: { title, description, url: "/sign-up", type: "website", images: ["/og-image.png"] },
  // The other account pages stay out of search. People do look for this one.
  robots: { index: true, follow: true },
});

export default function SignUpPage() {
  return (
    <div className="space-y-6">
      <SignUpForm />
    </div>
  );
}
