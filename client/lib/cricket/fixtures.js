import { toISODate, shiftISODate } from "./formatters";

/**
 * Isolated placeholder fixtures matching the backend Mongoose schemas
 * (Match, Team, Ball, Prediction, ChatMessage) plus Series, News, and Rankings.
 *
 * Used strictly as a fallback when backend REST endpoints are not yet mounted
 * or unreachable, and clearly tagged as `source: "fixture"`.
 */

const INDIA_PLAYERS = [
  { _id: "ind-1", name: "Rohit Sharma", role: "batter" },
  { _id: "ind-2", name: "Yashasvi Jaiswal", role: "batter" },
  { _id: "ind-3", name: "Virat Kohli", role: "batter" },
  { _id: "ind-4", name: "Suryakumar Yadav", role: "batter" },
  { _id: "ind-5", name: "Rishabh Pant", role: "wicket_keeper" },
  { _id: "ind-6", name: "Hardik Pandya", role: "all_rounder" },
  { _id: "ind-7", name: "Ravindra Jadeja", role: "all_rounder" },
  { _id: "ind-8", name: "Axar Patel", role: "all_rounder" },
  { _id: "ind-9", name: "Kuldeep Yadav", role: "bowler" },
  { _id: "ind-10", name: "Jasprit Bumrah", role: "bowler" },
  { _id: "ind-11", name: "Arshdeep Singh", role: "bowler" },
];

const AUS_PLAYERS = [
  { _id: "aus-1", name: "Travis Head", role: "batter" },
  { _id: "aus-2", name: "Steve Smith", role: "batter" },
  { _id: "aus-3", name: "Marnus Labuschagne", role: "batter" },
  { _id: "aus-4", name: "Glenn Maxwell", role: "all_rounder" },
  { _id: "aus-5", name: "Josh Inglis", role: "wicket_keeper" },
  { _id: "aus-6", name: "Cameron Green", role: "all_rounder" },
  { _id: "aus-7", name: "Marcus Stoinis", role: "all_rounder" },
  { _id: "aus-8", name: "Pat Cummins", role: "bowler" },
  { _id: "aus-9", name: "Mitchell Starc", role: "bowler" },
  { _id: "aus-10", name: "Adam Zampa", role: "bowler" },
  { _id: "aus-11", name: "Josh Hazlewood", role: "bowler" },
];

const ENG_PLAYERS = [
  { _id: "eng-1", name: "Phil Salt", role: "wicket_keeper" },
  { _id: "eng-2", name: "Jos Buttler", role: "batter" },
  { _id: "eng-3", name: "Will Jacks", role: "all_rounder" },
  { _id: "eng-4", name: "Harry Brook", role: "batter" },
  { _id: "eng-5", name: "Liam Livingstone", role: "all_rounder" },
  { _id: "eng-6", name: "Sam Curran", role: "all_rounder" },
  { _id: "eng-7", name: "Jofra Archer", role: "bowler" },
  { _id: "eng-8", name: "Adil Rashid", role: "bowler" },
  { _id: "eng-9", name: "Mark Wood", role: "bowler" },
  { _id: "eng-10", name: "Reece Topley", role: "bowler" },
  { _id: "eng-11", name: "Gus Atkinson", role: "bowler" },
];

const SA_PLAYERS = [
  { _id: "sa-1", name: "Quinton de Kock", role: "wicket_keeper" },
  { _id: "sa-2", name: "Reeza Hendricks", role: "batter" },
  { _id: "sa-3", name: "Aiden Markram", role: "all_rounder" },
  { _id: "sa-4", name: "Heinrich Klaasen", role: "batter" },
  { _id: "sa-5", name: "David Miller", role: "batter" },
  { _id: "sa-6", name: "Marco Jansen", role: "all_rounder" },
  { _id: "sa-7", name: "Keshav Maharaj", role: "bowler" },
  { _id: "sa-8", name: "Kagiso Rabada", role: "bowler" },
  { _id: "sa-9", name: "Anrich Nortje", role: "bowler" },
  { _id: "sa-10", name: "Tabraiz Shamsi", role: "bowler" },
  { _id: "sa-11", name: "Ottneil Baartman", role: "bowler" },
];

