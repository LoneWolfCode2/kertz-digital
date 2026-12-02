import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { buttonVariants } from "@/components/ui/button";
import { getSeasons } from "@/lib/busy-season";
import { getDirectoryTrades, getListings, tradeGroup } from "@/lib/directory";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getDirectoryTrades()).map((t) => ({ trade: t.slug }));
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function generateMetadata({
  params,
}: PageProps<"/directory/[trade]">): Promise<Metadata> {
  const { trade } = await params;
  const t = (await getDirectoryTrades()).find((x) => x.slug === trade);
  if (!t) return {};
  const group = tradeGroup(t.slug).plural;
  return pageMetadata({
    title: `Austin ${cap(group)}: Local ${t.label} Businesses`,
    description: `Find local ${group} serving Austin, Round Rock, Cedar Park, and nearby. Phone numbers, services, and service areas in one place.`,
    path: `/directory/${t.slug}`,
  });
}

export default async function DirectoryTradePage({
  params,
}: PageProps<"/directory/[trade]">) {
  const { trade } = await params;
  const trades = await getDirectoryTrades();
  const t = trades.find((x) => x.slug === trade);
  if (!t) notFound();

  const listings = (await getListings()).filter((l) =>
    l.tradeSlugs.includes(t.slug),
  );
  const group = tradeGroup(t.slug).plural;
  const season = getSeasons().trades.find((s) => s.trade === t.label);
  const path = `/directory/${t.slug}`;

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/directory" },
          { name: t.label, path },
        ])}
      />
      <PageHeader
        eyebrow={`Austin trades directory / ${t.label}`}
        title={`Austin ${group}`}
        lead={`Local ${group} serving the Austin area, with phone numbers, services, and service areas in one place.`}
      />

      <section className="container-kd section-y grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <p className="label-mono text-muted-foreground">
            {listings.length}{" "}
            {listings.length === 1 ? "business" : "businesses"}
          </p>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {listings.map((l) => (
              <li
                key={l.slug}
                className="flex min-w-0 flex-col gap-3 border border-border bg-card p-6"
              >
                <p className="label-mono text-muted-foreground">
                  {l.trades.join(" · ")}
                </p>
                <h2 className="font-display text-lg">
                  <Link
                    href={l.href}
                    className="underline-offset-4 hover:underline"
                  >
                    {l.name}
                  </Link>
                </h2>
                {l.description && (
                  <p className="text-sm text-muted-foreground text-pretty">
                    {l.description}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  {l.cities.join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
                  <a
                    href={l.phoneHref}
                    className="font-mono font-semibold underline-offset-4 hover:underline"
                  >
                    {l.phone}
                  </a>
                  <Link
                    href={l.href}
                    className="underline-offset-4 hover:underline"
                  >
                    Details →
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-sm text-muted-foreground text-pretty">
            Listings show public business information. Kertz Digital
            doesn&apos;t endorse or guarantee any business listed here.{" "}
            <Link
              href="/directory/list-your-business"
              className="underline underline-offset-4"
            >
              Add, update, or remove a listing
            </Link>
            .
          </p>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:col-span-4">
          {season && (
            <div className="border border-border bg-card p-6">
              <p className="label-mono text-muted-foreground">
                When {group} are busiest
              </p>
              <p className="mt-3 font-semibold">{season.summary}</p>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                Book routine work outside the rush to get on the schedule
                sooner.
              </p>
              <Link
                href="/tools/busy-season-calendar"
                className="mt-4 inline-block text-sm font-semibold underline-offset-4 hover:underline"
              >
                See the busy-season calendar →
              </Link>
            </div>
          )}
          <div className="border border-border bg-card p-6">
            <p className="label-mono text-muted-foreground">Other trades</p>
            <ul className="mt-3 space-y-2 text-sm">
              {trades
                .filter((x) => x.slug !== t.slug)
                .map((x) => (
                  <li key={x.slug}>
                    <Link
                      href={`/directory/${x.slug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      Austin {tradeGroup(x.slug).plural} ({x.count})
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
          <div className="border border-foreground bg-secondary p-6">
            <p className="label-mono text-muted-foreground">
              For business owners
            </p>
            <h2 className="font-display text-lg mt-3">
              Own an Austin{" "}
              {t.label === t.label.toUpperCase()
                ? t.label
                : t.label.toLowerCase()}{" "}
              business? Get listed free.
            </h2>
            <Link
              href="/directory/list-your-business"
              className={buttonVariants({ className: "mt-5" })}
            >
              List my business
            </Link>
          </div>
        </aside>
      </section>

      <CtaBand />
    </main>
  );
}
