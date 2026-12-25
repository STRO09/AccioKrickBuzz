import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId;

const playerSchema = new mongoose.Schema({ // embedded: static, loaded with the team
    name: { type: String, required: true }, // feed, commentary, Ask
    role: { type: String, enum: ["batter", "bowler", "all_rounder", "wicket_keeper"], required: true }, // who can bowl
    battingStyle: String, // optional profile display
    bowlingStyle: String, // optional profile display
    image: String, // optional avatar
    stats: { // optional seeded career figures, not updated by the simulator
        average: Number,
        strikeRate: Number,
        economy: Number,
        wickets: Number
    }
});

const teamSchema = new mongoose.Schema(
    {
        name: { type: String, required: true }, // match list
        shortName: { type: String, required: true, uppercase: true }, // compact scoreboard
        players: [playerSchema], // array order = batting order
        captain: ObjectId, // optional display
        viceCaptain: ObjectId, // optional display
        coach: String, // optional display
        logo: String, // optional display
        country: String // optional display
    },
    { timestamps: true }
);
teamSchema.index({ shortName: 1 }, { unique: true }); // safe re-seeding


export default mongoose.model("Team", teamSchema);