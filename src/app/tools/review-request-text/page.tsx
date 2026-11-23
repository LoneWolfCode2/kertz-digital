import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/page-header";
import { ReviewTextMaker } from "@/components/review-text-maker";
import { CtaBand } from "@/components/sections/cta-band";
import { breadcrumbSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Google Review Request Text Maker for Contractors",
  description:
    "Write a short, friendly text asking happy customers for a Google review. Pick your trade and tone, add your review link, copy. Free, no signup.",
  path: "/tools/review-request-text",
});

const tips = [
  {
    title: "Send it the same day",
    body: "Ask while the job is fresh, ideally before you leave the driveway or that evening.",
  },
  {
    title: "Ask every happy customer",
    body: "Don't only ask the ones you think will leave five stars. Google doesn't allow picking and choosing who gets asked.",
  },
  {
    title: "Never offer a reward",
    body: "Discounts or gifts for reviews break Google's rules and can get reviews removed or your profile flagged.",
  },
  {
    title: "Only text your own customers",
    body: "Send this to people who gave you their number for the job, and reply to every review you get.",
  },
];

export default function ReviewRequestTextPage() {
  return (
    <main>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Free tools", path: "/tools" },
          {
            name: "Review request text maker",
            path: "/tools/review-request-text",
          },
        ])}
      />
      <PageHeader
        eyebrow="Free tools / Review request text maker"
        title="Get more Google reviews with one text."
        lead="Happy customers are much more likely to leave a review when you ask at the right time and make it easy. Fill in your details and copy a ready-to-send text."
      />

      <section className="container-kd section-y">
        <ReviewTextMaker />
      </section>

      <section className="container-kd section-y pt-0">
        <p className="label-mono text-muted-foreground">
          Four habits that get more reviews
        </p>
        <ul className="mt-6 grid border-t border-l border-border md:grid-cols-2">
          {tips.map((t) => (
            <li
              key={t.title}
              className="border-r border-b border-border bg-card p-6"
            >
              <h2 className="font-display text-lg">{t.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground text-pretty">
                {t.body}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground text-pretty">
          See where reviews fit in your overall Google presence with the{" "}
          <Link
            href="/tools/google-profile-checklist"
            className="text-foreground underline underline-offset-4"
          >
            Google profile checklist
          </Link>
          .
        </p>
      </section>

      <CtaBand />
    </main>
  );
}
