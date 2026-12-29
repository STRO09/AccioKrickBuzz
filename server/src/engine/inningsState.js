import { RULES } from "./rules.js";

const BOWLING_ROLES = new Set(["bowler", "all_rounder"]);
const MAX_BALLS = RULES.oversPerInnings * RULES.ballsPerOver;
// const MAX_BOWLER_BALLS = RULES.maxOversPerBowler * RULES.ballsPerOver;

/** Fresh innings state. Teams are plain objects with `players` in batting order. */
export function createInnings({ innings, battingTeam, bowlingTeam, target = null }) {
    const [striker, nonStriker] = battingTeam.players.map((p) => p._id);
    return {
        innings,
        battingTeam: battingTeam._id,
        bowlingTeam: bowlingTeam._id,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        target,
        striker,
        nonStriker,
        bowler: null,
        lastBowler: null,
        nextBatter: 2,
        batters: [striker, nonStriker].map((id) => ({ id, runs: 0, balls: 0, out: false })),
        bowlers: [],
        deliveriesInOver: 0
    };
}

export function isInningsOver({ wickets, legalBalls, runs, target }) {
    return (
        wickets >= RULES.maxWickets ||
        legalBalls >= MAX_BALLS ||
        (target != null && runs >= target)
    );
}


// Can the remaining overs still be bowled with nobody bowling two in a row?
function canFinish(quota, last, overs) {
    let available = 0;
    for (const [id, left] of quota) {
        const max = id === last ? Math.floor(overs / 2) : Math.ceil(overs / 2);
        available += Math.min(left, max);
    }
    return available >= overs;
}


/**
 * Sets a bowler if an over is about to start.
 * Picks whoever has bowled least (random on ties), never the previous bowler.
 * With 5+ bowlers this never runs out of options.
 */
// export function ensureBowler(state, bowlingPlayers, rng = Math.random) {
//     if (state.bowler) return state;

//     const bowled = new Map(state.bowlers.map((b) => [String(b.id), b.legalBalls]));
//     const eligible = bowlingPlayers
//         .filter((p) => BOWLING_ROLES.has(p.role))
//         .map((p) => ({ id: p._id, balls: bowled.get(String(p._id)) ?? 0 }))
//         .filter((p) => p.balls < MAX_BOWLER_BALLS && String(p.id) !== String(state.lastBowler));

//     if (!eligible.length) throw new Error("No eligible bowler: a team needs at least 5.");

//     const least = Math.min(...eligible.map((p) => p.balls));
//     const choices = eligible.filter((p) => p.balls === least);
//     return { ...state, bowler: choices[Math.floor(rng() * choices.length)].id };
// }




/**
 * Sets a bowler if an over is about to start: random, so workloads and spells vary.
 * Never the previous bowler, never past four overs, never a dead end later.
 */
export function ensureBowler(state, bowlingPlayers, rng = Math.random) {
    if (state.bowler) return state;

    const bowled = new Map(state.bowlers.map((b) => [String(b.id), b.legalBalls]));
    const quota = new Map();
    const ids = new Map();
    for (const player of bowlingPlayers) {
        if (!BOWLING_ROLES.has(player.role)) continue;
        const key = String(player._id);
        quota.set(key, RULES.maxOversPerBowler - (bowled.get(key) ?? 0) / RULES.ballsPerOver);
        ids.set(key, player._id);
    }

    const oversLeft = RULES.oversPerInnings - state.legalBalls / RULES.ballsPerOver;
    const choices = [...quota.keys()].filter((key) => {
        if (key === String(state.lastBowler) || quota.get(key) < 1) return false;
        const after = new Map(quota).set(key, quota.get(key) - 1);
        return canFinish(after, key, oversLeft - 1);
    });

    if (!choices.length) throw new Error("No eligible bowler: a team needs at least 5.");
    return { ...state, bowler: ids.get(choices[Math.floor(rng() * choices.length)]) };
}

/**
 * Check whether the current over has received at least one delivery.
 */
export function hasOverStarted(state) {
    return (state.deliveriesInOver ?? 0) > 0;
}

/**
 * Get the current over number (1-based).
 */
export function getCurrentOver(state) {
    return Math.floor(state.legalBalls / 6) + 1;
}

/**
 * Get the next over accepting predictions.
 */
export function getNextPredictableOver(state) {
    return getCurrentOver(state) + Number(hasOverStarted(state));
}

