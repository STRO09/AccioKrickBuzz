import { AppShell } from "@/components/layout/AppShell";
import { SeriesClient } from "@/components/series/SeriesClient";
import { cricketServerApi } from "@/api/server/cricketServerApi";

export const dynamic = "force-dynamic";

export default async function SeriesPage() {
  const { series, source } = await cricketServerApi.getSeries();

  return (
    <AppShell>
      <SeriesClient initialSeries={series} source={source} />
    </AppShell>
  );
}
