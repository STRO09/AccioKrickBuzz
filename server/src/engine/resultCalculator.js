import { RULES } from "./rules.js";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Call once the second innings is over.
 * @param first  final first-innings state
 * @param second final second-innings state
 * @param names  { [teamId]: teamName }
 * @returns {{ winner: any, text: string }} winner is null for a tie
 */
export function calculateResult(first, second, names) {
    if (second.runs > first.runs) {
        const winner = second.battingTeam;
        const left = RULES.maxWickets - second.wickets;
        return { winner, text: `${names[winner]} won by ${plural(left, "wicket")}` };
    }
    if (second.runs < first.runs) {
        const winner = first.battingTeam;
        const margin = first.runs - second.runs;
        return { winner, text: `${names[winner]} won by ${plural(margin, "run")}` };
    }
    return { winner: null, text: "Match tied" };
}