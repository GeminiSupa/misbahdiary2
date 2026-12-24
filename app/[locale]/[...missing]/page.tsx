import { notFound } from "next/navigation";

/** Unknown addresses get the 404 page in the reader's language. */
export default function MissingPage() {
  notFound();
}
