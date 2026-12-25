import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId;
const count = { type: Number, default: 0, min: 0 };


const playerSnap = { id: ObjectId, name: String }; // name copied: no joins on replay

const wicketSchema = new mongoose.Schema(
    {
        type: { type: String, enum: ["bowled", "caught", "lbw", "run_out", "stumped"] }, // feed; bowler credit
        playerOut: playerSnap // may be the non-striker
    },
    { _id: false }
);

const ballSchema = new mongoose.Schema(
    {
        matchId: { type: String, ref: "Match", required: true },
        seq: { type: Number, required: true }, // ordering and reconnect; never resets
        gameNo: { type: Number, required: true }, // which loop
        innings: { type: Number, required: true }, // scorecard and predictions
        over: { type: Number, required: true }, // 1-20
        ball: { type: Number, required: true }, // legal-ball slot 1-6
        striker: playerSnap, // batting figures
        nonStriker: playerSnap, // state rebuild
        bowler: playerSnap, // bowling figures
        runsBat: count, // batter's runs
        extraType: { type: String, enum: ["wide", "no_ball"] }, // not a legal ball
        extraRuns: count, // team runs, not batter's
        wicket: wicketSchema, // absent if not out
        score: { // snapshot so the client does no scoring
            runs: Number,
            wickets: Number,
            legalBalls: Number,
            runRate: Number,
            target: Number
        },
        commentary: String // filled later by the LLM, never blocks the ball
    },
    { timestamps: { createdAt: true, updatedAt: false } } // delivery time
);

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true }); // replay; no duplicates
ballSchema.index({ matchId: 1, gameNo: 1, innings: 1, over: 1 }); // over scoring

export default mongoose.model("Ball", ballSchema);