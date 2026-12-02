import type { MetadataRoute } from "next";
import { industries } from "@/content/industries";
import { services } from "@/content/services";
import { toolHref, tools } from "@/content/tools";
import { getDirectoryTrades, getListings } from "@/lib/directory";
import { absoluteUrl } from "@/lib/seo";

// Add new public routes here so search engines can find them.
const routes: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/privacy", priority: 0.2 },
  { path: "/sms-terms", priority: 0.2 },
  { path: "/services", priority: 0.9 },
  ...services.map((s) => ({ path: s.href, priority: 0.9 })),
  { path: "/pricing", priority: 0.8 },
  { path: "/industries", priority: 0.8 },
  ...industries.map((i) => ({ path: `/industries/${i.slug}`, priority: 0.8 })),
  { path: "/tools", priority: 0.7 },
  ...tools
    .filter((t) => !t.soon)
    .map((t) => ({ path: toolHref(t.slug), priority: 0.7 })),
  { path: "/directory", priority: 0.7 },
  { path: "/directory/list-your-business", priority: 0.5 },
  { path: "/about", priority: 0.6 },
  { path: "/book", priority: 0.8 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const directory = [
    ...(await getDirectoryTrades()).map((t) => ({
      path: `/directory/${t.slug}`,
      priority: 0.6,
    })),
    ...(await getListings()).map((l) => ({ path: l.href, priority: 0.5 })),
  ];
  return [...routes, ...directory].map(({ path, priority }) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority,
  }));
}
