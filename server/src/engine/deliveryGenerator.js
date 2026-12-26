import { EXTRA, OUTCOMES, DISMISSALS, NO_BALL_RESULTS } from "./rules.js";

// function pick(table, rng) {
//   let r = rng() * table.reduce((sum, [weight]) => sum + weight, 0);
//   for (const [weight, value] of table) {
//     r -= weight;
//     if (r < 0) return value;
//   }
//   return table.at(-1)[1];
// }

// Every item is equally likely.
const pick = (list, rng) => list[Math.floor(rng() * list.length)];

// Completed runs before a run out: 0 or 1. Either batter can be out.
const runOut = (rng) => ({
    runs: rng() < 0.5 ? 0 : 1,
    wicket: { type: "run_out", out: rng() < 0.5 ? "striker" : "nonStriker" },
});

/**
 * Returns what happened, not its effect on the score.
 * `wicket.out` names the batter by their position BEFORE this delivery.
 */
export function generateDelivery(rng = Math.random) {
    const outcome = pick(OUTCOMES, rng);
    const delivery = {
        runsBat: outcome.runs ?? 0,
        extraType: outcome.extra ?? null,
        extraRuns: outcome.extra ? 1 : 0,
        wicket: null,
    };

    if (outcome.wicket) {
        const type = pick(DISMISSALS, rng);
        if (type === "run_out") {
            const { runs, wicket } = runOut(rng);
            Object.assign(delivery, { runsBat: runs, wicket });
        } else {
            delivery.wicket = { type, out: "striker" };
        }
    }

    // No-ball: runs off the bat, or a run out. Nothing else can dismiss.
    if (delivery.extraType === EXTRA.NO_BALL) {
        // if (rng() < 0.05) {
        const result = pick(NO_BALL_RESULTS, rng);
        if (result === "run_out") {
            const { runs, wicket } = runOut(rng);
            Object.assign(delivery, { runsBat: runs, wicket });
        } else {
            delivery.runsBat = result;
        }
    }

    // Wide: a stumping is possible.
    // if (delivery.extraType === EXTRA.WIDE && rng() < 0.02) {
    if (delivery.extraType === EXTRA.WIDE && rng() < 0.5) {
        delivery.wicket = { type: "stumped", out: "striker" };
    }

    return delivery;
}