export const FIXTURE_TEAMS = {
  IND: { _id: "team-ind", name: "India", shortName: "IND", country: "India", players: INDIA_PLAYERS },
  AUS: { _id: "team-aus", name: "Australia", shortName: "AUS", country: "Australia", players: AUS_PLAYERS },
  ENG: { _id: "team-eng", name: "England", shortName: "ENG", country: "England", players: ENG_PLAYERS },
  SA: { _id: "team-sa", name: "South Africa", shortName: "SA", country: "South Africa", players: SA_PLAYERS },
};

function createDemoInnings1() {
  return {
    innings: 1,
    battingTeam: "team-ind",
    bowlingTeam: "team-aus",
    runs: 184,
    wickets: 5,
    legalBalls: 120,
    target: null,
    striker: "ind-6",
    nonStriker: "ind-7",
    bowler: "aus-9",
    lastBowler: "aus-8",
    nextBatter: 7,
    batters: [
      { id: "ind-1", runs: 42, balls: 24, fours: 5, sixes: 2, out: true, dismissal: "c Inglis b Starc" },
      { id: "ind-2", runs: 19, balls: 14, fours: 3, sixes: 0, out: true, dismissal: "b Hazlewood" },
      { id: "ind-3", runs: 54, balls: 36, fours: 6, sixes: 1, out: true, dismissal: "c Head b Zampa" },
      { id: "ind-4", runs: 31, balls: 18, fours: 3, sixes: 2, out: true, dismissal: "lbw b Cummins" },
      { id: "ind-5", runs: 12, balls: 11, fours: 1, sixes: 0, out: true, dismissal: "c Maxwell b Zampa" },
      { id: "ind-6", runs: 18, balls: 12, fours: 1, sixes: 1, out: false },
      { id: "ind-7", runs: 5, balls: 5, fours: 0, sixes: 0, out: false },
    ],
    bowlers: [
      { id: "aus-9", legalBalls: 24, maidens: 0, runs: 38, wickets: 1 },
      { id: "aus-11", legalBalls: 24, maidens: 0, runs: 32, wickets: 1 },
      { id: "aus-8", legalBalls: 24, maidens: 0, runs: 41, wickets: 1 },
      { id: "aus-10", legalBalls: 24, maidens: 0, runs: 35, wickets: 2 },
      { id: "aus-4", legalBalls: 24, maidens: 0, runs: 38, wickets: 0 },
    ],
  };
}

function createDemoInnings2() {
  return {
    innings: 2,
    battingTeam: "team-aus",
    bowlingTeam: "team-ind",
    runs: 146,
    wickets: 4,
    legalBalls: 93, // 15.3 overs
    target: 185,
    striker: "aus-4",
    nonStriker: "aus-6",
    bowler: "ind-10",
    lastBowler: "ind-9",
    nextBatter: 6,
    batters: [
      { id: "aus-1", runs: 48, balls: 27, fours: 6, sixes: 2, out: true, dismissal: "b Bumrah" },
      { id: "aus-2", runs: 22, balls: 19, fours: 2, sixes: 0, out: true, dismissal: "c Pant b Arshdeep" },
      { id: "aus-3", runs: 14, balls: 13, fours: 1, sixes: 0, out: true, dismissal: "lbw b Kuldeep" },
      { id: "aus-4", runs: 39, balls: 19, fours: 4, sixes: 2, out: false },
      { id: "aus-5", runs: 7, balls: 6, fours: 1, sixes: 0, out: true, dismissal: "b Axar" },
      { id: "aus-6", runs: 12, balls: 9, fours: 1, sixes: 0, out: false },
    ],
    bowlers: [
      { id: "ind-10", legalBalls: 21, maidens: 0, runs: 26, wickets: 1 },
      { id: "ind-11", legalBalls: 18, maidens: 0, runs: 31, wickets: 1 },
      { id: "ind-9", legalBalls: 24, maidens: 0, runs: 34, wickets: 1 },
      { id: "ind-8", legalBalls: 18, maidens: 0, runs: 29, wickets: 1 },
      { id: "ind-6", legalBalls: 12, maidens: 0, runs: 26, wickets: 0 },
    ],
  };
}

