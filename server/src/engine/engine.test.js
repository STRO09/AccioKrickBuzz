import { test } from "node:test";
import assert from "node:assert/strict";
import { generateDelivery } from "./deliveryGenerator.js";
import { applyDelivery } from "./scoringEngine.js";
import { createInnings, ensureBowler, isInningsOver } from "./inningsState.js";
import { calculateResult } from "./resultCalculator.js";

const team = (t) => ({
    _id: t,
    players: Array.from({ length: 11 }, (_, i) => ({ _id: `${t}${i}`, role: i >= 6 ? "bowler" : "batter" })),
});
const [ind, aus] = [team("i"), team("a")];
const order = ind.players.map((p) => p._id);

const start = (patch = {}) => ({
    ...createInnings({ innings: 1, battingTeam: ind, bowlingTeam: aus }),
    bowler: "a10",
    ...patch,
});
const bowl = (state, patch = {}) =>
    applyDelivery(state, { runsBat: 0, extraType: null, extraRuns: 0, wicket: null, ...patch }, order);
const out = (type, who = "striker") => ({ wicket: { type, out: who } });

test("odd runs rotate strike", () => {
    assert.equal(bowl(start(), { runsBat: 1 }).state.striker, "i1");
    assert.equal(bowl(start(), { runsBat: 4 }).state.striker, "i0");
});

test("wide: no legal ball, no ball faced, charged to bowler", () => {
    const { state } = bowl(start(), { extraType: "wide", extraRuns: 1 });
    assert.equal(state.runs, 1);
    assert.equal(state.legalBalls, 0);
    assert.equal(state.batters[0].balls, 0);
    assert.equal(state.bowlers[0].runs, 1);
});

test("no-ball: ball faced, not legal", () => {
    const { state } = bowl(start(), { extraType: "no_ball", extraRuns: 1, runsBat: 4 });
    assert.equal(state.runs, 5);
    assert.equal(state.legalBalls, 0);
    assert.deepEqual([state.batters[0].runs, state.batters[0].balls], [4, 1]);
});

test("over end swaps strike and frees the bowler", () => {
    const { state, ball } = bowl(start({ legalBalls: 5 }));
    assert.equal(state.striker, "i1");
    assert.equal(state.bowler, null);
    assert.equal(state.lastBowler, "a10");
    assert.deepEqual([ball.over, ball.ball], [1, 6]);
});

test("caught: new batter on strike, bowler credited", () => {
    const { state } = bowl(start(), out("caught"));
    assert.equal(state.striker, "i2");
    assert.equal(state.bowlers[0].wickets, 1);
});

test("run out after one run: non-striker end, no bowler credit", () => {
    const { state } = bowl(start(), { runsBat: 1, ...out("run_out", "nonStriker") });
    assert.deepEqual([state.striker, state.nonStriker], ["i2", "i0"]);
    assert.equal(state.bowlers[0].wickets, 0);
});

test("tenth wicket ends the innings", () => {
    const { state } = bowl(start({ wickets: 9, nextBatter: 11 }), out("bowled"));
    assert.equal(state.striker, null);
    assert.ok(isInningsOver(state));
});

test("chase ends on reaching the target", () => {
    assert.ok(!isInningsOver(start({ target: 10, runs: 9 })));
    assert.ok(isInningsOver(start({ target: 10, runs: 10 })));
});

test("bowler: not the previous one, not past four overs", () => {
    const bowlers = [6, 7, 8, 9, 10].map((i) => ({ id: `a${i}`, legalBalls: i === 10 ? 18 : 24 }));
    const state = start({ bowler: null, lastBowler: "a6", legalBalls: 114, bowlers });
    assert.equal(ensureBowler(state, aus.players).bowler, "a10");
    assert.throws(() => ensureBowler({ ...state, lastBowler: "a10" }, aus.players));
});

test("generator never dismisses illegally off a wide or no-ball", () => {
    for (let i = 0; i < 100_000; i++) {
        const { extraType, wicket } = generateDelivery();
        if (extraType === "wide" && wicket) assert.equal(wicket.type, "stumped");
        if (extraType === "no_ball" && wicket) assert.equal(wicket.type, "run_out");
    }
});

test("results", () => {
    const names = { i: "India", a: "Australia" };
    const first = { battingTeam: "i", runs: 150 };
    const second = (runs, wickets = 4) => ({ battingTeam: "a", runs, wickets });
    assert.equal(calculateResult(first, second(151), names).text, "Australia won by 6 wickets");
    assert.equal(calculateResult(first, second(149), names).text, "India won by 1 run");
    assert.equal(calculateResult(first, second(150), names).winner, null);
});

test("random selection never dead-ends over a full innings", () => {
    for (let i = 0; i < 2000; i++) {
        let state = start({ bowler: null });
        for (let over = 0; over < 20; over++) {
            const previous = state.lastBowler;
            state = ensureBowler(state, aus.players);
            assert.notEqual(state.bowler, previous);
            for (let ball = 0; ball < 6; ball++) state = bowl(state).state;
        }
        assert.ok(state.bowlers.every((b) => b.legalBalls <= 24));
    }
});