import { AppShell } from "@/components/layout/AppShell";
import { RankingsClient } from "@/components/rankings/RankingsClient";
import { cricketServerApi } from "@/api/server/cricketServerApi";

export const dynamic = "force-dynamic";

export default async function RankingsPage() {
  const { rankings, source } = await cricketServerApi.getRankings();

  return (
    <AppShell>
      <RankingsClient initialRankings={rankings} source={source} />
    </AppShell>
  );
}
