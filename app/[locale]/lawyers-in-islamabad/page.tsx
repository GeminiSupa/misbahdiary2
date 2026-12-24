import { CityDirectory } from "@/components/CityDirectory";
import { CITY_DATA } from "@/lib/city-data";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "Lawyers in Islamabad: Listings by Practice Area",
  description: `Find lawyers and law firms in Islamabad. Explore practice areas, FAQs, and contact information for legal services in Islamabad, Pakistan.`,
  alternates: { canonical: "/lawyers-in-islamabad" },
});

export default function IslamabadLawyersPage() {
  return <CityDirectory cityKey="islamabad" />;
}
