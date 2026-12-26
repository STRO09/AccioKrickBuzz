// src/db/mongoose/seed.js
import "dotenv/config";
import mongoose from "mongoose";
import Team from "./models/team.model.js";
import Match from "./models/match.model.js";
import Ball from "./models/ball.model.js";

// Player: [name, role]. Array order is batting order.
const TEAMS = [
    {
        name: "India", shortName: "IND", country: "India", captain: 0, viceCaptain: 2,
        players: [
            ["Rohit Sharma", "batter"], ["Yashasvi Jaiswal", "batter"], ["Virat Kohli", "batter"],
            ["Suryakumar Yadav", "batter"], ["Rishabh Pant", "wicket_keeper"],
            ["Hardik Pandya", "all_rounder"], ["Ravindra Jadeja", "all_rounder"],
            ["Axar Patel", "all_rounder"], ["Kuldeep Yadav", "bowler"],
            ["Jasprit Bumrah", "bowler"], ["Arshdeep Singh", "bowler"],
        ],
    },
    {
        name: "Australia", shortName: "AUS", country: "Australia", captain: 7, viceCaptain: 3,
        players: [
            ["Travis Head", "batter"], ["Steve Smith", "batter"], ["Marnus Labuschagne", "batter"],
            ["Glenn Maxwell", "all_rounder"], ["Josh Inglis", "wicket_keeper"],
            ["Cameron Green", "all_rounder"], ["Marcus Stoinis", "all_rounder"],
            ["Pat Cummins", "bowler"], ["Mitchell Starc", "bowler"],
            ["Adam Zampa", "bowler"], ["Josh Hazlewood", "bowler"],
        ],
    },
];

function buildTeam({ captain, viceCaptain, players, ...team }) {
    const squad = players.map(([name, role]) => ({ _id: new mongoose.Types.ObjectId(), name, role }));
    return { ...team, players: squad, captain: squad[captain]._id, viceCaptain: squad[viceCaptain]._id };
}

// The always-live "demo" match is deliberately not seeded or touched here.
const IDS = ["match-1", "match-2"];

// Insert the team only if it doesn't exist, so existing matches keep their ids.
const upsertTeam = (team) =>
    Team.findOneAndUpdate(
        { shortName: team.shortName },
        { $setOnInsert: buildTeam(team) },
        { upsert: true, returnDocument: "after" },
    );

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    // Reset only the matches this script owns, so it can be re-run.
    await Ball.deleteMany({ matchId: { $in: IDS } });
    await Match.deleteMany({ _id: { $in: IDS } });

    const [india, australia] = await Promise.all(TEAMS.map(upsertTeam));

    await Match.create([
        {
            _id: "match-1",
            teamA: india._id,
            teamB: australia._id,
            status: "upcoming",
            scheduledAt: new Date(), // due immediately; matchService starts it
            venue: "Wankhede Stadium, Mumbai",
            tossWinner: india._id,
            tossDecision: "bat",
        },
        {
            _id: "match-2",
            teamA: australia._id,
            teamB: india._id,
            status: "upcoming",
            scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            venue: "Narendra Modi Stadium, Ahmedabad",
        },
    ]);

    console.log("Seeded: match-1 (starts now), match-2 (tomorrow)");
}

seed()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());