export function getFixtureMatches(referenceDate = new Date()) {
  const todayISO = toISODate(referenceDate);
  const yesterdayISO = shiftISODate(todayISO, -1);
  const tomorrowISO = shiftISODate(todayISO, 1);

  return [
    {
      _id: "demo",
      series: "Krikbuzz Always-Live T20 Showcase",
      matchNumber: "Live Demo",
      teamA: FIXTURE_TEAMS.IND,
      teamB: FIXTURE_TEAMS.AUS,
      status: "live",
      paused: false,
      gameNo: 1,
      lastSeq: 12,
      venue: "Wankhede Stadium, Mumbai",
      tossWinner: "team-ind",
      tossDecision: "bat",
      scheduledAt: `${todayISO}T14:00:00.000Z`,
      dateISO: todayISO,
      firstInnings: createDemoInnings1(),
      state: createDemoInnings2(),
    },
    {
      _id: "match-1",
      series: "Border-Gavaskar T20I Series 2026",
      matchNumber: "1st T20I",
      teamA: FIXTURE_TEAMS.IND,
      teamB: FIXTURE_TEAMS.AUS,
      status: "live",
      paused: false,
      gameNo: 1,
      lastSeq: 6,
      venue: "Wankhede Stadium, Mumbai",
      tossWinner: "team-ind",
      tossDecision: "bat",
      scheduledAt: `${todayISO}T13:30:00.000Z`,
      dateISO: todayISO,
      firstInnings: null,
      state: {
        innings: 1,
        battingTeam: "team-ind",
        bowlingTeam: "team-aus",
        runs: 78,
        wickets: 1,
        legalBalls: 45, // 7.3 overs
        target: null,
        striker: "ind-3",
        nonStriker: "ind-1",
        bowler: "aus-10",
        lastBowler: "aus-8",
        nextBatter: 3,
        batters: [
          { id: "ind-1", runs: 34, balls: 21, fours: 4, sixes: 1, out: false },
          { id: "ind-2", runs: 16, balls: 11, fours: 2, sixes: 1, out: true, dismissal: "c Head b Cummins" },
          { id: "ind-3", runs: 25, balls: 13, fours: 3, sixes: 0, out: false },
        ],
        bowlers: [
          { id: "aus-9", legalBalls: 12, maidens: 0, runs: 22, wickets: 0 },
          { id: "aus-8", legalBalls: 18, maidens: 0, runs: 27, wickets: 1 },
          { id: "aus-11", legalBalls: 12, maidens: 0, runs: 19, wickets: 0 },
          { id: "aus-10", legalBalls: 3, maidens: 0, runs: 10, wickets: 0 },
        ],
      },
    },
    {
      _id: "match-3",
      series: "Atlantic T20 Tri-Series",
      matchNumber: "4th T20I",
      teamA: FIXTURE_TEAMS.ENG,
      teamB: FIXTURE_TEAMS.SA,
      status: "upcoming",
      paused: false,
      gameNo: 1,
      lastSeq: 0,
      venue: "Lord's, London",
      scheduledAt: `${todayISO}T18:30:00.000Z`,
      dateISO: todayISO,
      firstInnings: null,
      state: null,
    },
    {
      _id: "match-2",
      series: "Border-Gavaskar T20I Series 2026",
      matchNumber: "2nd T20I",
      teamA: FIXTURE_TEAMS.AUS,
      teamB: FIXTURE_TEAMS.IND,
      status: "upcoming",
      paused: false,
      gameNo: 1,
      lastSeq: 0,
      venue: "Narendra Modi Stadium, Ahmedabad",
      scheduledAt: `${tomorrowISO}T14:00:00.000Z`,
      dateISO: tomorrowISO,
      firstInnings: null,
      state: null,
    },
    {
      _id: "match-4",
      series: "Atlantic T20 Tri-Series",
      matchNumber: "3rd T20I",
      teamA: FIXTURE_TEAMS.SA,
      teamB: FIXTURE_TEAMS.ENG,
      status: "completed",
      paused: false,
      gameNo: 1,
      lastSeq: 240,
      venue: "Newlands, Cape Town",
      scheduledAt: `${yesterdayISO}T16:00:00.000Z`,
      dateISO: yesterdayISO,
      result: "South Africa won by 14 runs",
      firstInnings: {
        innings: 1,
        battingTeam: "team-sa",
        bowlingTeam: "team-eng",
        runs: 192,
        wickets: 6,
        legalBalls: 120,
        target: null,
        batters: [
          { id: "sa-1", runs: 61, balls: 34, fours: 7, sixes: 3, out: true, dismissal: "c Buttler b Archer" },
          { id: "sa-4", runs: 53, balls: 26, fours: 4, sixes: 4, out: true, dismissal: "b Rashid" },
          { id: "sa-5", runs: 38, balls: 24, fours: 3, sixes: 2, out: false },
        ],
        bowlers: [
          { id: "eng-7", legalBalls: 24, maidens: 0, runs: 39, wickets: 2 },
          { id: "eng-8", legalBalls: 24, maidens: 0, runs: 31, wickets: 2 },
          { id: "eng-9", legalBalls: 24, maidens: 0, runs: 44, wickets: 1 },
        ],
      },
      state: {
        innings: 2,
        battingTeam: "team-eng",
        bowlingTeam: "team-sa",
        runs: 178,
        wickets: 8,
        legalBalls: 120,
        target: 193,
        batters: [
          { id: "eng-1", runs: 44, balls: 25, fours: 5, sixes: 2, out: true, dismissal: "b Rabada" },
          { id: "eng-2", runs: 52, balls: 31, fours: 4, sixes: 3, out: true, dismissal: "c Klaasen b Nortje" },
          { id: "eng-4", runs: 36, balls: 22, fours: 3, sixes: 1, out: true, dismissal: "lbw b Maharaj" },
        ],
        bowlers: [
          { id: "sa-8", legalBalls: 24, maidens: 0, runs: 32, wickets: 3 },
          { id: "sa-9", legalBalls: 24, maidens: 0, runs: 36, wickets: 2 },
          { id: "sa-7", legalBalls: 24, maidens: 0, runs: 28, wickets: 2 },
        ],
      },
    },
  ];
}

