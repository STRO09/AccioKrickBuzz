import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId;
const count = { type: Number, default: 0, min: 0 };
const teamRef = { type: ObjectId, ref: "Team" };


const inningsStateSchema = new mongoose.Schema(
    {
        innings: { type: Number, enum: [1, 2], default: 1 }, // current innings
        battingTeam: teamRef, // scoreboard
        bowlingTeam: teamRef, // picks bowlers
        runs: count, // score
        wickets: count, // innings ends at 10
        legalBalls: count, // overs; innings ends at 120
        target: { type: Number, default: null }, // chase
        striker: ObjectId, // faces next ball
        nonStriker: ObjectId, // strike rotation
        bowler: ObjectId, // current over
        lastBowler: ObjectId, // no consecutive overs
        nextBatter: { type: Number, default: 2 }, // index in players
        batters: [{ _id: false, id: ObjectId, runs: count, balls: count, out: Boolean }], // scorecard, top scorer
        bowlers: [{ _id: false, id: ObjectId, legalBalls: count, runs: count, wickets: count }], // figures, 4-over cap
        deliveriesInOver: count, // Every delivery, including wides and no-balls.
    },
    { _id: false }
);

const matchSchema = new mongoose.Schema(
    {
        _id: String, // the contract needs id "demo"
        teamA: { ...teamRef, required: true }, // bats first
        teamB: { ...teamRef, required: true },
        status: { type: String, enum: ["upcoming", "live", "completed"], default: "upcoming" }, // match list
        paused: { type: Boolean, default: false }, // admin simulator control
        gameNo: { type: Number, default: 1 }, // separates looped demo games
        state: inningsStateSchema, // resumable snapshot
        lastSeq: count,                     // never resets; lived in state, which gets replaced
        firstInnings: inningsStateSchema,   // keeps first-innings player figures
        resumeAt: Date,                     // innings break survives a restart
        scheduledAt: Date, // upcoming matches
        result: String, // completed matches
        venue: String, // optional display
        tossWinner: teamRef, // optional display
        tossDecision: { type: String, enum: ["bat", "bowl"] } // optional display
    },
    { timestamps: true }
);

export default mongoose.model("Match", matchSchema);