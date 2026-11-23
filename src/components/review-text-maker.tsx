"use client";

import { useId, useState } from "react";
import { control } from "@/components/booking-form";
import { buttonVariants } from "@/components/ui/button";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

/** What the customer had done, by trade, as it reads mid-sentence. */
const JOBS: Record<string, string> = {
  HVAC: "heating and cooling service",
  Plumbing: "plumbing service",
  Electrical: "electrical work",
  Roofing: "roof work",
  Landscaping: "landscaping work",
  "Pest control": "pest control service",
  Other: "service",
};

const TONES = ["Friendly", "Professional", "Short"] as const;
type Tone = (typeof TONES)[number];

const LINK_PLACEHOLDER = "[your review link]";
const CUSTOMER = "[Customer name]";

function buildText({
  business,
  name,
  trade,
  link,
  tone,
}: {
  business: string;
  name: string;
  trade: string;
  link: string;
  tone: Tone;
}) {
  const biz = business.trim() || "[Your business]";
  const me = name.trim();
  const url = link.trim() || LINK_PLACEHOLDER;
  const job = JOBS[trade] ?? JOBS.Other;
  switch (tone) {
    case "Friendly":
      return `Hi ${CUSTOMER}! ${me ? `This is ${me} with ${biz}. ` : `${biz} here. `}Thanks for having us out for your ${job}. If you were happy with the work, would you mind leaving us a quick Google review? It really helps a small local business like ours: ${url}`;
    case "Professional":
      return `Hello ${CUSTOMER}, ${me ? `this is ${me} from ${biz}` : `thank you from ${biz}`}. ${me ? "Thank you for choosing us" : "We appreciate you choosing us"} for your ${job}. If you have a moment, we'd be grateful for a Google review: ${url}`;
    case "Short":
      return `${biz}: Thanks for choosing us! Mind leaving a quick Google review? ${url}`;
  }
}

export function ReviewTextMaker() {
  const [business, setBusiness] = useState("");
  const [name, setName] = useState("");
  const [trade, setTrade] = useState("HVAC");
  const [link, setLink] = useState("");
  const [tone, setTone] = useState<Tone>("Friendly");
  const [copied, setCopied] = useState(false);
  const ids = {
    business: useId(),
    name: useId(),
    trade: useId(),
    link: useId(),
    out: useId(),
  };

  const text = buildText({ business, name, trade, link, tone });
  const linkLooksWrong =
    link.trim() !== "" && !/^https?:\/\/\S+\.\S+/.test(link.trim());

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      track("review_text_copied");
    } catch {
      const el = document.getElementById(ids.out) as HTMLTextAreaElement | null;
      el?.select();
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={ids.business} className="text-sm font-semibold">
              Business name
            </label>
            <input
              id={ids.business}
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              autoComplete="organization"
              className={cn(control, "mt-1.5 h-11")}
            />
          </div>
          <div>
            <label htmlFor={ids.name} className="text-sm font-semibold">
              Your first name{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </label>
            <input
              id={ids.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="given-name"
              className={cn(control, "mt-1.5 h-11")}
            />
          </div>
        </div>

        <div>
          <label htmlFor={ids.trade} className="text-sm font-semibold">
            Trade
          </label>
          <select
            id={ids.trade}
            value={trade}
            onChange={(e) => setTrade(e.target.value)}
            className={cn(control, "mt-1.5 h-11")}
          >
            {Object.keys(JOBS).map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={ids.link} className="text-sm font-semibold">
            Your Google review link
          </label>
          <input
            id={ids.link}
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://g.page/r/..."
            aria-describedby={`${ids.link}-hint`}
            aria-invalid={linkLooksWrong || undefined}
            className={cn(control, "mt-1.5 h-11")}
          />
          <p
            id={`${ids.link}-hint`}
            className={cn(
              "mt-1.5 text-sm",
              linkLooksWrong ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {linkLooksWrong
              ? "That doesn't look like a link. It should start with https://"
              : "Find it in your Business Profile under “Ask for reviews” (or “Get more reviews”), then copy the link."}
          </p>
        </div>

        <fieldset className="min-w-0">
          <legend className="text-sm font-semibold">Tone</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TONES.map((t) => (
              <label
                key={t}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-2 border px-4 text-sm",
                  tone === t
                    ? "border-foreground bg-card font-semibold"
                    : "border-border",
                )}
              >
                <input
                  type="radio"
                  name="tone"
                  value={t}
                  checked={tone === t}
                  onChange={() => setTone(t)}
                  className="accent-foreground"
                />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex min-w-0 flex-col gap-4 border border-foreground bg-card p-6 lg:sticky lg:top-24 lg:col-span-6">
        <label htmlFor={ids.out} className="label-mono text-muted-foreground">
          Your text
        </label>
        <textarea
          id={ids.out}
          readOnly
          value={text}
          rows={6}
          className={cn(control, "resize-none py-3 text-base leading-relaxed")}
        />
        <p className="text-sm text-muted-foreground">
          Replace <span className="font-mono">{CUSTOMER}</span> for each
          customer. {text.length} characters
          {text.length > 160 ? " (sends as 2 texts on some phones)" : ""}.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={copy}
            className={buttonVariants({ size: "lg" })}
          >
            {copied ? "Copied" : "Copy text"}
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? "Text copied" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
