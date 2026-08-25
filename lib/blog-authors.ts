export type BlogAuthorProfile = {
  slug: string;
  name: string;
  role: string;
  description: string;
  expertise: string[];
};

export const BLOG_AUTHOR_PROFILES: BlogAuthorProfile[] = [
  {
    slug: "omer-farooq",
    name: "Omer Farooq",
    role: "Contributor",
    description:
      "Omer Farooq contributes analysis and practical guides on the rule of law, consumer awareness, legal technology, and issues affecting ordinary Pakistanis.",
    expertise: [
      "Rule of law",
      "Consumer awareness",
      "Legal technology",
      "Public-interest commentary",
    ],
  },
];

export function getBlogAuthorProfileByName(
  name: string | undefined,
): BlogAuthorProfile | undefined {
  if (!name) return undefined;
  return BLOG_AUTHOR_PROFILES.find((author) => author.name === name);
}

export function getBlogAuthorProfileBySlug(
  slug: string,
): BlogAuthorProfile | undefined {
  return BLOG_AUTHOR_PROFILES.find((author) => author.slug === slug);
}

export function getBlogAuthorPath(author: BlogAuthorProfile): string {
  return `/blog/authors/${author.slug}`;
}
