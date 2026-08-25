import Image from "next/image";
import Link from "next/link";
import { BlogHeaderActions } from "@/components/blog/blog-header-actions";

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-black/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <Link
            href="/"
            className="flex min-h-[44px] min-w-[44px] items-center text-sm font-medium text-black/80 transition hover:text-black"
          >
            ← Lawyer Diary
          </Link>
          <Link href="/blog" className="shrink-0">
            <Image
              src="/ux4u-logo.png"
              alt="UX4U"
              width={80}
              height={28}
              className="h-7 w-auto"
              unoptimized
            />
          </Link>
          <BlogHeaderActions />
        </div>
      </header>
      {children}
    </div>
  );
}
