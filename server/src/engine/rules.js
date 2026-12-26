// Cricket constants shared by all engine modules. No I/O, no Mongoose.
export const RULES = Object.freeze({
    ballsPerOver: 6,
    oversPerInnings: 20,
    maxWickets: 10,
    maxOversPerBowler: 4
});

export const EXTRA = Object.freeze({ WIDE: "wide", NO_BALL: "no_ball" });

// Only these dismissals are credited to the bowler.
export const BOWLER_WICKETS = new Set(["bowled", "caught", "lbw", "stumped"]);

// Weighted tables, disabled for now.
// [weight, value]
// const OUTCOMES = [
//   [32, { runs: 0 }], [34, { runs: 1 }], [8, { runs: 2 }], [1, { runs: 3 }],
//   [11, { runs: 4 }], [5, { runs: 6 }], [5, { wicket: true }],
//   [3, { extra: EXTRA.WIDE }], [1, { extra: EXTRA.NO_BALL }],
// ];
// const DISMISSALS = [[55, "caught"], [20, "bowled"], [15, "lbw"], [6, "run_out"], [4, "stumped"]];
// const NO_BALL_RUNS = [[50, 0], [30, 1], [5, 2], [10, 4], [5, 6]];
//

export const OUTCOMES = [
    { runs: 0 }, { runs: 1 }, { runs: 2 }, { runs: 3 }, { runs: 4 }, { runs: 5 }, { runs: 6 },
    { wicket: true }, { extra: EXTRA.WIDE }, { extra: EXTRA.NO_BALL },
];

export const DISMISSALS = ["caught", "bowled", "lbw", "run_out", "stumped"];
export const NO_BALL_RESULTS = [0, 1, 2, 4, 6, "run_out"];