import { CityDirectory } from "@/components/CityDirectory";
import { CITY_DATA } from "@/lib/city-data";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Lawyers in Karachi: Listings by Practice Area",
  description: `Find lawyers and law firms in Karachi. Explore practice areas, FAQs, and contact information for legal services in Karachi, Pakistan.`,
  alternates: { canonical: "/lawyers-in-karachi" },
});

export default function KarachiLawyersPage() {
  return <CityDirectory cityKey="karachi" />;
}
