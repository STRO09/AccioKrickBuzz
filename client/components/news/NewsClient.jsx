"use client";

import { useMemo, useState } from "react";
import { BookOpen, Clock, User } from "lucide-react";
import { Modal } from "@/components/common/modal";
import { cn } from "@/lib/utils";

export function NewsClient({ initialArticles = [], source = "fixture" }) {
  const [category, setCategory] = useState("All");
  const [activeArticle, setActiveArticle] = useState(null);

  const categories = useMemo(() => {
    const unique = new Set(initialArticles.map((a) => a.category).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [initialArticles]);

  const filtered = useMemo(() => {
    if (category === "All") return initialArticles;
    return initialArticles.filter((a) => a.category === category);
  }, [initialArticles, category]);

  const [lead, ...rest] = filtered;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cricket News &amp; Analysis
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Match reports, tactical breakdowns, and pre-series briefings.
          </p>
        </div>

        {source === "fixture" && (
          <span className="w-fit rounded-md border border-border bg-surface/60 px-2.5 py-1 text-xs text-foreground">
            Editorial fixture preview (News API pending)
          </span>
        )}
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="News categories"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
      >
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={cn(
                "h-9 shrink-0 rounded-md border px-3.5 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-background text-foreground hover:bg-surface/60",
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Featured Lead Story */}
      {lead && (
        <article className="rounded-xl border border-border bg-background p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-primary/15 px-2 py-0.5 font-semibold text-primary">
              {lead.category}
            </span>
            <span className="text-muted-foreground">{lead.publishedAt}</span>
            <span className="text-muted-foreground">· {lead.readTime}</span>
          </div>

          <h2 className="mt-3 max-w-3xl text-xl font-bold leading-snug text-foreground sm:text-2xl">
            {lead.headline}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {lead.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              By {lead.author}
            </span>

            <button
              type="button"
              onClick={() => setActiveArticle(lead)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Read full report</span>
            </button>
          </div>
        </article>
      )}

      {/* Secondary Articles Grid */}
      {rest.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <article
              key={article.id}
              className="flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-border bg-background p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-surface px-2 py-0.5 font-medium text-foreground">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {article.readTime}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">
                  {article.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {article.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                <span className="text-muted-foreground">
                  {article.author} · {article.publishedAt}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="font-semibold text-primary hover:underline"
                >
                  Read
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Article Reader Modal */}
      <Modal
        open={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        showCrossButton
        showCloseButton={false}
        size="lg"
        title={activeArticle?.headline}
        description={
          activeArticle
            ? `${activeArticle.category} · By ${activeArticle.author} · ${activeArticle.publishedAt}`
            : undefined
        }
      >
        <div className="space-y-4 text-sm leading-relaxed text-foreground sm:text-base">
          {activeArticle?.body?.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </Modal>
    </div>
  );
}