export function getFixtureBalls(matchId) {
  if (matchId === "demo") {
    return [
      {
        matchId: "demo",
        seq: 7,
        gameNo: 1,
        innings: 2,
        over: 15,
        ball: 4,
        striker: { id: "aus-4", name: "Glenn Maxwell" },
        nonStriker: { id: "aus-6", name: "Cameron Green" },
        bowler: { id: "ind-9", name: "Kuldeep Yadav" },
        runsBat: 1,
        extraRuns: 0,
        score: { runs: 136, wickets: 4, legalBalls: 88, runRate: 9.27, target: 185 },
        commentary: "Maxwell eases the tossed-up googly down to long-off for a brisk single.",
      },
      {
        matchId: "demo",
        seq: 8,
        gameNo: 1,
        innings: 2,
        over: 15,
        ball: 5,
        striker: { id: "aus-6", name: "Cameron Green" },
        nonStriker: { id: "aus-4", name: "Glenn Maxwell" },
        bowler: { id: "ind-9", name: "Kuldeep Yadav" },
        runsBat: 4,
        extraRuns: 0,
        score: { runs: 140, wickets: 4, legalBalls: 89, runRate: 9.44, target: 185 },
        commentary: "Short and wide from Kuldeep — Green rocks back and cracks it past cover.",
      },
      {
        matchId: "demo",
        seq: 9,
        gameNo: 1,
        innings: 2,
        over: 15,
        ball: 6,
        striker: { id: "aus-6", name: "Cameron Green" },
        nonStriker: { id: "aus-4", name: "Glenn Maxwell" },
        bowler: { id: "ind-9", name: "Kuldeep Yadav" },
        runsBat: 0,
        extraRuns: 0,
        score: { runs: 140, wickets: 4, legalBalls: 90, runRate: 9.33, target: 185 },
        commentary: "Tighter line on middle stump, defended watchfully to end the 15th over.",
      },
      {
        matchId: "demo",
        seq: 10,
        gameNo: 1,
        innings: 2,
        over: 16,
        ball: 1,
        striker: { id: "aus-4", name: "Glenn Maxwell" },
        nonStriker: { id: "aus-6", name: "Cameron Green" },
        bowler: { id: "ind-10", name: "Jasprit Bumrah" },
        runsBat: 0,
        extraRuns: 0,
        score: { runs: 140, wickets: 4, legalBalls: 91, runRate: 9.23, target: 185 },
        commentary: "Yorker tailing into the toes at 142 kph — Maxwell jams the bat down just in time.",
      },
      {
        matchId: "demo",
        seq: 11,
        gameNo: 1,
        innings: 2,
        over: 16,
        ball: 2,
        striker: { id: "aus-4", name: "Glenn Maxwell" },
        nonStriker: { id: "aus-6", name: "Cameron Green" },
        bowler: { id: "ind-10", name: "Jasprit Bumrah" },
        runsBat: 4,
        extraRuns: 0,
        score: { runs: 144, wickets: 4, legalBalls: 92, runRate: 9.39, target: 185 },
        commentary: "Clever reverse-scoop over short third! Maxwell finds the boundary off Bumrah.",
      },
      {
        matchId: "demo",
        seq: 12,
        gameNo: 1,
        innings: 2,
        over: 16,
        ball: 3,
        striker: { id: "aus-4", name: "Glenn Maxwell" },
        nonStriker: { id: "aus-6", name: "Cameron Green" },
        bowler: { id: "ind-10", name: "Jasprit Bumrah" },
        runsBat: 2,
        extraRuns: 0,
        score: { runs: 146, wickets: 4, legalBalls: 93, runRate: 9.42, target: 185 },
        commentary: "Full outside off, whipped into the deep midwicket pocket for a hard-run brace.",
      },
    ];
  }

  if (matchId === "match-1") {
    return [
      {
        matchId: "match-1",
        seq: 4,
        gameNo: 1,
        innings: 1,
        over: 8,
        ball: 1,
        striker: { id: "ind-3", name: "Virat Kohli" },
        nonStriker: { id: "ind-1", name: "Rohit Sharma" },
        bowler: { id: "aus-10", name: "Adam Zampa" },
        runsBat: 4,
        extraRuns: 0,
        score: { runs: 72, wickets: 1, legalBalls: 43, runRate: 10.05, target: null },
        commentary: "Tossed up outside off and Kohli leans into a classic extra-cover drive for four.",
      },
      {
        matchId: "match-1",
        seq: 5,
        gameNo: 1,
        innings: 1,
        over: 8,
        ball: 2,
        striker: { id: "ind-3", name: "Virat Kohli" },
        nonStriker: { id: "ind-1", name: "Rohit Sharma" },
        bowler: { id: "aus-10", name: "Adam Zampa" },
        runsBat: 1,
        extraRuns: 0,
        score: { runs: 73, wickets: 1, legalBalls: 44, runRate: 9.95, target: null },
      },
      {
        matchId: "match-1",
        seq: 6,
        gameNo: 1,
        innings: 1,
        over: 8,
        ball: 3,
        striker: { id: "ind-1", name: "Rohit Sharma" },
        nonStriker: { id: "ind-3", name: "Virat Kohli" },
        bowler: { id: "aus-10", name: "Adam Zampa" },
        runsBat: 4,
        extraRuns: 1,
        extraType: "no_ball",
        score: { runs: 78, wickets: 1, legalBalls: 45, runRate: 10.4, target: null },
      },
    ];
  }

  return [];
}

