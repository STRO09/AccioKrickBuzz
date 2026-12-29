import { AppShell } from "@/components/layout/AppShell";
import { NewsClient } from "@/components/news/NewsClient";
import { cricketServerApi } from "@/api/server/cricketServerApi";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const { articles, source } = await cricketServerApi.getNews();

  return (
    <AppShell>
      <NewsClient initialArticles={articles} source={source} />
    </AppShell>
  );
}
