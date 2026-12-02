import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getListings, type Listing, tradeGroup } from "@/lib/directory";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

/** One page per business, under its first trade only (no duplicates). */
export async function generateStaticParams() {
  return (await getListings()).map((l) => ({
    trade: l.tradeSlugs[0],
    slug: l.slug,
  }));
}

async function find(trade: string, slug: string): Promise<Listing | undefined> {
  return (await getListings()).find(
    (l) => l.slug === slug && l.tradeSlugs[0] === trade,
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/directory/[trade]/[slug]">): Promise<Metadata> {
  const { trade, slug } = await params;
  const l = await find(trade, slug);
  if (!l) return {};
  const where = l.cities.slice(0, 3).join(", ");
  return pageMetadata({
    title: `${l.name}: ${l.trades.join(" & ")} in ${where}`,
    description: `${l.name}, ${l.trades.join(" and ").toLowerCase()} serving ${l.cities.join(", ")}. Phone ${l.phone}${l.services.length ? `. Services: ${l.services.slice(0, 4).join(", ")}` : ""}.`,
    path: l.href,
  });
}

export default async function ListingPage({
  params,
}: PageProps<"/directory/[trade]/[slug]">) {
  const { trade, slug } = await params;
  const l = await find(trade, slug);
  if (!l) notFound();
  const primary = l.trades[0];

  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Directory", path: "/directory" },
          { name: primary, path: `/directory/${l.tradeSlugs[0]}` },
          { name: l.name, path: l.href },
        ])}
      />
      <PageHeader
        eyebrow={`Austin trades directory / ${primary}`}
        title={l.name}
        lead={
          l.description ?? `${l.trades.join(" and ")} serving the Austin area.`
        }
      />

      <section className="container-kd section-y grid gap-12 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-10 lg:col-span-7">
          <div className="flex flex-wrap gap-3">
            <a href={l.phoneHref} className={buttonVariants({ size: "lg" })}>
              Call {l.phone}
            </a>
            {l.website && (
              <a
                href={l.website}
                target="_blank"
                rel="noopener nofollow"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Visit website
              </a>
            )}
            {l.googleUrl && (
              <a
                href={l.googleUrl}
                target="_blank"
                rel="noopener nofollow"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Google reviews
              </a>
            )}
          </div>

          {l.services.length > 0 && (
            <div>
              <h2 className="label-mono text-muted-foreground">Services</h2>
              <ul className="mt-4 grid border-t border-foreground sm:grid-cols-2">
                {l.services.map((s) => (
                  <li key={s} className="border-b border-border py-3">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="label-mono text-muted-foreground">Service area</h2>
            <p className="mt-3">{l.cities.join(" · ")}</p>
          </div>

          <div>
            <h2 className="label-mono text-muted-foreground">Trades</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {l.trades.map((t, i) => (
                <li key={t}>
                  <Link
                    href={`/directory/${l.tradeSlugs[i]}`}
                    className="inline-block border border-border bg-card px-3 py-1.5 text-sm hover:border-foreground"
                  >
                    More Austin {tradeGroup(l.tradeSlugs[i]).plural}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          {l.hours && (
            <div className="border border-border bg-card p-6">
              <h2 className="font-display text-lg">Hours</h2>
              <p className="mt-2">{l.hours}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Hours can change. Call ahead to confirm.
              </p>
            </div>
          )}
          <div className="border border-dashed border-foreground/40 p-6">
            <h2 className="font-display text-lg">Is this your business?</h2>
            <p className="mt-2 text-sm text-muted-foreground text-pretty">
              Update your details, add your hours and services, or remove this
              listing. It&apos;s free.
            </p>
            <Link
              href="/directory/list-your-business"
              className="mt-4 inline-block text-sm font-semibold underline-offset-4 hover:underline"
            >
              Update this listing →
            </Link>
          </div>
          <div className="bg-foreground p-6 text-background">
            <p className="label-mono opacity-80">For trades owners</p>
            <h2 className="font-display text-lg mt-3">
              Want more calls than a listing can bring?
            </h2>
            <p className="mt-2 text-sm opacity-80 text-pretty">
              Free 20-minute lead audit from Kertz Digital, the team behind this
              directory.
            </p>
            <Link
              href="/book?from=directory-listing"
              className={buttonVariants({ className: "mt-5" })}
            >
              Book a free audit
            </Link>
          </div>
        </aside>
      </section>

      <section className="container-kd pb-16">
        <p className="text-sm text-muted-foreground text-pretty">
          This listing shows public business information. Kertz Digital
          doesn&apos;t endorse or guarantee any business listed here.{" "}
          <Link href="/directory" className="underline underline-offset-4">
            Back to the directory
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