export const FIXTURE_SERIES = [
  {
    id: "bgt-t20-2026",
    name: "Border-Gavaskar T20I Series 2026",
    format: "T20I",
    status: "ongoing",
    dateRange: "Dec 26, 2026 – Jan 4, 2027",
    host: "India",
    teams: ["IND", "AUS"],
    totalMatches: 5,
    summary: "India and Australia open the five-match T20I rubber across Mumbai, Ahmedabad, Bengaluru, Mohali, and Kolkata.",
    matches: [
      { id: "match-1", label: "1st T20I · Wankhede Stadium, Mumbai", status: "live" },
      { id: "match-2", label: "2nd T20I · Narendra Modi Stadium, Ahmedabad", status: "upcoming" },
    ],
  },
  {
    id: "atlantic-tri-2026",
    name: "Atlantic T20 Tri-Series",
    format: "T20I",
    status: "ongoing",
    dateRange: "Dec 20 – Dec 31, 2026",
    host: "England & South Africa",
    teams: ["ENG", "SA"],
    totalMatches: 6,
    summary: "High-scoring winter T20 fixtures testing death-over bowling combinations ahead of the ICC cycle.",
    matches: [
      { id: "match-4", label: "3rd T20I · Newlands, Cape Town", status: "completed" },
      { id: "match-3", label: "4th T20I · Lord's, London", status: "upcoming" },
    ],
  },
  {
    id: "champions-cup-2027",
    name: "Southern Hemisphere ODI Championship",
    format: "ODI",
    status: "upcoming",
    dateRange: "Jan 15 – Feb 2, 2027",
    host: "Australia",
    teams: ["AUS", "SA", "IND"],
    totalMatches: 7,
    summary: "50-over round-robin tournament culminating in a day-night final at the MCG.",
    matches: [],
  },
  {
    id: "test-trophy-2026",
    name: "Autumn Red-Ball Test Series",
    format: "TEST",
    status: "completed",
    dateRange: "Nov 10 – Dec 8, 2026",
    host: "England",
    teams: ["ENG", "IND"],
    totalMatches: 3,
    summary: "Three-Test series concluded 2–1 in favor of the tourists after a dramatic final-session chase.",
    matches: [],
  },
];

