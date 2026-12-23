import { cn } from "@/lib/utils";

type AppScreenshotProps = {
  /** File name in public/screenshots/app, without the size ending. */
  name: string;
  alt: string;
  className?: string;
  priority?: boolean;
};

/** A real app screen: the phone version on phones, the desktop version from 640px up. */
export function AppScreenshot({ name, alt, className, priority = false }: AppScreenshotProps) {
  const base = `/screenshots/app/${name}`;
  return (
    <picture>
      <source media="(min-width: 640px)" srcSet={`${base}-desktop.webp`} width={1920} height={1080} />
      {/* next/image cannot swap to a differently shaped picture per screen size. */}
      <img
        src={`${base}-phone.webp`}
        alt={alt}
        width={780}
        height={1560}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={cn("block h-auto w-full", className)}
      />
    </picture>
  );
}
