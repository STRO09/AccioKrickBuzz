import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId;


const predictionSchema = new mongoose.Schema(
    {
        userId: { type: ObjectId, ref: "User", required: true }, // who
        matchId: { type: String, ref: "Match", required: true }, // which match
        gameNo: { type: Number, required: true }, // overs repeat each loop
        innings: { type: Number, required: true }, // contract body
        over: { type: Number, required: true }, // contract body
        bucket: { type: String, enum: ["0-5", "6-10", "11+"], required: true }, // contract body
        points: { type: Number, default: null } // null = unscored; 0, 3 or 10
    },
    { timestamps: true } // proves it was made before the lock
);
predictionSchema.index(
    { userId: 1, matchId: 1, gameNo: 1, innings: 1, over: 1 },
    { unique: true } // no double predictions
);
predictionSchema.index({ matchId: 1, gameNo: 1, innings: 1, over: 1 }); // score an over


export default mongoose.model("Prediction", predictionSchema);