export const FIXTURE_NEWS = [
  {
    id: "news-1",
    category: "Match Report",
    headline: "Bumrah's death-over yorkers swing momentum as Mumbai braces for a grandstand finish",
    summary: "Spearheading the attack with relentless precision, Jasprit Bumrah pinned back Australia's middle order just as the run rate threatened to climb past ten.",
    author: "Aarav Mehta",
    publishedAt: "25 mins ago",
    readTime: "4 min read",
    body: [
      "Under the Wankhede floodlights, the margin between a comfortable chase and a last-ball thriller often comes down to six deliveries from Jasprit Bumrah. Returning for his third spell with the ball reversing subtly off the red-soil strip, Bumrah hit the base of off stump twice in three balls.",
      "Earlier, Virat Kohli's fluent 54 off 36 deliveries anchored India's 184/5 after Rohit Sharma's brisk powerplay blitz set the tempo.",
      "With Glenn Maxwell and Cameron Green rotating strike cleanly against spin, the closing four overs promise a razor-sharp tactical battle between pace variations and boundary-hitting angles.",
    ],
  },
  {
    id: "news-2",
    category: "Tactics",
    headline: "Why teams are holding back wrist-spin for overs 13 to 16 in high-scoring T20 chases",
    summary: "Matchups and longer square boundaries have turned traditional middle-over enforcers into late-innings wicket-takers.",
    author: "Claire Bennett",
    publishedAt: "3 hours ago",
    readTime: "5 min read",
    body: [
      "Across recent T20I series, captains have increasingly kept a wrist-spinner's final two overs in reserve past the 14th over mark. Rather than conceding easy pace onto the bat, slowing the ball down forces batters to generate power across the larger pockets.",
      "Data from recent power-plays shows batters striking 18% higher against hard-length seamers in overs 13–16 compared to deceptive wrong'uns bowled into the pitch.",
    ],
  },
  {
    id: "news-3",
    category: "Series Preview",
    headline: "Ahmedabad awaits 2nd T20I with batting-friendly true bounce forecast",
    summary: "Ground staff at the Narendra Modi Stadium expect even carry under lights for tomorrow's clash.",
    author: "Vikram Rao",
    publishedAt: "6 hours ago",
    readTime: "3 min read",
    body: [
      "Following the high-octane opener in Mumbai, both squads travel north to Ahmedabad where the black-soil surface traditionally rewards bold strokeplay once the new ball loses its early seam movement.",
      "Both sides are expected to weigh extra pace depth versus an additional spin-bowling all-rounder depending on dew conditions.",
    ],
  },
  {
    id: "news-4",
    category: "Analysis",
    headline: "South Africa's death bowling blueprint pays dividends at Newlands",
    summary: "Kagiso Rabada and Anrich Nortje closed out a 14-run defence with disciplined wide-yorker lines.",
    author: "Thabo Mokoena",
    publishedAt: "Yesterday",
    readTime: "4 min read",
    body: [
      "Defending 192 on a true batting surface, South Africa relied on clear field-setting plans: deep backward point, long-off straight, and relentless wide-of-off-stump yorkers that denied England's finishers room to swing through the line.",
    ],
  },
];

