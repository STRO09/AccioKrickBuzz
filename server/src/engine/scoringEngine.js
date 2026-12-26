import { RULES, EXTRA, BOWLER_WICKETS } from "./rules.js";

const same = (a, b) => String(a) === String(b);
const newBatter = (id) => ({ id, runs: 0, balls: 0, out: false });
const newBowler = (id) => ({ id, legalBalls: 0, runs: 0, wickets: 0 });

// Immutably update one player's line, creating it if missing.
function upsert(lines, id, create, change) {
    const found = lines.some((line) => same(line.id, id));
    const all = found ? lines : [...lines, create(id)];
    return all.map((line) => (same(line.id, id) ? { ...line, ...change(line) } : line));
}

/**
 * Applies one delivery to a plain innings state.
 * @param state        striker, nonStriker and bowler must already be set
 * @param delivery     output of generateDelivery()
 * @param battingOrder player ids of the batting side
 * @returns {{ state: object, ball: object }}
 */
export function applyDelivery(state, delivery, battingOrder) {
    const { runsBat, extraType, extraRuns, wicket } = delivery;
    const { striker, nonStriker, bowler } = state;

    const isLegal = !extraType;
    const runs = state.runs + runsBat + extraRuns;
    const legalBalls = state.legalBalls + (isLegal ? 1 : 0);
    const overEnded = isLegal && legalBalls % RULES.ballsPerOver === 0;
    const wickets = state.wickets + (wicket ? 1 : 0);
    const outId = wicket ? (wicket.out === "striker" ? striker : nonStriker) : null;

    let batters = upsert(state.batters, striker, newBatter, (b) => ({
        runs: b.runs + runsBat,
        balls: b.balls + (extraType === EXTRA.WIDE ? 0 : 1),
    }));

    const bowlers = upsert(state.bowlers, bowler, newBowler, (b) => ({
        legalBalls: b.legalBalls + (isLegal ? 1 : 0),
        runs: b.runs + runsBat + extraRuns,
        wickets: b.wickets + (wicket && BOWLER_WICKETS.has(wicket.type) ? 1 : 0),
    }));

    // [striker end, non-striker end]
    let ends = [striker, nonStriker];
    if (runsBat % 2 === 1) ends.reverse();

    let { nextBatter } = state;
    if (wicket) {
        batters = upsert(batters, outId, newBatter, () => ({ out: true }));
        const incoming = wickets < RULES.maxWickets ? battingOrder[nextBatter] : null;
        ends = ends.map((id) => (same(id, outId) ? incoming : id));
        if (incoming) {
            batters = upsert(batters, incoming, newBatter, () => ({}));
            nextBatter += 1;
        }
    }

    if (overEnded) ends.reverse();

    const next = {
        ...state,
        runs, wickets, legalBalls, batters, bowlers, nextBatter,
        striker: ends[0],
        nonStriker: ends[1],
        bowler: overEnded ? null : bowler,
        lastBowler: overEnded ? bowler : state.lastBowler,
    };

    const ball = {
        innings: state.innings,
        over: Math.floor(state.legalBalls / RULES.ballsPerOver) + 1,
        ball: (state.legalBalls % RULES.ballsPerOver) + 1,
        striker, nonStriker, bowler, runsBat, extraRuns,
        ...(extraType && { extraType }),
        ...(wicket && { wicket: { type: wicket.type, playerOut: outId } }),
        score: {
            runs, wickets, legalBalls,
            runRate: legalBalls ? Number(((runs * RULES.ballsPerOver) / legalBalls).toFixed(2)) : 0,
            target: state.target ?? null,
        },
    };

    return { state: next, ball };
}