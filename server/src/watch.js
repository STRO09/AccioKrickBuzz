// src/watch.js  (runs the simulator and prints every ball; Ctrl+C to stop)
import "dotenv/config";
import mongoose from "mongoose";
import repositories from "./db/provider.js";
import matchService from "./services/match.service.js";
import simulationService from "./services/simulation.service.js";
import connectDB from "./config/db.config.js";

simulationService.publish = (matchId, b) => {
    const { runs, wickets, legalBalls, target } = b.score;
    const overs = `${b.over - 1}.${b.ball}`;
    const event = b.wicket
        ? `WICKET ${b.wicket.playerOut.name} (${b.wicket.type})`
        : `${b.runsBat + b.extraRuns}${b.extraType ? ` (${b.extraType}, not counted)` : ""}`;

    console.log(
        `#${b.seq} G${b.gameNo} I${b.innings} ${overs} | ${b.bowler.name} to ${b.striker.name}: ${event}` +
        ` | ${runs}/${wickets}${target ? ` (target ${target})` : ""}`,
    );
};

await connectDB();
await matchService.boot();

process.on("SIGINT", async () => {
    matchService.shutdown();
    await mongoose.disconnect();
    process.exit(0);
});