export const FIXTURE_RANKINGS = {
  T20I: {
    teams: [
      { rank: 1, team: "India", shortName: "IND", matches: 42, points: 11298, rating: 269 },
      { rank: 2, team: "Australia", shortName: "AUS", matches: 38, points: 9880, rating: 260 },
      { rank: 3, team: "England", shortName: "ENG", matches: 40, points: 10160, rating: 254 },
      { rank: 4, team: "South Africa", shortName: "SA", matches: 36, points: 8964, rating: 249 },
    ],
    batters: [
      { rank: 1, player: "Suryakumar Yadav", team: "IND", rating: 861 },
      { rank: 2, player: "Travis Head", team: "AUS", rating: 844 },
      { rank: 3, player: "Phil Salt", team: "ENG", rating: 829 },
      { rank: 4, player: "Yashasvi Jaiswal", team: "IND", rating: 798 },
      { rank: 5, player: "Jos Buttler", team: "ENG", rating: 774 },
    ],
    bowlers: [
      { rank: 1, player: "Adil Rashid", team: "ENG", rating: 726 },
      { rank: 2, player: "Jasprit Bumrah", team: "IND", rating: 718 },
      { rank: 3, player: "Adam Zampa", team: "AUS", rating: 704 },
      { rank: 4, player: "Kagiso Rabada", team: "SA", rating: 691 },
      { rank: 5, player: "Arshdeep Singh", team: "IND", rating: 678 },
    ],
  },
  ODI: {
    teams: [
      { rank: 1, team: "India", shortName: "IND", matches: 34, points: 4012, rating: 118 },
      { rank: 2, team: "Australia", shortName: "AUS", matches: 32, points: 3680, rating: 115 },
      { rank: 3, team: "South Africa", shortName: "SA", matches: 30, points: 3270, rating: 109 },
      { rank: 4, team: "England", shortName: "ENG", matches: 31, points: 3193, rating: 103 },
    ],
    batters: [
      { rank: 1, player: "Virat Kohli", team: "IND", rating: 786 },
      { rank: 2, player: "Rohit Sharma", team: "IND", rating: 772 },
      { rank: 3, player: "Heinrich Klaasen", team: "SA", rating: 754 },
      { rank: 4, player: "Steve Smith", team: "AUS", rating: 731 },
    ],
    bowlers: [
      { rank: 1, player: "Kuldeep Yadav", team: "IND", rating: 712 },
      { rank: 2, player: "Josh Hazlewood", team: "AUS", rating: 705 },
      { rank: 3, player: "Keshav Maharaj", team: "SA", rating: 698 },
      { rank: 4, player: "Jasprit Bumrah", team: "IND", rating: 690 },
    ],
  },
  TEST: {
    teams: [
      { rank: 1, team: "Australia", shortName: "AUS", matches: 28, points: 3528, rating: 126 },
      { rank: 2, team: "South Africa", shortName: "SA", matches: 24, points: 2856, rating: 119 },
      { rank: 3, team: "India", shortName: "IND", matches: 30, points: 3510, rating: 117 },
      { rank: 4, team: "England", shortName: "ENG", matches: 32, points: 3456, rating: 108 },
    ],
    batters: [
      { rank: 1, player: "Harry Brook", team: "ENG", rating: 882 },
      { rank: 2, player: "Yashasvi Jaiswal", team: "IND", rating: 847 },
      { rank: 3, player: "Travis Head", team: "AUS", rating: 814 },
      { rank: 4, player: "Steve Smith", team: "AUS", rating: 799 },
    ],
    bowlers: [
      { rank: 1, player: "Jasprit Bumrah", team: "IND", rating: 904 },
      { rank: 2, player: "Kagiso Rabada", team: "SA", rating: 856 },
      { rank: 3, player: "Pat Cummins", team: "AUS", rating: 841 },
      { rank: 4, player: "Josh Hazlewood", team: "AUS", rating: 829 },
    ],
  },
};

export const FIXTURE_LEADERBOARD = [
  { rank: 1, name: "CricketOracle", points: 46, streak: 4 },
  { rank: 2, name: "WankhedeWatcher", points: 39, streak: 2 },
  { rank: 3, name: "YorkerKing", points: 33, streak: 3 },
  { rank: 4, name: "SpinDoctor99", points: 26, streak: 1 },
];

export function getFixtureChat(matchId) {
  return [
    {
      id: "chat-1",
      matchId,
      name: "WankhedeWatcher",
      text: "Bumrah coming back into the attack right when the game is on a knife-edge.",
      createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    },
    {
      id: "chat-2",
      matchId,
      name: "CricketOracle",
      text: "11+ looks risky with Bumrah bowling this over — went 6-10!",
      createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    },
  ];
}
