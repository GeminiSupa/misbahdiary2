import { CityDirectory } from "@/components/CityDirectory";
import { CITY_DATA } from "@/lib/city-data";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Lawyers in Lahore: Listings by Practice Area",
  description: `Find lawyers and law firms in Lahore. Explore practice areas, FAQs, and contact information for legal services in Lahore, Pakistan.`,
  alternates: { canonical: "/lawyers-in-lahore" },
});

export default function LahoreLawyersPage() {
  return <CityDirectory cityKey="lahore" />;
}
