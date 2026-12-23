import type { Metadata } from "next";
import { CityDirectory } from "@/components/CityDirectory";
import { CITY_DATA } from "@/lib/city-data";

export const metadata: Metadata = {
  title: "Lawyers in Karachi: Listings by Practice Area",
  description: `Find lawyers and law firms in Karachi. Explore practice areas, FAQs, and contact information for legal services in Karachi, Pakistan.`,
  alternates: { canonical: "/lawyers-in-karachi" },
};

export default function KarachiLawyersPage() {
  return <CityDirectory cityKey="karachi" />;
}
